# WebP 动作图集流程

输入单人全身设定图和动作描述，交付透明 `sheet.webp` 与 `sheet.json`。已有透明 PNG 序列可直接重新打包。新动作默认用 Seedance 2.5 做图生动作，循环动作把同一张图作为首尾帧。 [方舟首尾帧接口](https://docs.volcengine.com/docs/ark/seedance-2-5?lang=zh)

## 各形象的比例

以下为当前待机帧以 alpha ≥ 32 合并得到的可见轮廓。解码画布尺寸与人物占屏尺寸各自管理。

| 形象 | 当前单帧画布 | 可见轮廓 | 可见宽高比 | 390 px 宽舞台的起稿占屏尺寸 |
| --- | ---: | ---: | ---: | ---: |
| 小鲸 Q 版 | 423 × 480 | 380 × 432 | 0.88 | 约 211 × 240 |
| 小鲸 03 号原画版（大鲸鱼） | 360 × 640 | 353 × 630 | 0.56 | 约 179 × 320 |
| 花嫁蕾姆 | 360 × 480 | 304 × 401 | 0.76 | 约 182 × 240 |

根据舞台高度等比缩放。Q 版相对矮宽，原画版适当更高。用统一脚底基线对齐，同一动作的全帧共用裁切区域，换形象时重新按各自轮廓算命中区。手机上的最终尺寸随安全区调整。

## 生成和导出

准备 Node.js（支持内置 `fetch`）及带 `libwebp` 的 FFmpeg、FFprobe。先从设定板选一张正面的单人全身 PNG，头饰、手指、道具和鞋底四周留白。白底、透明底或指定的纯绿、纯蓝底均可。白底会按边缘连通范围改成抠像底，角色服装的白色层保留。若有被发丝包起来的白底缝隙，建议先用透明底参考图。角色本身偏绿时用 `--screen blue`。

已有立绘和动作文字时，在仓库根目录运行。输出需指定一个新目录。

```sh
node scripts/build-pet-sheet.mjs \
  --reference docs/character-art/deepseek-original.png \
  --action '固定站姿，肩衣轻微起伏一次，眨眼一次，发梢轻摆，回到原姿' \
  --duration 4 --fps 8 --height 384 \
  --out /tmp/deepseek-idle-new
```

该命令使用本机环境中的 `VOLCENGINE_ARK_API_KEY` 发起一条生成任务。遇到中断，按输出的任务 ID 执行 `--task cgt-… --out <新目录>` 继续下载和打包，并沿用原来的 `--screen`、`--once`。一次性动作加 `--once`。描述用「起势 → 主动作 → 收势」，每条只强调一个主要动作，镜头固定，参考底色和全身边界贯穿全程。

已有透明序列时，解压到临时目录并保留 `sequence.json`。可用 `--compare-gif` 对比同尺寸、同帧数的 GIF 大小。

```sh
frames_dir=$(mktemp -d)
unzip -q docs/character-art/deepseek-idle/transparent/idle-frames-alpha.zip -d "$frames_dir"
node scripts/build-pet-sheet.mjs --frames "$frames_dir" \
  --fps 6 --height 384 --compare-gif --out /tmp/deepseek-idle-webp
```

`sheet.json` 记录帧数、每格宽高、列数、行数、帧率、循环和锚点。第 `i` 帧从 0 开始，取帧原点为 `(i % columns) × w`、`floor(i / columns) × h`。播放器将 `anchor` 对齐舞台脚底基线。每张图集最长边限制为 4096 px，超出时降低帧率或单帧高度后重打。

## 当前验证与包体

03 号原画待机已用现有透明帧重新打包，时长仍为 4 秒。24 帧，每格 218 × 384，6 列 × 4 行，透明 WebP 约 **0.54 MB**。同批输入以相同规格输出 GIF 约 **0.96 MB**。GIF 可作预览；即使某个动作 GIF 更小，也需先看颜色、透明边缘与播放表现。 [当前 WebP](character-art/deepseek-idle/webp/sheet.webp) · [取帧 JSON](character-art/deepseek-idle/webp/sheet.json)

大鲸鱼待机已接入小站。Feed 自动循环播放透明 WebP，详情支持切换大鲸鱼和 Q 版。播放器按每版的格宽、格高、列数和脚底锚点取帧，Q 版等现有动作继续使用横排 PNG。直接导入小站 ZIP 可保留 WebP。当前版本的互动 CLI 重新打包会转成同名 PNG，播放器也可读取这份产物。上线前还需在 iOS、Android 真机及深浅背景复核透明边缘、白色服装细节和循环。

50 MB 总包预算先按 Feed 2 MB、详情共享 5 MB、默认大鲸鱼详情 6 MB、其他宠物单版约 2.5 MB 分配。Feed 默认展示大鲸鱼，主包只放首屏依赖、轻量待机和当前背景。进入详情补齐默认角色动作，打开角色列表先读缩略图，点选才加载目标宠物。切换时在舞台显示浅蒙层，目标首帧解码成功后换角色并撤掉蒙层。失败时保留当前角色，可重试。
