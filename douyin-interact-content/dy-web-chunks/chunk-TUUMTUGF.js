(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadPackage) {
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// chunk-TUUMTUGF.js
var chunk_TUUMTUGF_exports = {};
__export(chunk_TUUMTUGF_exports, {
  DEFAULT_APPEARANCE: () => DEFAULT_APPEARANCE,
  MAX_SCALE: () => MAX_SCALE,
  MIN_SCALE: () => MIN_SCALE,
  PET_GROUPS: () => PET_GROUPS,
  createPet: () => createPet,
  createWhaleStore: () => createWhaleStore,
  drawCapsule: () => drawCapsule,
  drawControl: () => drawControl,
  drawCover: () => drawCover,
  drawIcon: () => drawIcon,
  drawLoadStatus: () => drawLoadStatus,
  drawPanelCell: () => drawPanelCell,
  inside: () => inside,
  petDef: () => petDef,
  petGroup: () => petGroup,
  roundRect2: () => roundRect2
});
module.exports = __toCommonJS(chunk_TUUMTUGF_exports);
function createCloudProgress(snapshot, restore) {
  const interval = 3e3;
  let archive = null;
  let loaded = false;
  let loading = false;
  let saving = false;
  let dirty = false;
  let nextRead = 0;
  let nextWrite = 0;
  let timer = null;
  let readTimer = null;
  let retryDelay = interval;
  let savedText = null;
  function schedule() {
    if (!loaded || !dirty || saving || timer !== null) return;
    timer = (0, __douyinInteractBridgeWin.setTimeout)(save, Math.max(0, nextWrite - __douyinInteractBridgeWin.performance.now()));
  }
  async function save() {
    timer = null;
    saving = true;
    try {
      const text = JSON.stringify(snapshot());
      if (text !== savedText) {
        const result = await archive.saveArchive(text);
        if (!result.ok) throw new Error(result.message, {cause: result});
        savedText = text;
        nextWrite = __douyinInteractBridgeWin.performance.now() + interval;
      }
      dirty = JSON.stringify(snapshot()) !== savedText;
      retryDelay = interval;
    } catch (error) {
      __douyinInteractBridgeWin.console.warn("[\u4E91\u5B58\u6863] \u4FDD\u5B58\u5931\u8D25\uFF0C\u5C06\u91CD\u8BD5", error);
      nextWrite = __douyinInteractBridgeWin.performance.now() + retryDelay;
      retryDelay = Math.min(6e4, retryDelay * 2);
    } finally {
      saving = false;
      schedule();
    }
  }
  async function start() {
    if (loaded || loading || readTimer !== null) return;
    const wait = nextRead - __douyinInteractBridgeWin.performance.now();
    if (wait > 0) {
      readTimer = (0, __douyinInteractBridgeWin.setTimeout)(() => {
        readTimer = null;
        void start();
      }, wait);
      return;
    }
    loading = true;
    try {
      const dy = __douyinInteractBridgeWin.dy;
      const client = "createArchive" in dy && typeof dy.createArchive === "function" ? await dy.createArchive() : dy;
      const result = await client.loadArchive();
      if (!result.ok) throw new Error(result.message, {cause: result});
      if (result.exist) {
        restore(JSON.parse(result.archive));
        savedText = result.archive;
      }
      archive = client;
      loaded = true;
      schedule();
    } catch (error) {
      __douyinInteractBridgeWin.console.warn("[\u4E91\u5B58\u6863] \u6682\u65F6\u65E0\u6CD5\u6062\u590D\u8FDB\u5EA6", error);
    } finally {
      nextRead = __douyinInteractBridgeWin.performance.now() + interval;
      loading = false;
    }
  }
  function changed() {
    dirty = true;
    if (loaded) schedule();
    else void start();
  }
  return { start, changed };
}
var DEFAULT_APPEARANCE = "xiaojing";
const DADA_APPEARANCE = "xiaojing-dada";
const PET_GROUPS = [
  { id: "xiaojing", name: "深深", portrait: DEFAULT_APPEARANCE, appearances: [DEFAULT_APPEARANCE, DADA_APPEARANCE, "xiaojing-original"] },
  { id: "rem", name: "花嫁蕾姆", nickname: "蕾姆", portrait: "rem", appearances: ["rem"] },
  { id: "white-dragon", name: "龙娘", nickname: "小白龙", portrait: "white-dragon", appearances: ["white-dragon", "white-dragon-original"] },
  { id: "claude", name: "Claude 娘", portrait: "claude", appearances: ["claude", "claude-original"] }
];
function petGroup(appearance) {
  return PET_GROUPS.find(group => group.appearances.includes(appearance)) || PET_GROUPS[0];
}
const XIAOJING_POOLS = {
  idle: ["idle"],
  walk: ["walk"],
  drag: ["drag"],
  clicks: ["click-a", "click-b", "click-c", "click-d", "click-e"],
  pats: ["pat-a", "pat-b"],
  smalls: ["small-a", "small-b", "small-c", "small-d", "small-e", "small-f", "small-g", "small-h"],
  turns: ["turn"],
  sleeps: ["sleep"],
  eats: ["eat-a", "eat-b"]
};
const XIAOJING_LINES = {
  classicReactions: true,
  greet: ["喂，今天吃饭了吗？", "窗边还有位置。", "……你回来啦。"],
  idle: ["水凉了，要换一杯吗？", "听，水在响。", "再坐一会儿吧。", "……有点想吃白饭。", "我刚刚没在发呆。"],
  tap2: ["别、别一直戳耳鳍！", "哼，衣角都乱了。", "手先放一放。"],
  angry: ["哼，我的白饭不给你了。", "再戳就甩尾巴啦！", "……我要换个座位。"],
  jump: ["尾巴差点碰到杯子！", "喂，差点跳太高了！", "……我站稳了。"],
  pat: ["……哼，还行。", "轻一点就好。", "……可以再一下。"],
  drop: ["呼，站稳了。", "哼，裙摆都皱了。", "下回记得先说。"],
  actions: {
    walk: ["等等我，裙摆有点长。", "这边走，别踩到尾巴。"],
    drag: ["喂，尾巴还悬着呢！", "放我下来，裙摆要乱了。", "轻点，我又不会游走。"],
    "click-a": ["哼，只跳一下哦。", "呀，脚自己弹起来了。"],
    "click-b": ["……我才没被吓到。", "喂，怎么突然伸手！"],
    "click-c": ["哼，耳鳍不能乱碰。", "你再戳，我就转过去。"],
    "click-d": ["喂，我在这儿。", "挥过手了，看见没？"],
    "click-e": ["好痒……停一下！", "唔，那里会痒啦。"],
    "pat-a": ["呀！我还没准备好。", "先说一声嘛。"],
    "pat-b": ["唔……再伸一下。", "肩膀松一点了。"],
    "small-a": ["哼哼……不许笑。", "这段只哼给你听。"],
    "small-b": ["咚、咚，听得见吗？", "跟我敲两下。"],
    "small-c": ["哈啊……阳光太暖了。", "……借我眯一会儿。"],
    "small-d": ["裙摆理好了，欢迎回来。", "这次行礼没踩到裙边。"],
    "small-e": ["耳鳍这边翘起来了。", "……头饰戴正了吗？"],
    "small-f": ["再敲两下就好。", "嘘，差一点就写完了。"],
    "small-g": ["风分你一点。", "这边凉快，过来坐。"],
    "small-h": ["咦，刚才谁走过去了？", "我看看窗外就好。"],
    turn: ["喂，看尾巴往哪边摆。", "转完了，裙摆还好吧？"],
    sleep: ["唔……白饭先留着。", "……就闭一下眼睛。"],
    "window-idle": ["陪我听会儿水声。", "阳光刚好，坐一会儿？"],
    "eat-a": ["是白饭啊……那我吃一口。", "我自己捧着碗就好。"],
    "eat-b": ["糖壳咬起来脆脆的。", "嘶……里面有点酸。"],
    flute: ["等我换口气，再吹一段。", "这句吹给你听。"],
    violin: ["这一弓，轻一点。", "等最后一声落下。"],
    "pet-cat": ["嘘，让它先闻闻手。", "它蹭过来了……别笑。"],
    "maid-dance": ["裙摆会跟上我的。", "……漏了一拍也不许笑。"],
    "juggle-three-balls": ["一、二……第三个也接住了。", "哼，接得还行吧？"],
    "await-meal": ["闻到米饭香了。开饭了吗？", "碗拿来了，我先等着。"],
    "slap-floor-with-tail": ["咚。尾巴有它自己的想法。", "喂，地板没事吧？"],
    "whale-blow-bubbles": ["嘘，这颗泡泡还没破。", "看它飘到窗边去了。"]
  }
};
const DADA_LINES = {
  greet: ["哒，我在这儿。", "坐近一点吧。"],
  idle: ["听，水在响。", "窗边真暖和。"],
  jump: ["呀，尾巴差点碰到了。"],
  pat: ["嗯，轻一点就好。"],
  drop: ["好了，站稳啦。"],
  actions: {
    walk: ["我跟着你走。", "慢一点，等我。"],
    drag: ["轻一点，尾巴还悬着呢。", "等等，我扶一下小鲸。"],
    "hug-charm": ["小鲸在这儿，抱稳了。", "哒，别把小鲸弄掉啦。"],
    "listen-water": ["嘘，我听见水声了。", "那边有小小的水声。"],
    "shy-smile": ["哒……我有点害羞。", "再轻轻摸一下也好。"],
    "sleepy-yawn": ["哈啊……借我眯一会儿。", "先闭一下眼睛。"]
  }
};
const REM_LINES = {
  classicReactions: true,
  greet: ["您回来啦，窗边请坐。", "辛苦了，先歇一歇吧。", "蕾姆给您留了个位置。"],
  idle: ["阳光落在花瓣上了。", "您慢慢说，蕾姆听着。", "帘子轻轻动了一下。", "今天的窗边真暖和。", "要添一点茶吗？"],
  tap2: ["等等，花饰要歪了。", "蕾姆在呢，叫一声就好。", "袖口有些皱了呢。"],
  angry: ["蕾姆要先把裙子理好。", "请留一点地方给裙摆。", "蕾姆也会小小地生气哦。"],
  jump: ["呀，花瓣要掉下来啦！", "蕾姆的裙摆飘起来了。", "呼，发饰还在。"],
  pat: ["蕾姆把这份心意收好啦。", "嗯，今天也辛苦了。", "蕾姆会继续加油的。"],
  drop: ["谢谢，蕾姆站稳了。", "呼，裙摆落下来了。", "让蕾姆理一理裙边吧。"],
  actions: {
    walk: ["蕾姆提好裙摆就来。", "您慢一点，蕾姆跟得上。"],
    drag: ["请慢一点，裙摆会散开。", "呀，蕾姆先扶住花饰。", "能轻轻放下蕾姆吗？"],
    "click-a": ["蕾姆……有点害羞。", "您一直看着，蕾姆会脸红。"],
    "click-b": ["蕾姆在这里，您看见了吗？", "欢迎回来，窗边有空位。"],
    "click-c": ["呵呵，您也笑了呢。", "让蕾姆笑得停不下来。"],
    "click-d": ["唔，蕾姆要鼓一下脸。", "这次蕾姆要小小地抗议。"],
    "click-e": ["您这么说，蕾姆会脸红的。", "蕾姆的脸有点烫。"],
    "pat-a": ["做得真好，给您鼓掌。", "蕾姆为您高兴。"],
    "pat-b": ["蕾姆给您点个赞。", "嗯，蕾姆觉得很棒。"],
    "small-a": ["蕾姆轻轻哼一段。", "您也知道这支曲子吗？"],
    "small-b": ["嗯……伸一伸就精神了。", "伸完懒腰，再去倒茶。"],
    "small-c": ["哈啊……窗边太暖和了。", "蕾姆只眯一小会儿。"],
    "small-d": ["嗯，花饰戴正了。", "让蕾姆看看头纱。"],
    "small-e": ["蕾姆向您行个礼。", "裙摆放好啦，请进。"],
    "small-f": ["让蕾姆把这件事记下来。", "今日的阳光，也写一笔。"],
    "small-g": ["它把下巴搁在手心了。", "小猫喜欢这样轻轻摸。"],
    "small-h": ["风够轻吗？", "蕾姆给您扇一会儿。"],
    turn: ["您在叫蕾姆吗？", "等等，蕾姆回头看看。"],
    sleep: ["茶……盖着就不会凉。", "嗯……再睡一小会儿。"],
    "eat-a": ["米饭刚好温温的。", "蕾姆先尝一小口。"],
    "eat-b": ["唔，舌尖一下就凉了。", "冰淇淋化得真快呢。"],
    "serve-tea": ["茶有些烫，请慢用。", "把杯柄转过来，好拿些。"],
    "heart-hands": ["这颗心送给您。", "嗯，刚好是心的形状。"],
    "blow-bubbles": ["轻一点，它就飞起来了。", "那颗泡泡里有彩虹。"],
    "magic-flower": ["手心里开了一朵。", "这朵花，蕾姆想送给您。"],
    "greet-with-bouquet": ["请收下这束花。", "蕾姆挑了今早开的花。"],
    "birthday-cake": ["许个愿吧，蕾姆等您。", "今天第一块蛋糕给您。"],
    "smooth-skirt": ["让蕾姆把这里抚平。", "裙摆理好了，久等啦。"],
    "adjust-veil": ["头纱的边角翘起来了。", "这边别好，就不会滑了。"]
  }
};
const WHITE_DRAGON_LINES = {
  greet: ["你来得正好，我刚调完一圈。", "来看看，星轨快对上了。", "有个点子，陪我试试看？"],
  idle: ["再调一点，应该就对上了。", "这颗有点偏，记一下。", "先把尾巴收好。", "今晚第一颗星会在哪儿？", "翅尖刚才动了一下。"],
  jump: ["差一点就没接住。", "刻度刚才跳了一格！", "翼尖差点扫过去。"],
  pat: ["嗯，现在可以。", "轻一点，角尖怕磕。", "这次没碰到角。"],
  drop: ["脚踩实了，翼可以收了。", "好了，刻度还在。", "尾巴也落地了。"],
  actions: {
    walk: ["我去那边对一下位置。", "翼尖收拢了，可以走。"],
    drag: ["慢点，角会碰到。", "先等我把翼收起来。", "离地了？尾巴还没收。"],
    "catch-star": ["接住了，先记下落点。", "看，星点在我手心里。", "嗯，这回对上了。"],
    "align-stars": ["差半格……这次对上了。", "可以，先试一版。", "第三颗亮了，记下来。"],
    "stretch-wings": ["给翼尖留一点地方。", "左边好了，再伸右边。", "呼，这回能伸开了。"],
    "read-star-map": ["这一页标着回程。", "你看，三颗刚好连成线。", "最亮那颗要先圈出来。"],
    "guard-horns": ["等一下，别碰到角。", "往这边一点，避开角尖。"],
    surprised: ["咦？它怎么自己亮了！", "我还没碰那个节点！"],
    shy: ["刚才得意得太明显了？", "唔，别盯着翼尖看。"],
    proud: ["这一圈可是我调准的。", "看，一个节点都没偏。"],
    smile: ["嗯，这次配合得很好。", "下回还找你帮我。"],
    "curious-tilt": ["咦，怎么又偏了半格？", "从这边看，好像不太一样。"],
    "sleepy-yawn": ["哈啊……还剩最后一格。", "翅膀比我先困了。"],
    "sip-tea": ["先喝口茶，再看刻度。", "喝完这口就继续。"]
  }
};
const CLAUDE_LINES = {
  greet: ["刚读到个好地方，要听吗？", "来，窗边这把椅子给你。", "我给你留了一页。"],
  idle: ["嗯，我读到这里。", "这一句我想再读一遍。", "这段写得很轻。", "页边还有一点空。", "让我想一想。"],
  jump: ["书签差点掉了。", "呀，夹着的纸页滑了一下。", "我先按住页角。"],
  pat: ["嗯，我听着呢。", "故事还有一小段。", "坐近一点也可以。"],
  drop: ["好了，书还在怀里。", "谢谢，没折到页角。", "让我看看翻到哪了。"],
  actions: {
    walk: ["我把书抱稳就过来。", "等我一下，书页还开着。"],
    drag: ["慢一点，书还没合上。", "等我按住那一页。", "书签还露在外头呢。"],
    bookmark: ["等等，我夹张书签。", "这页先留着。", "夹在这儿，下次接着读。"],
    annotate: ["让我在页边补一句。", "这个细节先画个圈。", "这里留白，等下一遍读。"],
    "floating-pages": ["两张都回到书里了。", "慢慢来，按页码回去。", "还有一张，先别合书。"],
    "close-book-smile": ["书先合上，听你说。", "读完这一段，心里很暖。"],
    "soft-smile": ["书先合上，听你说。", "这一段，想留着和你聊。"],
    "hide-behind-book": ["别急，让我躲一小会儿。", "……你刚才的话，我听见了。"],
    "adjust-bow": ["页码记下了，理一下领结。", "嗯，领结现在正了。"]
  }
};
const whaleIdleTrim = { x: 5, y: 5, w: 353, h: 630 };
var PETS = [
  {
    id: "xiaojing-original",
    name: "大鲸鱼",
    styleLabel: "原画",
    thumbnail: "xiaojing-original.png",
    assetPack: "pet-xiaojing-original",
    shows: [["window-idle", "窗边小憩"], ["small-d", "提裙行礼"], ["click-d", "挥挥手"], ["small-g", "摇扇纳凉"], ["eat-a", "吃白饭"], ["eat-b", "吃糖葫芦"]],
    anchor: { x: 107 / 218, y: 380 / 384 },
    heightRatio: 0.78,
    lines: XIAOJING_LINES,
    pools: XIAOJING_POOLS,
    anims: {
      idle: { frames: 24, columns: 6, w: 363, h: 640, trim: whaleIdleTrim, fps: 6, loop: true, speed: 1 },
      "window-idle": { file: "idle.png", frames: 24, columns: 6, w: 363, h: 640, trim: whaleIdleTrim, fps: 6, loop: false, speed: 1 }
    }
  },
  {
    id: DEFAULT_APPEARANCE,
    name: "深深",
    styleLabel: "深深",
    thumbnail: "xiaojing-chibi.png",
    assetPack: "pet-xiaojing",
    anchor: { x: 0.5, y: 454 / 480 },
    shows: [["eat-a", "吃白饭"], ["eat-b", "吃糖葫芦"], ["flute", "吹笛子"], ["violin", "拉小提琴"], ["pet-cat", "摸猫"], ["maid-dance", "女仆舞"]],
    lines: XIAOJING_LINES,
    pools: XIAOJING_POOLS,
    anims: {
      "idle": { src: "assets/animations/xiaojing/idle.png", frames: 8, columns: 4, w: 563, h: 640, fps: 8, loop: true,
        trim: { x: 52, y: 42, w: 458, h: 565 }, duration: 1, frameStarts: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875] },
      "walk": { frames: 8, w: 423, h: 480, fps: 12, loop: true },
      "drag": { frames: 6, w: 423, h: 480, fps: 10, loop: true },
      "click-a": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "click-b": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "click-c": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "click-d": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "click-e": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "pat-a": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "pat-b": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-a": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-b": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-c": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-d": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-e": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-f": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-g": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "small-h": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "turn": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "sleep": { frames: 6, w: 423, h: 480, fps: 8, loop: true },
      "eat-a": { frames: 8, w: 423, h: 480, fps: 10, loop: false },
      "eat-b": { frames: 8, w: 423, h: 480, fps: 10, loop: false }
    }
  },
  {
    id: DADA_APPEARANCE,
    name: "哒哒",
    styleLabel: "哒哒",
    thumbnail: "xiaojing-dada.png",
    assetPack: "pet-xiaojing-dada",
    anchor: { x: 0.5, y: 495 / 512 },
    shows: [["listen-water", "偏头听水", "日常"], ["hug-charm", "护住小鲸", "日常"], ["shy-smile", "害羞轻笑", "表情"], ["sleepy-yawn", "掩袖打哈欠", "表情"]],
    lines: DADA_LINES,
    pools: {
      idle: ["idle"], walk: ["idle"], drag: ["idle"], clicks: ["hug-charm"], pats: ["shy-smile"],
      smalls: ["listen-water", "sleepy-yawn"], turns: [], sleeps: [], eats: []
    },
    anims: { idle: { frames: 1, columns: 1, w: 377, h: 512, fps: 1, loop: true } }
  },
  {
    id: "rem",
    name: "\u82B1\u5AC1\u857E\u59C6",
    thumbnail: "rem-bridal.png",
    assetPack: "pet-rem",
    anchor: { x: 0.5, y: 439 / 480 },
    shows: [["eat-a", "吃白饭"], ["eat-b", "吃冰淇淋"], ["serve-tea", "端茶"], ["heart-hands", "比心"], ["blow-bubbles", "吹泡泡"], ["magic-flower", "变出花"]],
    lines: REM_LINES,
    pools: {
      idle: ["idle"],
      walk: ["walk"],
      drag: ["drag"],
      clicks: ["click-a", "click-b", "click-c", "click-d", "click-e"],
      pats: ["pat-a", "pat-b"],
      smalls: ["small-a", "small-b", "small-c", "small-d", "small-e", "small-f", "small-g", "small-h"],
      turns: ["turn"],
      sleeps: ["sleep"],
      eats: ["eat-a", "eat-b"]
    },
    anims: {
      "idle": { frames: 8, w: 288, h: 384, columns: 4, fps: 8, loop: true,
        duration: 1, frameStarts: [0, 0.125, 0.25, 0.375, 0.5, 0.625, 0.75, 0.875] },
      "walk": { frames: 8, w: 360, h: 480, fps: 12, loop: true },
      "drag": { frames: 6, w: 360, h: 480, fps: 10, loop: true },
      "click-a": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "click-b": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "click-c": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "click-d": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "click-e": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "pat-a": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "pat-b": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-a": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-b": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-c": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-d": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-e": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-f": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-g": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "small-h": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "turn": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "sleep": { frames: 6, w: 360, h: 480, fps: 8, loop: true },
      "eat-a": { frames: 8, w: 360, h: 480, fps: 10, loop: false },
      "eat-b": { frames: 8, w: 360, h: 480, fps: 10, loop: false }
    }
  },
  {
    id: "white-dragon",
    name: "龙娘",
    styleLabel: "Q 版",
    thumbnail: "white-dragon.png",
    assetPack: "pet-white-dragon",
    anchor: { x: 0.5, y: 397 / 416 },
    shows: [
      ["align-stars", "校准星仪"], ["stretch-wings", "舒展双翼"], ["read-star-map", "翻看星图"], ["guard-horns", "护角"],
      ["surprised", "惊讶", "表情"], ["shy", "害羞", "表情"], ["proud", "得意", "表情"], ["smile", "闭眼笑", "表情"]
    ],
    lines: WHITE_DRAGON_LINES,
    pools: {
      idle: ["idle"], walk: ["walk"], drag: ["drag"], clicks: ["catch-star"],
      pats: ["smile", "guard-horns"], smalls: ["stretch-wings", "shy", "proud"], turns: [], sleeps: [], eats: []
    },
    anims: {
      idle: { frames: 18, w: 352, h: 416, columns: 6, fps: 8, loop: true, speed: 1, frameIndices: [0, 1, 2, 3, 3, 3, 3, 2, 1, 0, 4, 5, 6, 7, 6, 6, 5, 4] },
      "catch-star": { frames: 6, w: 352, h: 416, columns: 2, frameIndices: [0, 1, 1, 1, 1, 0], fps: 8, loop: false, speed: 1 },
      "align-stars": { frames: 16, w: 352, h: 416, columns: 4, frameIndices: [0, 0, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 3, 3, 2, 0], fps: 7, loop: false, speed: 1 },
      surprised: { frames: 6, w: 352, h: 416, columns: 2, frameIndices: [0, 1, 2, 3, 3, 0], fps: 7, loop: false, speed: 1 },
      shy: { frames: 6, w: 352, h: 416, columns: 2, frameIndices: [0, 1, 2, 3, 3, 0], fps: 7, loop: false, speed: 1 },
      proud: { frames: 6, w: 352, h: 416, columns: 2, frameIndices: [0, 1, 2, 3, 3, 0], fps: 7, loop: false, speed: 1 },
      smile: { frames: 6, w: 352, h: 416, columns: 2, frameIndices: [0, 1, 2, 3, 3, 0], fps: 7, loop: false, speed: 1 }
    }
  },
  {
    id: "white-dragon-original",
    name: "龙娘",
    styleLabel: "原画",
    thumbnail: "white-dragon-original.png",
    assetPack: "pet-white-dragon-original",
    anchor: { x: 0.5, y: 519 / 540 },
    heightRatio: 0.78,
    shows: [
      ["stretch-wings", "舒展双翼"], ["read-star-map", "翻看星图"],
      ["catch-star", "接住星点"], ["guard-horns", "护角"], ["shy", "害羞", "表情"]
    ],
    lines: WHITE_DRAGON_LINES,
    pools: {
      idle: ["idle"], walk: ["walk"], drag: ["drag"], clicks: ["catch-star"],
      pats: ["guard-horns"], smalls: ["stretch-wings", "read-star-map", "shy"], turns: [], sleeps: [], eats: []
    },
    anims: {
      idle: { frames: 8, w: 396, h: 540, columns: 4, fps: 3.0651340996168583, loop: true,
        duration: 2.61, frameStarts: [0, 0.38, 0.7, 1.04, 1.16, 1.48, 1.83, 2.21], speed: 1 }
    }
  },
  {
    id: "claude",
    name: "Claude 娘",
    styleLabel: "Q 版",
    thumbnail: "claude-chibi.png",
    assetPack: "pet-claude",
    anchor: { x: 0.5, y: 369 / 384 },
    shows: [
      ["bookmark", "夹书签"], ["annotate", "认真批注"], ["floating-pages", "归还浮页"],
      ["close-book-smile", "合书轻笑", "表情"], ["hide-behind-book", "害羞遮脸", "表情"]
    ],
    lines: CLAUDE_LINES,
    pools: {
      idle: ["idle"], walk: ["walk"], drag: ["drag"], clicks: ["bookmark"],
      pats: ["close-book-smile"], smalls: ["annotate", "hide-behind-book"], turns: [], sleeps: [], eats: []
    },
    anims: {
      idle: { frames: 8, w: 320, h: 384, columns: 4, fps: 3.0651340996168583, loop: true,
        duration: 2.61, frameStarts: [0, 0.38, 0.7, 1.04, 1.16, 1.48, 1.83, 2.21], speed: 1 }
    }
  },
  {
    id: "claude-original",
    name: "Claude 娘",
    styleLabel: "原画",
    thumbnail: "claude-original.png",
    assetPack: "pet-claude-original",
    anchor: { x: 0.5, y: 519 / 540 },
    heightRatio: 0.78,
    shows: [
      ["bookmark", "夹书签"], ["annotate", "认真批注"], ["floating-pages", "归还浮页"],
      ["soft-smile", "合书轻笑", "表情"], ["adjust-bow", "整理领结", "日常"]
    ],
    lines: CLAUDE_LINES,
    pools: {
      idle: ["idle"], walk: ["walk"], drag: ["drag"], clicks: ["bookmark"],
      pats: ["soft-smile"], smalls: ["annotate", "adjust-bow"], turns: [], sleeps: [], eats: []
    },
    anims: {
      idle: { frames: 8, w: 342, h: 540, columns: 4, fps: 2.831858407079646, loop: true,
        duration: 2.825, frameStarts: [0, 0.43, 0.845, 1.165, 1.295, 1.585, 2.005, 2.395], speed: 1 }
    }
  }
];
function petDef(id) {
  for (let i = 0; i < PETS.length; i++) {
    if (PETS[i].id === id) return PETS[i];
  }
  return PETS.find(pet => pet.id === DEFAULT_APPEARANCE);
}
var ASPECT = 760 / 976;
var PRESET_NAMES = ["深深", "喔鲸鲸", "\u9CB8\u5B9D", "\u6CE1\u6CE1", "\u56E2\u5B50"];
var MIN_SCALE = 60;
var MAX_SCALE = 220;
// 角色动作默认基础速度为 0.6，互动和提示仍按真实时间计时。
var MOTION_SPEED = 0.6;
// 图集动作和表情在各自原速度基础上降至 0.6 倍，保留逐帧停顿比例。
var ANIMATION_PLAYBACK_RATE = 0.6;
var GRAV = 4800;
var WALK_BASE = 170;
var HISS_TIME = 0.64;
var LAND_TIME = 0.28;
var JUMP_TIME = 0.42;
var JUMP_LIFT = 0.2;
var HAPPY_TIME = 0.46;
var SHIVER_TIME = 0.45;
var BUBBLE_IN = 0.22;
var BUBBLE_OUT = 0.16;
var TAP_RESET = 4;
var DOUBLE_TAP = 0.3;
const IDLE_ACTION_DELAY = 5;
const ACTION_WARMUP_DELAY = 1.7;
const ACTION_WARMUP_INTERVAL = 0.16;
var INK = "#2E4763";
var INK_SOFT = "#6E87A3";
var PAPER = "#FBFDFF";
var ACCENT = "#5B87C6";
var BORDER = "#D6E4F2";
var COLORS = { ink: INK, inkSoft: INK_SOFT, paper: PAPER, accent: ACCENT, border: BORDER, mark: "#EE6B6B" };
function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}
function rand(min, max) {
  return min + Math.random() * (max - min);
}
function pick(list) {
  return list[Math.floor(Math.random() * list.length)];
}
function roundRect(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function keyframe(p, frames) {
  if (p <= frames[0][0]) return frames[0][1];
  for (let i = 1; i < frames.length; i++) {
    const to = frames[i];
    if (p <= to[0]) {
      const from = frames[i - 1];
      const span = to[0] - from[0];
      const k = span <= 0 ? 0 : (p - from[0]) / span;
      return from[1].map(function(v, j) {
        return v + (to[1][j] - v) * k;
      });
    }
  }
  return frames[frames.length - 1][1];
}
function easeOutBack(p) {
  const c = 1.70158;
  const k = p - 1;
  return 1 + (c + 1) * k * k * k + c * k * k;
}
function createWhaleStore(onRestore) {
  const state = { scale: 100, bg: "window", muted: false, character: DEFAULT_APPEARANCE };
  const backgrounds = ["scene", "plain", "window"];
  const nicknames = new Map();
  const appearances = new Map();
  const edited = new Set();
  function namesFor(group) {
    if (group.id === "xiaojing") return PRESET_NAMES;
    return group.nickname ? [group.name, group.nickname] : [group.name];
  }
  function nicknameFor(id) {
    if (id === DADA_APPEARANCE) return petDef(id).name;
    const group = petGroup(id);
    return nicknames.get(group.id) || group.name;
  }
  function setPreference(key, value) {
    edited.add(key);
    state[key] = value;
    cloud.changed();
    return value;
  }
  const cloud = createCloudProgress(
    function() {
      return {
        v: 2,
        name: nicknameFor("xiaojing"),
        nicknames: Object.fromEntries(nicknames),
        scale: state.scale,
        bg: state.bg,
        muted: state.muted,
        character: state.character,
        appearances: Object.fromEntries(appearances)
      };
    },
    function(record) {
      const isRecord = value => value !== null && typeof value === "object" && !Array.isArray(value);
      const isNameMap = value => isRecord(value) && Object.values(value).every(entry => typeof entry === "string");
      if (!isRecord(record) || (record.v !== undefined && record.v !== 1 && record.v !== 2) ||
          (record.scale !== undefined && !Number.isFinite(record.scale)) ||
          (record.muted !== undefined && typeof record.muted !== "boolean") ||
          ["bg", "character", "name"].some(key => record[key] !== undefined && typeof record[key] !== "string") ||
          ["nicknames", "appearances"].some(key => record[key] !== undefined && !isNameMap(record[key]))) {
        throw new Error("存档格式不对");
      }
      let changed = false;
      const restored = PETS.find(pet => pet.id === record.character)?.id;
      for (const group of PET_GROUPS) {
        const nickname = record.nicknames?.[group.id] ?? (group.id === "xiaojing" ? record.name : undefined);
        if (!nicknames.has(group.id) && namesFor(group).includes(nickname)) {
          nicknames.set(group.id, nickname);
          changed = true;
        }
        if (appearances.has(group.id)) continue;
        const saved = group.appearances.includes(restored) ? restored : record.appearances?.[group.id];
        if (group.appearances.includes(saved)) {
          appearances.set(group.id, saved);
          changed = true;
        }
      }
      const saved = {
        scale: Number.isFinite(record.scale) ? clamp(Math.round(record.scale), MIN_SCALE, MAX_SCALE) : undefined,
        bg: backgrounds.includes(record.bg) ? record.bg : undefined,
        muted: typeof record.muted === "boolean" ? record.muted : undefined,
        character: restored
      };
      for (const [key, value] of Object.entries(saved)) {
        if (value === undefined || edited.has(key) || state[key] === value) continue;
        state[key] = value;
        changed = true;
      }
      if (changed && onRestore) onRestore();
    }
  );
  return {
    state,
    start: cloud.start,
    get pet() {
      return petDef(state.character);
    },
    nicknameFor,
    cycleName(id) {
      if (id === DADA_APPEARANCE) return nicknameFor(id);
      const group = petGroup(id);
      const options = namesFor(group);
      const index = options.indexOf(nicknameFor(id));
      const next = options[(index + 1) % options.length];
      nicknames.set(group.id, next);
      cloud.changed();
      return next;
    },
    setAppearance(id) {
      const group = petGroup(id);
      if (!group.appearances.includes(id)) return;
      appearances.set(group.id, id);
      setPreference("character", id);
    },
    appearanceFor(group) {
      return appearances.get(group.id) || group.appearances[0];
    },
    setScale(value) {
      if (!Number.isFinite(value)) return state.scale;
      return setPreference("scale", clamp(Math.round(value), MIN_SCALE, MAX_SCALE));
    },
    setBackground(bg) {
      if (backgrounds.includes(bg)) setPreference("bg", bg);
    },
    toggleMuted() {
      return setPreference("muted", !state.muted);
    }
  };
}
function createPet(store, options) {
  const onAsset = options && options.onAsset;
  const vibrate = options && options.vibrate;
  const P = {
    x: 0,
    y: 0,
    vy: 0,
    state: "idle",
    stable: "idle",
    walkTo: null,
    dragging: false,
    mode: "",
    t: 0,
    // 全局时间（秒），待机呼吸和气泡升空都用它
    stateT: 0,
    // 当前动作的时间，按动作倍率推进（秒）
    quietT: 0,
    // 距上次互动多久
    idleT: rand(4.5, 8),
    idleActionT: 0,
    taps: 0,
    tapResetT: 0,
    lastTapAt: -1,
    marks: [],
    bubble: null,
    nextSay: null,
    greetT: 0.7,
    greeted: false,
    hasStage: false,
    animName: "idle",
    // 当前播放的精灵图动作槽
    animT: 0,
    // 按动作倍率推进的动画时间（秒）
    action: null
    // 正在播的一次性动作（点按回应/摸头/小动作），播完清空
  };
  const ACTION_POOL = { hiss: "clicks", happy: "pats", special: "specials" };
  const stage = { left: 0, top: 0, right: 720, bottom: 1560, w: 720, h: 1560 };
  const sheets = {};
  const sheetLoads = new Map();
  let displayedId = DEFAULT_APPEARANCE;
  let followFeedSelection = false;
  let pendingAppearance = null;
  let failedAppearance = null;
  let showRequest = null;
  let retainedShow = null;
  let drawnFrame = -1;
  let backdrop = null;
  let shadowGrad = null;
  let lastSound = 0;
  let ac = null;
  let lastIdleSlot = null;
  let actionWarmup = null;
  let voiceClipsByAppearance = null;
  let voiceEnabled = false;
  let voiceAudio = null;
  let voiceRequest = 0;
  function pet() {
    return petDef(displayedId);
  }
  function animOf(slot) {
    const def = pet();
    return slot && def.anims[slot] || null;
  }
  function sheetOf(slot) {
    const bucket = sheets[pet().id];
    return slot && bucket && bucket[slot] || null;
  }
  function loadSlot(charId, slot) {
    const def = petDef(charId);
    const anim = def.anims[slot];
    if (!anim) return Promise.resolve(false);
    const bucket = sheets[charId] || (sheets[charId] = {});
    if (bucket[slot]) return Promise.resolve(true);
    const key = charId + "/" + slot;
    if (!sheetLoads.has(key)) {
      // The package probe reads local asset paths directly.
      const ready = !anim.src && def.assetPack
        ? Promise.resolve().then(() => __douyinInteractBridgeLoadPackage?.(def.assetPack))
        : Promise.resolve();
      const loading = ready.then(() => new Promise((resolve) => {
        const image = new __douyinInteractBridgeWin.Image();
        let finished = false;
        const finish = (loaded) => {
          if (finished) return;
          finished = true;
          __douyinInteractBridgeWin.clearTimeout(timeout);
          if (loaded) bucket[slot] = image;
          else __douyinInteractBridgeWin.console.warn("[pet] 动作帧读取失败", key);
          resolve(loaded);
        };
        const timeout = __douyinInteractBridgeWin.setTimeout(() => finish(false), 10000);
        image.onload = () => finish(true);
        image.onerror = () => finish(false);
        image.src = anim.src || def.assetPack + "/assets/animations/" + (anim.file || slot + ".png");
      })).catch(error => {
        __douyinInteractBridgeWin.console.warn("[pet] 分包读取失败", def.assetPack, error);
        return false;
      }).finally(() => {
        sheetLoads.delete(key);
        if (onAsset) onAsset();
      });
      sheetLoads.set(key, loading);
    }
    return sheetLoads.get(key);
  }
  function loadCharacter(charId) {
    const pools = petDef(charId).pools;
    const immediate = new Set([...pools.idle, ...pools.walk, ...pools.drag, ...pools.clicks, ...pools.pats]);
    for (const slot of immediate) {
      loadSlot(charId, slot);
    }
    if (actionWarmup?.id === charId) return;
    const slots = [...new Set([...pools.smalls, ...pools.turns, ...pools.eats, ...pools.sleeps])]
      .filter(slot => !immediate.has(slot) && !sheets[charId]?.[slot]);
    actionWarmup = slots.length ? { id: charId, slots, delay: ACTION_WARMUP_DELAY } : null;
  }
  function warmIdleActions(dt) {
    const warmup = actionWarmup;
    if (!warmup || warmup.id !== displayedId) return;
    warmup.delay -= dt;
    if (warmup.delay > 0) return;
    loadSlot(warmup.id, warmup.slots.shift());
    if (!warmup.slots.length) actionWarmup = null;
    else warmup.delay = ACTION_WARMUP_INTERVAL;
  }
  async function showAppearance(id, save = false) {
    const choice = petDef(id);
    if (pendingAppearance?.id === choice.id && (!save || pendingAppearance.save)) return;
    if (choice.id !== displayedId) stopVoice();
    if (choice.id === displayedId && sheetOf(choice.pools.idle[0])) {
      pendingAppearance = null;
      failedAppearance = null;
      if (save) store.setAppearance(choice.id);
      if (P.mode === "detail") loadCharacter(choice.id);
      if (onAsset) onAsset();
      return;
    }
    const request = { id: choice.id, save, startedAt: __douyinInteractBridgeWin.performance.now() };
    pendingAppearance = request;
    failedAppearance = null;
    if (onAsset) onAsset();
    const loaded = await loadSlot(choice.id, choice.pools.idle[0]);
    if (pendingAppearance !== request) return;
    pendingAppearance = null;
    if (loaded) {
      if (retainedShow && displayedId !== choice.id) releaseShow();
      if (petGroup(displayedId) !== petGroup(choice.id)) {
        P.greeted = false;
        P.greetT = 0.7;
      }
      displayedId = choice.id;
      if (save) store.setAppearance(choice.id);
      P.dragging = false;
      P.walkTo = null;
      P.vy = 0;
      P.bubble = null;
      P.nextSay = null;
      P.lastTapAt = -1;
      P.taps = 0;
      P.tapResetT = 0;
      P.marks.length = 0;
      P.animName = "";
      lastIdleSlot = null;
      resetIdleAction();
      applyScale();
      setState("idle");
      if (P.mode === "detail") loadCharacter(choice.id);
    } else {
      failedAppearance = request;
    }
    if (onAsset) onAsset();
  }
  function syncFeedAppearance() {
    followFeedSelection = true;
    if (P.mode === "feed" && store.state.character !== (pendingAppearance?.id ?? displayedId)) {
      void showAppearance(store.state.character);
    }
  }
  function charAspect() {
    const idle = animOf(pet().pools.idle[0]);
    if (idle && idle.h) return idle.w / idle.h;
    return ASPECT;
  }
  function size() {
    const aspect = charAspect();
    const baseH = Math.min((stage.preferredHeight || stage.h) * (pet().heightRatio || 0.62), stage.w * 0.9 / aspect, 780);
    const h = Math.min(baseH * store.state.scale / 100, stage.w * 0.94 / aspect, stage.h * 0.86);
    return { h, w: h * aspect };
  }
  function groundY() {
    return stage.bottom - 14 - size().h / 2;
  }
  function clampX(x) {
    const s = size();
    const half = s.w / 2;
    return clamp(x, stage.left + half, Math.max(stage.left + half, stage.right - half));
  }
  function applyScale() {
    const s = size();
    const centerX = stage.left + stage.w / 2;
    P.x = clampX(P.mode === "feed" ? centerX : P.x || centerX);
    P.y = clamp(P.y || groundY(), stage.top + s.h * 0.5, groundY());
    if (!P.dragging) P.y = groundY();
  }
  function setStage(rect, mode) {
    if (!rect) return;
    stage.left = rect.left;
    stage.top = rect.top;
    stage.right = rect.right;
    stage.bottom = rect.bottom;
    stage.w = Math.max(1, stage.right - stage.left);
    stage.h = Math.max(1, stage.bottom - stage.top);
    stage.preferredHeight = rect.preferredHeight;
    const previousMode = P.mode;
    P.mode = mode || P.mode;
    P.hasStage = true;
    P.dragging = false;
    applyScale();
    if (P.mode !== previousMode) {
      resetIdleAction();
      actionWarmup = null;
      if (P.mode === "feed") {
        releaseShow();
        P.walkTo = null;
        P.vy = 0;
        setState("idle");
      }
      pendingAppearance = null;
      failedAppearance = null;
      const enteringDetailFromFeed = P.mode === "detail" && previousMode === "feed";
      const appearance = enteringDetailFromFeed ? displayedId : DEFAULT_APPEARANCE;
      void showAppearance(P.mode === "feed" && followFeedSelection ? store.state.character : appearance);
    }
  }
  function specials() {
    const pools = pet().pools;
    return [].concat(pools.smalls, pools.turns, pools.eats);
  }
  function animForState(state) {
    const pools = pet().pools;
    if (state === "walk") return pools.walk[0] || pools.idle[0];
    if (state === "drag") return pools.drag[0] || pools.idle[0];
    if (state === "sleep") return pools.sleeps[0] || pools.idle[0];
    return pools.idle[0];
  }
  function playAnim(slot) {
    // 一次性动作再次触发时从头播放，循环动作保留进度。
    if (!slot || (slot === P.animName && !P.action)) return;
    P.animName = slot;
    P.animT = 0;
  }
  function setState(next, selectedSlot) {
    if (next !== "hiss") P.stable = next;
    P.state = next;
    P.stateT = 0;
    const poolKey = ACTION_POOL[next];
    let slot;
    if (selectedSlot) slot = selectedSlot;
    else if (poolKey === "specials") slot = pick(specials());
    else if (poolKey) slot = pick(pet().pools[poolKey]);
    P.action = poolKey && slot ? slot : null;
    playAnim(slot || animForState(next));
  }
  function resetIdleAction() {
    P.idleActionT = 0;
  }
  function quiet(ambient = false) {
    P.quietT = 0;
    if (!ambient) resetIdleAction();
  }
  function say(text, ttl, ambient = false) {
    if (ambient && P.bubble && !P.bubble.ambient) return;
    const voice = canPlayVoice() ? voiceClipsByAppearance[displayedId][text] : null;
    if (voice) {
      ttl = Math.max(ttl, voice[1]);
      void playVoice(voice[0]);
    }
    P.nextSay = null;
    P.bubble = { text, t: 0, ttl, gone: 0, lines: null, fontKey: "", ambient };
    quiet(ambient);
  }
  function canPlayVoice() {
    return voiceEnabled && P.mode === "detail" && voiceClipsByAppearance?.[displayedId] &&
      !store.state.muted && !pendingAppearance && typeof __douyinInteractBridgeWin.Audio === "function";
  }
  function stopVoice() {
    voiceRequest += 1;
    voiceAudio?.pause();
  }
  async function playVoice(file) {
    stopVoice();
    const request = voiceRequest;
    try {
      const pack = pet().assetPack;
      await __douyinInteractBridgeLoadPackage?.(pack);
      if (request !== voiceRequest || !canPlayVoice()) return;
      voiceAudio ??= new __douyinInteractBridgeWin.Audio();
      voiceAudio.src = pack + "/assets/voice/" + file;
      await voiceAudio.play();
    } catch (error) {
      if (request === voiceRequest) __douyinInteractBridgeWin.console.warn("[pet] 台词音频播放失败", file, error);
    }
  }
  function sayAction(slot, ttl, ambient = false) {
    const lines = pet().lines.actions[slot];
    if (lines) say(pick(lines), ttl, ambient);
  }
  function spawnMarks() {
    for (let i = 0; i < 2; i++) {
      P.marks.push({
        // 原版：左右各一颗，距中心 22%~28%，离头顶 12%~18%
        x: (i === 0 ? -1 : 1) * rand(0.22, 0.28),
        y: rand(0.12, 0.18),
        size: rand(33, 44),
        delay: i * 0.05,
        t: 0
      });
    }
    if (P.marks.length > 8) P.marks.splice(0, P.marks.length - 8);
  }
  function audioCtx() {
    if (ac) return ac;
    const AC = __douyinInteractBridgeWin.window.AudioContext || __douyinInteractBridgeWin.window.webkitAudioContext;
    if (!AC) return null;
    try {
      ac = new AC();
    } catch (error) {
      return null;
    }
    return ac;
  }
  let hissBuffer = null;
  let hissBufferRate = 0;
  function rbjBandpass(cutoff, q, sr) {
    const w0 = 2 * Math.PI * cutoff / sr;
    const alpha = Math.sin(w0) / (2 * q);
    const cos = Math.cos(w0);
    const a0 = 1 + alpha;
    return {
      b0: alpha / a0,
      b1: 0,
      b2: -alpha / a0,
      a1: -2 * cos / a0,
      a2: (1 - alpha) / a0
    };
  }
  function rbjHighpass(cutoff, q, sr) {
    const w0 = 2 * Math.PI * cutoff / sr;
    const alpha = Math.sin(w0) / (2 * q);
    const cos = Math.cos(w0);
    const a0 = 1 + alpha;
    return {
      b0: (1 + cos) / 2 / a0,
      b1: -(1 + cos) / a0,
      b2: (1 + cos) / 2 / a0,
      a1: -2 * cos / a0,
      a2: (1 - alpha) / a0
    };
  }
  function buildHiss(audio) {
    const sr = audio.sampleRate;
    if (hissBuffer && hissBufferRate === sr) return hissBuffer;
    const dur = 0.52;
    const count = Math.floor(sr * dur);
    const buf = audio.createBuffer(1, count, sr);
    const data = buf.getChannelData(0);
    let low = 0;
    for (let i = 0; i < count; i++) {
      const white = Math.random() * 2 - 1;
      low = low * 0.75 + white * 0.25;
      data[i] = white * 0.55 + low * 1.5;
    }
    const bpQ = 0.55;
    let bp = rbjBandpass(4200, bpQ, sr);
    let bx1 = 0;
    let bx2 = 0;
    let by1 = 0;
    let by2 = 0;
    const hp = rbjHighpass(850, Math.SQRT1_2, sr);
    let hx1 = 0;
    let hx2 = 0;
    let hy1 = 0;
    let hy2 = 0;
    const BLOCK = 64;
    for (let i = 0; i < count; i++) {
      if (i % BLOCK === 0) {
        const ratio = i / count;
        bp = rbjBandpass(4200 * Math.pow(2100 / 4200, ratio), bpQ, sr);
      }
      const x = data[i];
      const y = bp.b0 * x + bp.b1 * bx1 + bp.b2 * bx2 - bp.a1 * by1 - bp.a2 * by2;
      bx2 = bx1;
      bx1 = x;
      by2 = by1;
      by1 = y;
      const z = hp.b0 * y + hp.b1 * hx1 + hp.b2 * hx2 - hp.a1 * hy1 - hp.a2 * hy2;
      hx2 = hx1;
      hx1 = y;
      hy2 = hy1;
      hy1 = z;
      data[i] = z;
    }
    let peak = 0;
    for (let i = 0; i < count; i++) peak = Math.max(peak, Math.abs(data[i]));
    if (peak > 0) {
      const k = 0.9 / peak;
      for (let i = 0; i < count; i++) data[i] *= k;
    }
    hissBuffer = buf;
    hissBufferRate = sr;
    return buf;
  }
  function playHiss() {
    const audio = audioCtx();
    if (!audio) return;
    if (audio.state === "suspended") audio.resume().catch(function() {
    });
    const t = audio.currentTime + 0.01;
    const dur = 0.52;
    const src = audio.createBufferSource();
    src.buffer = buildHiss(audio);
    const gain = audio.createGain();
    gain.gain.setValueAtTime(1e-4, t);
    gain.gain.exponentialRampToValueAtTime(0.42, t + 0.02);
    gain.gain.setValueAtTime(0.42, t + 0.16);
    gain.gain.exponentialRampToValueAtTime(0.22, t + 0.3);
    gain.gain.exponentialRampToValueAtTime(1e-4, t + dur);
    src.connect(gain);
    gain.connect(audio.destination);
    src.start(t);
    src.stop(t + dur + 0.02);
  }
  function hiss(withSound, playEffect = true) {
    if (P.state === "hiss") {
      P.stateT = 0;
      playAnim(P.animName);
    } else {
      setState("hiss");
    }
    spawnMarks();
    const now = P.t;
    if (playEffect && withSound !== false && !store.state.muted && now - lastSound > 0.32) {
      lastSound = now;
      playHiss();
    }
    if (vibrate && withSound !== false) vibrate();
    quiet();
  }
  function jump() {
    if (P.dragging) return;
    setState("jump");
    quiet();
  }
  function walkTo(x, ambient = false) {
    if (P.dragging || pet().pools.walk.length === 0) return;
    const target = clampX(x);
    if (Math.abs(target - P.x) < 12) return;
    P.walkTo = target;
    setState("walk");
    quiet();
    sayAction("walk", 1.8, ambient);
  }
  function stopWalk() {
    P.walkTo = null;
    if (P.state === "walk") setState("idle");
  }
  function shiver() {
    if (P.dragging) return;
    setState("special");
  }
  function center() {
    P.walkTo = null;
    P.x = stage.left + stage.w / 2;
    P.y = groundY();
    P.vy = 0;
    setState("idle");
    quiet();
  }
  function releaseShow() {
    if (!retainedShow) return;
    delete sheets[retainedShow.id][retainedShow.slot];
    retainedShow = null;
  }
  async function performShow(slot, stillWanted, beforePlay) {
    const id = displayedId;
    const def = pet();
    if (P.mode !== "detail" || !def.shows?.some(([key]) => key === slot)) return false;
    const request = {id, slot};
    showRequest = request;
    const loaded = await loadSlot(id, slot);
    if (showRequest !== request) {
      if (def.anims[slot].transient && showRequest?.slot !== slot) delete sheets[id][slot];
      return false;
    }
    showRequest = null;
    if (!loaded) return false;
    if (!stillWanted() || P.mode !== "detail" || id !== displayedId) {
      if (def.anims[slot].transient) delete sheets[id][slot];
      return false;
    }
    beforePlay();
    center();
    if (retainedShow && (retainedShow.id !== id || retainedShow.slot !== slot)) releaseShow();
    retainedShow = def.anims[slot].transient ? request : null;
    setState("special", slot);
    sayAction(slot, 2.4);
    return true;
  }
  function tap() {
    if (P.dragging) return;
    const now = P.t;
    const dialogue = pet().lines;
    if (P.lastTapAt >= 0 && now - P.lastTapAt < DOUBLE_TAP) {
      P.lastTapAt = -1;
      jump();
      say(pick(dialogue.jump), 1.4);
      return;
    }
    P.lastTapAt = now;
    P.taps += 1;
    P.tapResetT = TAP_RESET;
    hiss(!!dialogue.classicReactions, !canPlayVoice());
    const lines = P.taps >= 6 ? dialogue.angry : P.taps >= 3 ? dialogue.tap2 : null;
    if (lines) say(pick(lines), 1.8);
    else sayAction(P.animName, 1.8);
  }
  function headpat() {
    if (P.dragging) return;
    setState("happy");
    sayAction(P.animName, 1.25);
    const delay = canPlayVoice() ? Math.max(1.25, P.bubble?.ttl ?? 0) : 1.25;
    P.nextSay = { t: delay, text: pick(pet().lines.pat), ttl: 1.6 };
    quiet();
  }
  function beginDrag() {
    P.dragging = true;
    P.walkTo = null;
    hiss(false);
    setState("drag");
    sayAction("drag", 1.8);
  }
  function moveDrag(point) {
    if (!P.dragging) return;
    const s = size();
    P.x = clamp(point.x, stage.left + s.w / 2, Math.max(stage.left + s.w / 2, stage.right - s.w / 2));
    P.y = clamp(point.y, stage.top + s.h * 0.5, stage.bottom - s.h * 0.06);
    P.vy = 0;
  }
  function endDrag() {
    if (!P.dragging) return;
    P.dragging = false;
    P.vy = Math.max(P.vy, 40);
    setState("fall");
  }
  function hit(point) {
    if (!P.hasStage) return false;
    const rect = characterRect();
    return point.x >= rect.left && point.x <= rect.left + rect.w && point.y >= rect.top && point.y <= rect.top + rect.h;
  }
  function landing() {
    if (P.vy > 380) {
      P.vy *= -0.3;
      return;
    }
    const wasAir = P.state === "jump" || P.state === "fall";
    P.vy = 0;
    P.y = groundY();
    if (wasAir) setState("land");
  }
  function idleTick() {
    if (P.quietT < 4 || P.dragging || P.state !== "idle") return;
    const dialogue = pet().lines;
    if (P.mode === "feed" || !dialogue.classicReactions || Math.random() < 0.26) say(pick(dialogue.idle), 3, true);
  }
  function playIdleAction() {
    const { pools, lines } = pet();
    const r = Math.random();
    if (pools.sleeps.length && P.quietT > 50 && r < 0.5) {
      setState("sleep");
      sayAction("sleep", 2.4, true);
      return;
    }
    if (r < 0.25 && sheetOf(pools.walk[0])) {
      walkTo(rand(stage.left + stage.w * 0.18, stage.left + stage.w * 0.82), true);
      if (P.state === "walk") return;
    }
    if (r >= 0.25 && r < 0.35 && lines.classicReactions) {
      jump();
      say(pick(lines.jump), 1.4, true);
      return;
    }
    const slots = [...pools.smalls, ...pools.turns].filter(slot => sheetOf(slot) && !animOf(slot).loop);
    const slot = pick(slots.filter(slot => slot !== lastIdleSlot)) || slots[0];
    if (slot) {
      lastIdleSlot = slot;
      setState("special", slot);
      if (r < 0.6) sayAction(slot, 2, true);
    }
  }
  function greet() {
    say(pick(pet().lines.greet), 3, true);
  }
  function update(dt, allowIdleActions = true) {
    const motionDt = dt * MOTION_SPEED;
    P.t += dt;
    P.stateT += motionDt;
    P.quietT += dt;
    const anim = animOf(P.animName);
    const animReady = !!(anim && sheetOf(P.animName));
    if (anim) P.animT += dt * (anim.speed || MOTION_SPEED) * ANIMATION_PLAYBACK_RATE;
    if (animReady && P.action) {
      if (!anim.loop && P.animT >= (anim.duration ?? anim.frames / anim.fps) && P.state !== "idle") {
        if (retainedShow?.slot === P.action) releaseShow();
        setState("idle");
      }
    } else if (P.state === "hiss" && P.stateT >= HISS_TIME) {
      setState(P.stable === "hiss" || P.stable === "sleep" ? "idle" : P.stable);
    } else if (P.state === "happy" && P.stateT >= HAPPY_TIME) {
      setState("idle");
    } else if (P.state === "special" && P.stateT >= HAPPY_TIME) {
      setState("idle");
    }
    if (P.state === "land" && P.stateT >= LAND_TIME) setState("idle");
    // 睡眠持续时间保持 26 个真实秒。
    if (P.state === "sleep" && P.stateT > 26 * MOTION_SPEED) setState("idle");
    const gy = groundY();
    if (!P.dragging) {
      if (P.state === "fall") {
        P.vy += GRAV * motionDt;
        P.y = Math.min(gy, P.y + P.vy * motionDt);
        if (P.y >= gy) {
          P.y = gy;
          P.vy = 0;
          setState("land");
          say(pick(pet().lines.drop), 1.8);
        }
      } else if (P.state === "jump") {
        const t = Math.min(1, P.stateT / JUMP_TIME);
        P.y = gy - size().h * JUMP_LIFT * Math.sin(Math.PI * t);
        if (t >= 1) setState("land");
      } else {
        P.y = gy;
      }
      if (P.walkTo != null) {
        const dx = P.walkTo - P.x;
        if (Math.abs(dx) <= 2) {
          P.x = P.walkTo;
          stopWalk();
        } else {
          P.x += Math.sign(dx) * Math.min(Math.abs(dx), WALK_BASE * (size().h / 700) * motionDt);
        }
      }
    }
    if (P.bubble) {
      P.bubble.t += dt;
      if (P.bubble.t >= P.bubble.ttl) {
        P.bubble.gone += dt;
        if (P.bubble.gone >= BUBBLE_OUT) P.bubble = null;
      }
    }
    if (P.nextSay) {
      P.nextSay.t -= dt;
      if (P.nextSay.t <= 0) {
        say(P.nextSay.text, P.nextSay.ttl);
      }
    }
    for (let i = P.marks.length - 1; i >= 0; i--) {
      P.marks[i].t += dt;
      if (P.marks[i].t >= 0.7 + P.marks[i].delay) P.marks.splice(i, 1);
    }
    if (P.tapResetT > 0) {
      P.tapResetT -= dt;
      if (P.tapResetT <= 0) P.taps = 0;
    }
    if (!P.greeted) {
      P.greetT -= dt;
      if (P.greetT <= 0) {
        P.greeted = true;
        greet();
      }
    }
    P.idleT -= dt;
    if (P.idleT <= 0) {
      P.idleT = rand(4.5, 8);
      idleTick();
    }
    if (P.mode !== "detail" || !allowIdleActions || P.state !== "idle" || P.dragging ||
        P.walkTo !== null || pendingAppearance || failedAppearance || showRequest) {
      resetIdleAction();
    } else {
      warmIdleActions(dt);
      P.idleActionT += dt;
      if (P.idleActionT >= IDLE_ACTION_DELAY) {
        resetIdleAction();
        playIdleAction();
      }
    }
    return true;
  }
  function backdropLayers(cw, ch) {
    if (backdrop && backdrop.cw === cw && backdrop.ch === ch) return backdrop;
    const glow = ctxSafe.createRadialGradient(cw * 0.5, ch * 0.09, 0, cw * 0.5, ch * 0.09, Math.max(cw, ch) * 0.62);
    glow.addColorStop(0, "rgba(255,255,255,0.95)");
    glow.addColorStop(0.62, "rgba(255,255,255,0)");
    const deep = ctxSafe.createRadialGradient(cw * 0.45, ch * 0.92, 0, cw * 0.45, ch * 0.92, Math.max(cw, ch) * 0.36);
    deep.addColorStop(0, "rgba(150,190,228,0.42)");
    deep.addColorStop(0.62, "rgba(150,190,228,0)");
    const floor = ctxSafe.createLinearGradient(0, ch * 0.74, 0, ch);
    floor.addColorStop(0, "rgba(188,214,240,0)");
    floor.addColorStop(0.4, "rgba(188,214,240,0.8)");
    floor.addColorStop(1, "#B6D2EC");
    const vignette = ctxSafe.createRadialGradient(cw * 0.5, ch, 0, cw * 0.5, ch, Math.max(cw, ch) * 0.78);
    vignette.addColorStop(0.4, "rgba(160,195,228,0)");
    vignette.addColorStop(1, "rgba(150,185,220,0.18)");
    const bands = [];
    const stops = [
      [0, [248, 252, 255]],
      [0.46, [233, 243, 252]],
      [1, [214, 232, 248]]
    ];
    const COUNT = 28;
    for (let i = 0; i < COUNT; i++) {
      const p = i / (COUNT - 1);
      let a = stops[0];
      let b = stops[stops.length - 1];
      for (let j = 1; j < stops.length; j++) {
        if (p <= stops[j][0]) {
          a = stops[j - 1];
          b = stops[j];
          break;
        }
      }
      const k = b[0] === a[0] ? 0 : (p - a[0]) / (b[0] - a[0]);
      const c = a[1].map(function(v, j) {
        return Math.round(v + (b[1][j] - v) * k);
      });
      bands.push("rgb(" + c[0] + "," + c[1] + "," + c[2] + ")");
    }
    const bubbles = [
      { x: 0.12, size: 16, duration: 13, delay: -2 },
      { x: 0.26, size: 9, duration: 16, delay: -7 },
      { x: 0.44, size: 7, duration: 11, delay: -4 },
      { x: 0.63, size: 13, duration: 15, delay: -9 },
      { x: 0.78, size: 7, duration: 12, delay: -1 },
      { x: 0.9, size: 11, duration: 17, delay: -6 }
    ];
    backdrop = { cw, ch, glow, deep, floor, vignette, bands, bubbles };
    return backdrop;
  }
  let ctxSafe = null;
  function drawBackdrop(ctx, canvas) {
    ctxSafe = ctx;
    const cw = canvas.width;
    const ch = canvas.height;
    const cache = backdropLayers(cw, ch);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const bandH = ch / cache.bands.length;
    for (let i = 0; i < cache.bands.length; i++) {
      ctx.fillStyle = cache.bands[i];
      ctx.fillRect(0, Math.floor(i * bandH), cw, Math.ceil(bandH) + 1);
    }
    ctx.fillStyle = cache.glow;
    ctx.fillRect(0, 0, cw, ch * 0.8);
    ctx.fillStyle = cache.deep;
    ctx.fillRect(0, ch * 0.62, cw, ch * 0.38);
    for (let i = 0; i < cache.bubbles.length; i++) {
      const b = cache.bubbles[i];
      const phase = ((P.t + -b.delay) / b.duration % 1 + 1) % 1;
      let alpha = 0;
      if (phase < 0.12) alpha = 0.85 * (phase / 0.12);
      else if (phase < 0.6) alpha = 0.85 - 0.15 * ((phase - 0.12) / 0.48);
      else alpha = 0.7 * (1 - (phase - 0.6) / 0.4);
      if (alpha <= 0.01) continue;
      const scale = 0.9 + 0.25 * phase;
      const x = b.x * cw + 18 * (cw / 720) * phase;
      const y = ch + 30 * (ch / 1560) - phase * ch * 1.08;
      const r = b.size / 2 * scale * (cw / 720);
      ctx.globalAlpha = alpha;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.55)";
      ctx.fill();
      ctx.lineWidth = Math.max(1, r * 0.16);
      ctx.strokeStyle = "rgba(255,255,255,0.85)";
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(x - r * 0.3, y - r * 0.34, r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle = "rgba(255,255,255,0.9)";
      ctx.fill();
      ctx.globalAlpha = 1;
    }
    ctx.fillStyle = cache.floor;
    ctx.fillRect(0, ch * 0.74, cw, ch * 0.26);
    ctx.fillStyle = cache.vignette;
    ctx.fillRect(0, 0, cw, ch);
  }
  function drawShadow(ctx) {
    const s = size();
    const gy = groundY();
    const lift = Math.max(0, gy - P.y);
    const k = Math.min(1, lift / (s.h * 0.75));
    const w = s.w * 0.54;
    const h = s.h * 0.052;
    const opacity = 1 - 0.6 * k;
    if (opacity <= 0.02) return;
    if (!shadowGrad) {
      shadowGrad = ctx.createRadialGradient(0, 0, 0, 0, 0, 1);
      shadowGrad.addColorStop(0, "rgba(56,88,126,0.34)");
      shadowGrad.addColorStop(0.55, "rgba(56,88,126,0.14)");
      shadowGrad.addColorStop(0.74, "rgba(56,88,126,0)");
    }
    ctx.save();
    ctx.globalAlpha = opacity;
    ctx.translate(P.x, gy + s.h / 2);
    ctx.scale(w / 2 * (1 - 0.18 * k), h / 2 * (1 - 0.18 * k));
    ctx.fillStyle = shadowGrad;
    ctx.beginPath();
    ctx.arc(0, 0, 1, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function identityMotion() {
    return { scX: 1, scY: 1, dy: 0, rot: 0, tiltRot: 0, dx: 0, tiltDx: 0 };
  }
  function motion() {
    const st = P.state;
    const t = P.t * MOTION_SPEED;
    const p = P.stateT;
    const out = { scX: 1, scY: 1, dy: 0, rot: 0, tiltRot: 0, dx: 0, tiltDx: 0 };
    if (st === "idle") {
      const breathe = 0.5 - 0.5 * Math.cos(t / 4.4 * Math.PI * 2);
      out.scX = 1 + 0.012 * breathe;
      out.scY = 1 + 0.022 * breathe;
      out.tiltRot = -0.5 + 1.1 * (0.5 - 0.5 * Math.cos(t / 7.5 * Math.PI * 2));
    } else if (st === "walk") {
      const phase = t / 0.52 % 1;
      out.dy = -0.035 * Math.abs(Math.sin(phase * Math.PI * 2));
      out.rot = -1.2 * Math.cos(phase * Math.PI * 2);
    } else if (st === "jump") {
      out.scX = 0.97;
      out.scY = 1.05;
    } else if (st === "land") {
      const v = keyframe(Math.min(1, p / LAND_TIME), [
        [0, [1.1, 0.9]],
        [0.6, [0.97, 1.04]],
        [1, [1, 1]]
      ]);
      out.scX = v[0];
      out.scY = v[1];
    } else if (st === "drag") {
      out.tiltRot = -4 + 8 * (0.5 - 0.5 * Math.cos(t / 1.1 * Math.PI * 2));
    } else if (st === "hiss") {
      const v = keyframe(Math.min(1, p / 0.38), [
        [0, [0, 0]],
        [0.15, [-5.5, -1.6]],
        [0.32, [5.5, 1.4]],
        [0.5, [-3.7, -1]],
        [0.68, [3.7, 0.8]],
        [1, [0, 0]]
      ]);
      out.tiltDx = v[0];
      out.tiltRot = v[1];
    } else if (st === "happy") {
      const v = keyframe(Math.min(1, p / HAPPY_TIME), [
        [0, [0, 1, 1]],
        [0.28, [-0.14, 0.98, 1.05]],
        [0.62, [0, 1.05, 0.94]],
        [1, [0, 1, 1]]
      ]);
      out.dy = v[0];
      out.scX = v[1];
      out.scY = v[2];
    } else if (st === "shiver") {
      const v = keyframe(Math.min(1, p / SHIVER_TIME), [
        [0, [0, 0]],
        [0.12, [-5.5, -1]],
        [0.28, [5.5, 1]],
        [0.44, [-4.6, -0.8]],
        [0.6, [4.6, 0.8]],
        [0.76, [-2.8, -0.4]],
        [1, [0, 0]]
      ]);
      out.tiltDx = v[0];
      out.tiltRot = v[1];
    }
    return out;
  }
  function drawFallback(ctx, left, top, w, h) {
    ctx.save();
    ctx.fillStyle = "rgba(120,160,210,0.55)";
    ctx.beginPath();
    ctx.ellipse(left + w / 2, top + h * 0.58, w * 0.33, h * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.beginPath();
    ctx.moveTo(left + w / 2 - w * 0.32, top + h * 0.62);
    ctx.lineTo(left + w / 2 - w * 0.46, top + h * 0.5);
    ctx.lineTo(left + w / 2 - w * 0.34, top + h * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = "rgba(46,71,99,0.75)";
    ctx.beginPath();
    ctx.arc(left + w / 2 - w * 0.08, top + h * 0.54, w * 0.022, 0, Math.PI * 2);
    ctx.arc(left + w / 2 + w * 0.08, top + h * 0.54, w * 0.022, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  function characterRect(anim) {
    const s = size();
    const anchor = anim?.anchor || pet().anchor;
    if (anim?.anchor) s.w = s.h * anim.w / anim.h;
    return { ...s, left: P.x - s.w * anchor.x, top: P.y + s.h / 2 - s.h * anchor.y };
  }
  function drawCharacter(ctx) {
    const idleSlot = pet().pools.idle[0];
    const slot = sheetOf(P.animName) ? P.animName : idleSlot;
    const anim = animOf(slot);
    const s = characterRect(anim);
    const sheet = sheetOf(slot);
    const m = sheet && anim.frames > 1 && P.state !== "land" && P.state !== "drag" ? identityMotion() : motion();
    const ox = P.x;
    const oy = P.y + s.h / 2;
    ctx.save();
    ctx.translate(ox, oy);
    ctx.rotate(m.rot * Math.PI / 180);
    ctx.translate(0, m.dy * s.h);
    const direction = anim?.faceWalk && P.walkTo != null && P.walkTo < P.x ? -1 : 1;
    ctx.scale(m.scX * direction, m.scY);
    ctx.rotate(m.tiltRot * Math.PI / 180);
    ctx.translate(m.tiltDx, 0);
    ctx.translate(-ox, -oy);
    if (sheet) {
      const raw = Math.floor(P.animT * anim.fps);
      let idx = anim.loop ? raw % anim.frames : Math.min(anim.frames - 1, raw);
      if (anim.frameStarts) {
        const time = anim.loop ? P.animT % anim.duration : P.animT;
        const next = anim.frameStarts.findIndex(start => start > time);
        idx = next === -1 ? anim.frames - 1 : Math.max(0, next - 1);
      }
      const columns = anim.columns || anim.frames;
      const trim = anim.trim;
      const cell = anim.frameIndices?.[idx] ?? idx;
      if (trim) {
        const scaleX = s.w / anim.w;
        const scaleY = s.h / anim.h;
        ctx.drawImage(sheet, cell % columns * trim.w, Math.floor(cell / columns) * trim.h, trim.w, trim.h,
          s.left + trim.x * scaleX, s.top + trim.y * scaleY, trim.w * scaleX, trim.h * scaleY);
      } else {
        ctx.drawImage(sheet, cell % columns * anim.w, Math.floor(cell / columns) * anim.h, anim.w, anim.h, s.left, s.top, s.w, s.h);
      }
      drawnFrame = idx;
    } else {
      drawFallback(ctx, s.left, s.top, s.w, s.h);
      drawnFrame = -1;
    }
    ctx.restore();
  }
  function drawMarks(ctx, app) {
    if (P.marks.length === 0) return;
    const s = size();
    const top = P.y - s.h / 2;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (let i = 0; i < P.marks.length; i++) {
      const mk = P.marks[i];
      const p = clamp((mk.t - mk.delay) / 0.6, 0, 1);
      if (p <= 0) continue;
      let alpha = p < 0.3 ? p / 0.3 : 1 - (p - 0.3) / 0.7;
      alpha = clamp(alpha, 0, 1);
      const dy2 = p < 0.3 ? 15 - 19 * (p / 0.3) : -4 - 44 * ((p - 0.3) / 0.7);
      const scale = p < 0.3 ? 0.4 + 0.75 * (p / 0.3) : 1.15 - 0.2 * ((p - 0.3) / 0.7);
      const rot = p < 0.3 ? -12 + 18 * (p / 0.3) : 6 - 6 * ((p - 0.3) / 0.7);
      const x = P.x + mk.x * s.w;
      const y = top + mk.y * s.h + dy2;
      ctx.save();
      ctx.globalAlpha = alpha;
      ctx.translate(x, y);
      ctx.rotate(rot * Math.PI / 180);
      ctx.scale(scale, scale);
      ctx.font = "italic 800 " + mk.size + "px " + (app && app.font ? app.font : "sans-serif");
      ctx.lineWidth = 6;
      ctx.strokeStyle = "rgba(255,255,255,0.8)";
      ctx.strokeText("\uFF01", 0, 0);
      ctx.fillStyle = "#EE6B6B";
      ctx.fillText("\uFF01", 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }
  function wrapLines(ctx, text, maxWidth, fontKey) {
    const b = P.bubble;
    if (!b) return [];
    if (b.lines && b.fontKey === fontKey) return b.lines;
    const lines = [];
    let line = "";
    for (let i = 0; i < text.length; i++) {
      const next = line + text[i];
      if (line && ctx.measureText(next).width > maxWidth) {
        lines.push(line);
        line = text[i];
      } else {
        line = next;
      }
    }
    if (line) lines.push(line);
    b.lines = lines;
    b.fontKey = fontKey;
    return lines;
  }
  function drawBubble(ctx, app, showAmbient) {
    const b = P.bubble;
    if (!b || (b.ambient && !showAmbient) || !app.box) return;
    const s = size();
    const font = app.font;
    const fontSize = 30;
    const fontKey = fontSize + "px " + font;
    ctx.save();
    ctx.font = fontKey;
    const maxTextW = Math.min(app.W * 0.62, 420);
    const lines = wrapLines(ctx, b.text, maxTextW, fontKey);
    const padX = 20;
    const padY = 13;
    const lineH = fontSize * 1.35;
    let textW = 0;
    for (let i = 0; i < lines.length; i++) textW = Math.max(textW, ctx.measureText(lines[i]).width);
    const w = textW + padX * 2;
    const h = lines.length * lineH + padY * 2;
    let cx = P.x;
    const leftLimit = 8 + w / 2;
    const rightLimit = app.W - 8 - w / 2;
    cx = clamp(cx, leftLimit, Math.max(leftLimit, rightLimit));
    // 气泡上移角色高度的 8%，顶部保留安全区间距。
    const bottom = Math.max(P.y - s.h / 2 + s.h * 0.04, app.box.top + h + 8);
    const progress = clamp(b.t / BUBBLE_IN, 0, 1);
    const eased = easeOutBack(progress);
    const appearAlpha = b.t < BUBBLE_OUT ? clamp(b.t / BUBBLE_OUT, 0, 1) : b.gone > 0 ? clamp(1 - b.gone / BUBBLE_OUT, 0, 1) : 1;
    const scale = 0.94 + 0.06 * eased;
    const offsetY = 8 * (1 - eased);
    ctx.save();
    ctx.globalAlpha = appearAlpha;
    ctx.translate(cx, bottom + offsetY);
    ctx.scale(scale, scale);
    ctx.translate(-cx, -(bottom + offsetY));
    ctx.shadowColor = "rgba(60,100,150,0.16)";
    ctx.shadowBlur = 22;
    ctx.shadowOffsetY = 8;
    roundRect(ctx, cx - w / 2, bottom - h, w, h, 22);
    ctx.fillStyle = "#fff";
    ctx.fill();
    ctx.shadowColor = "transparent";
    ctx.shadowBlur = 0;
    ctx.shadowOffsetY = 0;
    ctx.save();
    ctx.translate(cx, bottom - 4);
    ctx.rotate(Math.PI / 4);
    ctx.fillStyle = "#fff";
    ctx.fillRect(-7, -7, 14, 14);
    ctx.restore();
    ctx.fillStyle = INK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = fontKey;
    for (let i = 0; i < lines.length; i++) {
      ctx.fillText(lines[i], cx, bottom - h + padY + lineH * (i + 0.5));
    }
    ctx.restore();
    ctx.restore();
  }
  function render(ctx, app, { background, frame, transparent = false, quiet = false, showAmbient = false } = {}) {
    if (frame || background || transparent) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = "#EAF2F7";
      ctx.fillRect(0, 0, app.canvas.width, app.canvas.height);
      if (!frame && background) {
        drawCover(ctx, background, {left: 0, top: 0, right: app.canvas.width, bottom: app.canvas.height});
      }
    } else {
      drawBackdrop(ctx, app.canvas);
    }
    if (!P.hasStage) return;
    app.applyDesignTransform(ctx);
    ctx.save();
    if (frame) {
      roundRect2(ctx, frame.left, frame.top, frame.right - frame.left, frame.bottom - frame.top, 24);
      ctx.clip();
      if (background) drawCover(ctx, background, frame);
      else if (!transparent) {
        ctx.fillStyle = "#D5E9F5";
        ctx.fillRect(frame.left, frame.top, frame.right - frame.left, frame.bottom - frame.top);
      }
    }
    if (!transparent) drawShadow(ctx);
    drawCharacter(ctx);
    if (!quiet) {
      drawMarks(ctx, app);
      drawBubble(ctx, app, showAmbient);
    }
    ctx.restore();
  }
  return {
    // 场景接口
    setStage,
    update,
    resetIdleAction,
    render,
    hit,
    setVoiceClips(clips) {
      stopVoice();
      voiceEnabled = false;
      voiceClipsByAppearance = clips;
    },
    enableVoice() {
      voiceEnabled = true;
    },
    stopVoice,
    selectAppearance(id) {
      if (P.mode === "detail") void showAppearance(id, true);
    },
    syncFeedAppearance,
    retryAppearance() {
      if (failedAppearance) void showAppearance(failedAppearance.id, failedAppearance.save);
    },
    get appearance() {
      return displayedId;
    },
    get appearanceLoading() {
      return pendingAppearance?.id ?? null;
    },
    get appearanceLoadingAt() {
      return pendingAppearance?.startedAt ?? Infinity;
    },
    get appearanceError() {
      return failedAppearance?.id ?? null;
    },
    get drawnFrame() {
      return drawnFrame;
    },
    // 动作
    tap,
    jump,
    walkTo,
    hiss,
    headpat,
    performShow,
    center,
    applyScale,
    beginDrag,
    moveDrag,
    endDrag,
    say,
    // 读状态
    get state() {
      return P.state;
    },
    get dragging() {
      return P.dragging;
    },
    get mode() {
      return P.mode;
    }
  };
}
function roundRect2(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}
function drawCapsule(ctx, app, text, cx, cy, alpha, maxWidth) {
  if (alpha <= 0.01) return;
  ctx.save();
  ctx.globalAlpha = alpha;
  let fontSize = 27;
  let padX = 30;
  ctx.font = fontSize + "px " + app.font;
  let w = ctx.measureText(text).width + padX * 2;
  if (maxWidth && w > maxWidth) {
    const k = maxWidth / w;
    fontSize = Math.max(18, Math.floor(fontSize * k));
    padX = Math.max(14, Math.round(padX * k));
    ctx.font = fontSize + "px " + app.font;
    w = ctx.measureText(text).width + padX * 2;
  }
  const h = 60;
  ctx.shadowColor = "rgba(60,100,150,0.13)";
  ctx.shadowBlur = 18;
  ctx.shadowOffsetY = 7;
  roundRect2(ctx, cx - w / 2, cy - h / 2, w, h, h / 2);
  ctx.fillStyle = "rgba(255,255,255,0.74)";
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.shadowBlur = 0;
  ctx.shadowOffsetY = 0;
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.stroke();
  ctx.fillStyle = COLORS.inkSoft;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText(text, cx, cy + 1);
  ctx.restore();
}
function drawCover(ctx, image, rect) {
  const w = rect.right - rect.left;
  const h = rect.bottom - rect.top;
  const scale = Math.max(w / image.width, h / image.height);
  const sw = w / scale;
  const sh = h / scale;
  ctx.drawImage(image, (image.width - sw) / 2, (image.height - sh) / 2, sw, sh,
    rect.left, rect.top, w, h);
}
function drawControl(ctx, rect, { primary = false, selected = false, pressed = false, radius = 24 } = {}) {
  ctx.save();
  roundRect2(ctx, rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top, radius);
  ctx.fillStyle = primary ? (pressed ? "#263F53" : "#2F5067") : selected || pressed ? "#E9F1F4" : "#F7FAF9";
  ctx.fill();
  if (!primary) {
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.strokeStyle = selected ? "#2F5067" : "#C8D5DC";
    ctx.stroke();
  }
  ctx.restore();
}
function drawLoadStatus(ctx, app, rect, label, loading) {
  const x = (rect.left + rect.right) / 2;
  const y = (rect.top + rect.bottom) / 2;
  const offset = loading ? 24 : 0;
  drawControl(ctx, rect, {radius: 32});
  ctx.save();
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "26px " + app.font;
  ctx.fillStyle = "#324C60";
  ctx.fillText(label, x + offset, y, rect.right - rect.left - 32 - offset * 2);
  if (loading) {
    const start = __douyinInteractBridgeWin.performance.now() / 140;
    ctx.beginPath();
    ctx.arc(x - 77, y, 10, start, start + Math.PI * 1.4);
    ctx.lineWidth = 3;
    ctx.lineCap = "round";
    ctx.strokeStyle = "#50788F";
    ctx.stroke();
  }
  ctx.restore();
}
function drawIcon(ctx, name, x, y, size, color = "#324C60") {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(size / 24, size / 24);
  ctx.strokeStyle = color;
  ctx.fillStyle = color;
  ctx.lineWidth = 1.65;
  ctx.lineCap = "round";
  ctx.lineJoin = "round";
  ctx.beginPath();
  function line(...points) {
    ctx.moveTo(points[0], points[1]);
    for (let i = 2; i < points.length; i += 2) ctx.lineTo(points[i], points[i + 1]);
  }
  switch (name) {
    case "right": line(-2, -5, 3, 0, -2, 5); break;
    case "left": line(2, -5, -3, 0, 2, 5); break;
    case "down": line(-4, -2, 0, 2, 4, -2); break;
    case "close": line(-6, -6, 6, 6); line(6, -6, -6, 6); break;
    case "check": line(-6, 0, -2, 4, 6, -4); break;
    case "play": line(-5, -8, 8, 0, -5, 8, -5, -8); break;
    case "pause": line(-3, -6, -3, 6); line(3, -6, 3, 6); break;
    case "more":
      for (const dx of [-6, 0, 6]) {
        ctx.moveTo(dx + 1, 0);
        ctx.arc(dx, 0, 1, 0, Math.PI * 2);
      }
      ctx.fill();
      break;
    case "hide":
    case "show":
      ctx.moveTo(-10, 0);
      ctx.quadraticCurveTo(0, -12, 10, 0);
      ctx.quadraticCurveTo(0, 12, -10, 0);
      ctx.moveTo(2.8, 0);
      ctx.arc(0, 0, 2.8, 0, Math.PI * 2);
      if (name === "hide") line(-9, -8, 9, 8);
      break;
    case "background":
      roundRect2(ctx, -9, -7, 18, 14, 2);
      line(-8, 4, -3, -1, 0, 2, 4, -2, 8, 2);
      ctx.moveTo(5, -4);
      ctx.arc(4.5, -4, 0.5, 0, Math.PI * 2);
      break;
    case "speech":
      ctx.moveTo(-4, 6);
      ctx.bezierCurveTo(-13, 2, -10, -8, 0, -8);
      ctx.bezierCurveTo(13, -8, 13, 8, 1, 8);
      line(1, 8, -7, 10, -4, 6);
      for (const dx of [-4, 0, 4]) {
        ctx.moveTo(dx + 0.7, 0);
        ctx.arc(dx, 0, 0.7, 0, Math.PI * 2);
      }
      break;
    case "pat":
      ctx.moveTo(-9, 5);
      ctx.quadraticCurveTo(-5, 0, 3, -5);
      ctx.quadraticCurveTo(6, -6, 5, -3);
      ctx.lineTo(-1, 2);
      ctx.quadraticCurveTo(8, -5, 9, -2);
      ctx.quadraticCurveTo(9, 2, 3, 5);
      ctx.quadraticCurveTo(-2, 10, -8, 8);
      line(-3, -5, -5, -8);
      line(1, -7, 1, -10);
      break;
  }
  ctx.stroke();
  ctx.restore();
}
function drawPanelCell(ctx, app, rect, label, value, active) {
  const w = rect.right - rect.left;
  const h = rect.bottom - rect.top;
  const cx = rect.left + w / 2;
  ctx.save();
  roundRect2(ctx, rect.left, rect.top, w, h, 18);
  if (active) {
    ctx.fillStyle = COLORS.accent;
    ctx.fill();
  } else {
    ctx.fillStyle = "rgba(255,255,255,0.92)";
    ctx.fill();
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = "rgba(214,228,242,0.9)";
    ctx.stroke();
  }
  const hasValue = value != null && value !== "";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillStyle = active ? "#fff" : COLORS.ink;
  ctx.font = (hasValue ? "28px " : "31px ") + app.font;
  const maxWidth = w - 16;
  if (!hasValue && ctx.measureText(label).width > maxWidth) {
    const chars = Array.from(label);
    const split = Math.ceil(chars.length / 2);
    ctx.font = "27px " + app.font;
    ctx.fillText(chars.slice(0, split).join(""), cx, rect.top + h * 0.33, maxWidth);
    ctx.fillText(chars.slice(split).join(""), cx, rect.top + h * 0.67, maxWidth);
  } else {
    ctx.fillText(label, cx, hasValue ? rect.top + h * 0.36 : rect.top + h / 2, maxWidth);
  }
  if (hasValue) {
    ctx.fillStyle = active ? "rgba(255,255,255,0.88)" : COLORS.inkSoft;
    ctx.font = "24px " + app.font;
    ctx.fillText(value, cx, rect.top + h * 0.71);
  }
  ctx.restore();
}
function inside(rect, point) {
  return point.x >= rect.left && point.x <= rect.right && point.y >= rect.top && point.y <= rect.bottom;
}

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadSubpackage);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
