import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { setTimeout } from 'node:timers/promises';
import { parseArgs } from 'node:util';

const usage = `生成透明 WebP 雪碧图与取帧 JSON

node scripts/build-pet-sheet.mjs --frames <透明帧目录> --out <新目录>
node scripts/build-pet-sheet.mjs --reference <单人全身 PNG> --action <描述> --out <新目录>
node scripts/build-pet-sheet.mjs --task <Seedance ID> --out <新目录>

--fps <整数>       输出帧率，默认 8
--height <像素>    输出角色每格高度，默认 384
--quality <整数>   WebP 品质 1–100，默认 82
--duration <秒>    云端新任务时长 4–30，默认 4
--screen green|blue 角色之外的抠像背景颜色，默认 green
--once            一次性动作，无尾帧约束
--compare-gif     打印同帧同尺寸 GIF 体积，输出目录仍只存 WebP 和 JSON
`;
const controls = parseArgs({
  options: {
    frames: { type: 'string' }, reference: { type: 'string' }, action: { type: 'string' },
    task: { type: 'string' }, out: { type: 'string' }, fps: { type: 'string', default: '8' },
    height: { type: 'string', default: '384' }, quality: { type: 'string', default: '82' },
    duration: { type: 'string', default: '4' }, screen: { type: 'string', default: 'green' },
    once: { type: 'boolean' }, 'compare-gif': { type: 'boolean' }, help: { type: 'boolean' },
  },
}).values;
const margin = 4;
const screens = { green: [0, 255, 0], blue: [0, 0, 255] };

function int(value, low, high, field) {
  const num = Number(value);
  if (!Number.isInteger(num) || num < low || num > high) {
    throw new Error(`${field} 需为 ${low}–${high} 的整数`);
  }
  return num;
}

function ffmpeg(args, input) {
  execFileSync('ffmpeg', ['-hide_banner', '-v', 'error', ...args], { input, stdio: ['pipe', 'ignore', 'inherit'] });
}

function dimensions(input) {
  const data = execFileSync('ffprobe', [
    '-v', 'error', '-select_streams', 'v:0', '-show_entries', 'stream=width,height,duration',
    '-of', 'json', input,
  ]);
  const first = JSON.parse(data).streams[0];
  if (!first?.width || !first.height) throw new Error('无法读取输入画幅');
  return first;
}

function fourCorners(w, h) {
  return [[2, 2], [w - 3, 2], [2, h - 3], [w - 3, h - 3]].map(([x, y]) => (y * w + x) * 4);
}

function prepareReference(input, output, screen) {
  const { width: w, height: h } = dimensions(input);
  if (w < 64 || h < 64 || w * h > 6000 * 6000) throw new Error('请输入不超过 3600 万像素的全身立绘');
  const area = w * h;
  const rgba = execFileSync('ffmpeg', [
    '-v', 'error', '-i', input, '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgba', 'pipe:1',
  ], { maxBuffer: area * 4 + 1024 });
  const corners = fourCorners(w, h);
  const isWhite = (i) => Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) >= 242
    && Math.max(rgba[i], rgba[i + 1], rgba[i + 2]) - Math.min(rgba[i], rgba[i + 1], rgba[i + 2]) <= 10;
  const isKey = (i) => screen.every((value, c) => Math.abs(value - rgba[i + c]) <= 12);
  const alreadyKeyed = corners.every(isKey);
  if (!alreadyKeyed && corners.every((i) => rgba[i + 3] >= 245)) {
    if (!corners.every(isWhite)) throw new Error('请提供白底、透明底或已做纯色抠像底的单人全身 PNG');
    const queue = new Uint32Array(area);
    let head = 0, tail = 0;
    function add(i) {
      const p = i * 4;
      if (i < 0 || i >= area || rgba[p + 3] === 0 || !isWhite(p)) return;
      rgba[p + 3] = 0;
      queue[tail++] = i;
    }
    for (let x = 0; x < w; x++) {
      add(x);
      add((h - 1) * w + x);
    }
    for (let y = 1; y < h - 1; y++) {
      add(y * w);
      add(y * w + w - 1);
    }
    while (head < tail) {
      const i = queue[head++];
      if (i % w !== 0) add(i - 1);
      if (i % w !== w - 1) add(i + 1);
      add(i - w);
      add(i + w);
    }
  } else if (!alreadyKeyed && !corners.every((i) => rgba[i + 3] < 32)) {
    throw new Error('立绘触及画布角落。先让头饰、道具和鞋底四周留边');
  }
  for (let i = 0; i < rgba.length; i += 4) {
    const alpha = rgba[i + 3] / 255;
    for (let c = 0; c < 3; c++) rgba[i + c] = Math.round(rgba[i + c] * alpha + screen[c] * (1 - alpha));
    rgba[i + 3] = 255;
  }
  ffmpeg(['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${w}x${h}`, '-i', 'pipe:0',
    '-frames:v', '1', '-update', '1', output], rgba);
}

async function seedance(work, loop, seconds, screen) {
  const key = process.env.VOLCENGINE_ARK_API_KEY?.trim();
  if (!key) throw new Error('请先在环境中配置 VOLCENGINE_ARK_API_KEY');
  const endpoint = 'https://ark.cn-beijing.volces.com/api/v3/contents/generations/tasks';
  const model = 'doubao-seedance-2-5-260628';
  async function request(suffix, body) {
    const response = await fetch(endpoint + suffix, {
      method: body ? 'POST' : 'GET',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(45000),
    });
    const result = await response.json();
    if (!response.ok) throw new Error(`Seedance HTTP ${response.status} ${result.error?.code ?? ''}`);
    return result;
  }
  let id = controls.task;
  if (!id) {
    const prepared = path.join(work, 'reference.png');
    prepareReference(controls.reference, prepared, screen);
    const reference = fs.readFileSync(prepared);
    if (reference.length > 30_000_000) throw new Error('处理后的参考图超过 30 MB，请缩小画布');
    const dataUrl = 'data:image/png;base64,' + reference.toString('base64');
    const prompt = [
      controls.action.trim(),
      '根据输入的角色插画，严格保留原画风格、脸、服装、饰品、手脚及道具。锁定镜头、画幅和地面基线，整个角色始终全身入画。',
      '保留输入中的纯色抠像背景，背景均匀且固定，无阴影和纹理。保留角色自身白色服装和高光。',
      loop ? '动作自然收住，尾帧平滑回到首帧的原始姿势。' : '动作结束后稳定停住。', '无额外角色、文字、转场或运镜。',
    ].join(' ');
    const content = [{ type: 'text', text: prompt }];
    for (const role of loop ? ['first_frame', 'last_frame'] : ['first_frame']) {
      content.push({ type: 'image_url', image_url: { url: dataUrl }, role });
    }
    ({ id } = await request('', {
      model, content, ratio: 'adaptive', resolution: '720p',
      duration: seconds, generate_audio: false, watermark: false,
    }));
  }
  if (!/^cgt-[\w-]+$/.test(id ?? '')) throw new Error('无效的 Seedance 任务 ID');
  console.error(`Seedance 任务 ${id}，可用 --task ${id} 续跑（保留原 screen 与 once 选项）`);
  const until = Date.now() + 15 * 60 * 1000;
  while (Date.now() < until) {
    const result = await request('/' + encodeURIComponent(id));
    if (result.status === 'succeeded') {
      const media = new URL(result.content.video_url);
      if (media.protocol !== 'https:') throw new Error('生成结果必须为 HTTPS');
      const response = await fetch(media, { signal: AbortSignal.timeout(90000) });
      if (!response.ok) throw new Error(`下载生成结果失败 HTTP ${response.status}`);
      const file = path.join(work, 'motion.mp4');
      fs.writeFileSync(file, Buffer.from(await response.arrayBuffer()));
      return { file, id, model: result.model ?? model, seconds: Number(result.duration) || seconds };
    }
    if (['failed', 'expired', 'cancelled'].includes(result.status)) {
      throw new Error(`生成任务 ${result.status} ${result.error?.code ?? ''}`);
    }
    await setTimeout(10000);
  }
  throw new Error('本次等待超时，生成任务可续跑');
}

function decodedBounds(file, w, h, frames) {
  const rgba = Buffer.alloc(w * h * 4);
  let left = w, top = h, right = -1, bottom = -1;
  const fd = fs.openSync(file, 'r');
  try {
    for (let f = 0; f < frames; f++) {
      if (fs.readSync(fd, rgba) !== rgba.length) throw new Error('采样帧数与动作时长不符');
      if (fourCorners(w, h).some((i) => rgba[i + 3] >= 32)) {
        throw new Error(`第 ${f + 1} 帧角落仍不透明，需核对输入透明度或抠像底色`);
      }
      let visible = 0;
      for (let i = 3; i < rgba.length; i += 4) {
        if (rgba[i] < 32) continue;
        visible++;
        const px = (i - 3) / 4, x = px % w, y = Math.floor(px / w);
        left = Math.min(left, x);
        right = Math.max(right, x);
        top = Math.min(top, y);
        bottom = Math.max(bottom, y);
      }
      if (visible < w * h * .06 || visible > w * h * .87) {
        throw new Error(`第 ${f + 1} 帧前景面积异常，请检查背景和角色是否撞色`);
      }
    }
  } finally {
    fs.closeSync(fd);
  }
  return { x: left, y: top, w: right - left + 1, h: bottom - top + 1 };
}

async function main() {
  if (controls.help) return console.log(usage);
  if (!controls.out || [controls.frames, controls.reference, controls.task].filter(Boolean).length !== 1
    || (controls.reference && !controls.action?.trim()) || !screens[controls.screen]) {
    throw new Error(usage);
  }
  const out = path.resolve(controls.out);
  if (fs.existsSync(out)) throw new Error('输出目录已存在，请指定新目录');
  const fps = int(controls.fps, 1, 24, '--fps');
  const height = int(controls.height, 96, 1024, '--height');
  const quality = int(controls.quality, 1, 100, '--quality');
  const seconds = int(controls.duration, 4, 30, '--duration');
  const work = fs.mkdtempSync(path.join(os.tmpdir(), 'pet-sheet-'));
  let stage;
  try {
    let input, inputArgs, duration, source, loop = !controls.once;
    let keyFilters = [];
    if (controls.frames) {
      const directory = path.resolve(controls.frames);
      const sequence = JSON.parse(fs.readFileSync(path.join(directory, 'sequence.json'), 'utf8'));
      const sourceFps = int(sequence.fps, 1, 60, 'sequence.json fps');
      const count = int(sequence.frame_count, 1, 1800, 'sequence.json frame_count');
      const first = int(sequence.start_frame, 0, 999999, 'sequence.json start_frame');
      if (!/^[a-zA-Z0-9_\-]*%0[1-6]d\.png$/.test(sequence.pattern) || sequence.transparent !== true) {
        throw new Error('PNG 目录需有 sequence.json、零填充帧号和 transparent=true');
      }
      const pattern = path.join(directory, sequence.pattern);
      input = pattern.replace(/%0(\d)d/, (_, n) => String(first).padStart(Number(n), '0'));
      inputArgs = ['-framerate', String(sourceFps), '-start_number', String(first), '-i', pattern];
      duration = count / sourceFps;
      loop &&= sequence.loop !== false;
      source = { type: 'transparent-png', label: sequence.name ?? null };
    } else {
      const motion = await seedance(work, loop, seconds, screens[controls.screen]);
      input = motion.file;
      inputArgs = ['-i', input];
      duration = motion.seconds;
      source = { type: 'seedance', model: motion.model, task: motion.id };
      const hex = controls.screen === 'green' ? '0x00ff00' : '0x0000ff';
      keyFilters = [`colorkey=${hex}:0.23:0.08`, `despill=type=${controls.screen}`];
    }
    const { width: sw, height: sh } = dimensions(input);
    const frames = Math.round(duration * fps);
    if (frames < 1 || frames > 144) throw new Error('雪碧图需为 1–144 帧，请降低帧率或缩短动作');
    const raw = path.join(work, 'frames.rgba');
    ffmpeg([...inputArgs, '-vf', [`fps=${fps}:start_time=0`, 'format=rgba', ...keyFilters].join(','),
      '-frames:v', String(frames), '-pix_fmt', 'rgba', '-f', 'rawvideo', raw]);
    const crop = decodedBounds(raw, sw, sh, frames);
    const innerH = height - margin * 2;
    const innerW = Math.max(1, Math.round(crop.w * innerH / crop.h));
    const width = innerW + margin * 2;
    let columns = 0, rows = 0, maxSide = Infinity;
    for (let cols = 1; cols <= frames; cols++) {
      const neededRows = Math.ceil(frames / cols);
      const side = Math.max(cols * width, neededRows * height);
      if (side < maxSide || (side === maxSide && cols * neededRows < columns * rows)) {
        maxSide = side;
        columns = cols;
        rows = neededRows;
      }
    }
    if (maxSide > 4096) throw new Error('图集尺寸超过 4096，请降低 --height 或 --fps');
    fs.mkdirSync(path.dirname(out), { recursive: true });
    stage = fs.mkdtempSync(path.join(path.dirname(out), '.pet-sheet-'));
    const rawInput = ['-f', 'rawvideo', '-pix_fmt', 'rgba', '-s', `${sw}x${sh}`, '-framerate', String(fps), '-i', raw];
    const frameFilter = [
      `crop=${crop.w}:${crop.h}:${crop.x}:${crop.y}:exact=1`, 'format=gbrap',
      'premultiply=inplace=1', `scale=${innerW}:${innerH}:flags=lanczos`, 'unpremultiply=inplace=1',
      'format=rgba', `pad=${width}:${height}:${margin}:${margin}:color=black@0`,
    ].join(',');
    const image = path.join(stage, 'sheet.webp');
    ffmpeg([...rawInput, '-vf', `${frameFilter},tile=${columns}x${rows}:nb_frames=${frames}:color=black@0`,
      '-frames:v', '1', '-c:v', 'libwebp', '-quality', String(quality), '-compression_level', '6',
      '-pix_fmt', 'yuva420p', image]);
    const meta = {
      image: 'sheet.webp', frames, w: width, h: height, fps, loop, columns, rows, order: 'row-major',
      anchor: {
        x: Math.round(margin + (sw / 2 - crop.x) * innerW / crop.w),
        y: margin + innerH,
      },
      crop, source, transparent: true,
    };
    fs.writeFileSync(path.join(stage, 'sheet.json'), JSON.stringify(meta, null, 2) + '\n');
    const webpBytes = fs.statSync(image).size;
    let gifBytes;
    if (controls['compare-gif']) {
      const gif = path.join(work, 'compare.gif');
      ffmpeg([...rawInput, '-filter_complex', `${frameFilter},split[a][b];[a]palettegen=stats_mode=diff[p];[b][p]paletteuse=dither=bayer:alpha_threshold=128:diff_mode=rectangle`,
        '-frames:v', String(frames), '-loop', loop ? '0' : '-1', gif]);
      gifBytes = fs.statSync(gif).size;
    }
    fs.renameSync(stage, out);
    stage = undefined;
    console.log(JSON.stringify({ output: out, webpBytes, gifBytes, ...meta }, null, 2));
  } finally {
    if (stage) fs.rmSync(stage, { recursive: true, force: true });
    fs.rmSync(work, { recursive: true, force: true });
  }
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
