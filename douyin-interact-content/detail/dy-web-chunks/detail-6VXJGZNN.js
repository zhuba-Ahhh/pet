(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadDetail) {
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

// detail-6VXJGZNN.js
var detail_6VXJGZNN_exports = {};
__export(detail_6VXJGZNN_exports, {
  createScene: () => createScene
});
module.exports = __toCommonJS(detail_6VXJGZNN_exports);
const {
  PET_GROUPS, drawControl, drawCover, drawIcon, drawLoadStatus, drawPanelCell,
  inside, petDef, petGroup, roundRect2
} = require("../../dy-web-chunks/chunk-TUUMTUGF.js");
const poseAtlases = require("./pose-atlases.js");
const voiceClipsByAppearance = {
  xiaojing: require("./shenshen-voice.js"),
  "xiaojing-original": require("./whale-original-voice.js")
};
for (const [id, entries] of Object.entries(poseAtlases)) {
  const pet = petDef(id);
  for (const [slot, name, group, frames, atlas] of entries) {
    pet.anims[slot] = { ...pet.anims[slot], ...atlas, frames };
    if (group) {
      if (!pet.shows.some(([id]) => id === slot)) pet.shows.push([slot, name, group]);
      Object.assign(pet.anims[slot], { speed: 1, transient: true });
    }
  }
}
const BACKGROUNDS = ["scene", "window", "plain"];
const SHOW_GROUPS = ["常用", "表情", "日常", "玩耍", "吃喝", "节日", "桌面"];
const SHOWS_PER_PAGE = 6;
const PET_COLUMNS = 3;
const PETS_PER_PAGE = PET_COLUMNS * 2;
const PET_PAGES = Math.ceil(PET_GROUPS.length / PETS_PER_PAGE);
const PET_ROWS = Math.ceil(Math.min(PET_GROUPS.length, PETS_PER_PAGE) / PET_COLUMNS);
const GAP = 14;
const HIT = 88;
const LONG_PRESS = 620;
const DRAG_SLOP = 22;
const PANEL_TRANSITION = 0.2;
const GESTURE_HINT_SECONDS = 4;
const GESTURE_HINT_KEY = "detail-gesture-hints-seen";
const lastShowPage = new Map();
let gestureHintSeen = false;
function rect(x, y, w, h) {
  return {left: x, top: y, right: x + w, bottom: y + h};
}
function width(r) { return r.right - r.left; }
function height(r) { return r.bottom - r.top; }
function midX(r) { return (r.left + r.right) / 2; }
function midY(r) { return (r.top + r.bottom) / 2; }
function centered(x, y, w, h = w) { return rect(x - w / 2, y - h / 2, w, h); }
function drawingRect(r, inset) { return rect(r.left + inset, r.top + inset, width(r) - inset * 2, height(r) - inset * 2); }

function createScene() {
  let app;
  let ocean;
  let windowArt;
  let thumbs;
  let stageAppearance;
  let immersive = true;
  let panel = "";
  let petPage = 0;
  let backgroundPreview = null;
  let pressed = "";
  let touch = null;
  let pendingShow = null;
  let failedShow = "";
  let panelTransition = null;
  let gestureHint = 0;

  function layout() {
    const box = app.box || app.safe;
    const outer = drawingRect(box, 8);
    const wide = width(outer);
    const compactShows = panel === "shows" && petDef(app.pet.appearance).shows?.length === 1;
    let modalHeight = Math.min(300, height(outer) * 0.41);
    if (panel === "shows") modalHeight = Math.min(compactShows ? 194 : 420, height(outer) * 0.55);
    if (panel === "pet") {
      const gridHeight = HIT + PET_ROWS * (156 + GAP) + GAP + (PET_PAGES > 1 ? HIT : 0);
      modalHeight = Math.min(gridHeight, height(outer) * 0.58);
    }
    // 给宿主的声音按钮留出独立的命中区。
    const sheet = rect(outer.left, outer.bottom - modalHeight, wide - HIT / 2 - GAP, modalHeight);
    const toolbarY = outer.top + HIT / 2;
    const frameTop = outer.top + HIT + GAP;
    const hasStyles = petGroup(app.pet.appearance).appearances.length > 1;
    const toolbarHeight = hasStyles ? 228 : HIT + 2 * GAP;
    const restBottom = Math.max(frameTop + 32, outer.bottom - toolbarHeight);
    const targetBottom = panel ? Math.max(frameTop + 32, sheet.top - GAP) : restBottom;
    let frameBottom = targetBottom;
    if (panelTransition) {
      const t = panelTransition.elapsed / PANEL_TRANSITION;
      frameBottom = panelTransition.from + (targetBottom - panelTransition.from) * t * t * (3 - 2 * t);
    }
    const frame = rect(outer.left, frameTop, wide, frameBottom - frameTop);
    const immersiveStage = rect(outer.left, outer.top, wide, Math.max(32, height(outer) - 54));
    const actor = drawingRect(immersive ? immersiveStage : frame, 10);
    actor.bottom -= Math.min(30, height(actor) * 0.12);
    if (!immersive) {
      const restHeight = restBottom - frameTop - 20;
      actor.preferredHeight = restHeight - Math.min(30, restHeight * 0.12);
    }
    const loadStatus = centered(midX(frame), (immersive ? actor.top : frame.top) + 49, Math.min(268, wide - 24), 64);
    const eye = centered(outer.right - HIT / 2 - 50, outer.bottom - HIT / 2, HIT);
    return {outer, sheet, toolbarY, frame, actor, compactShows, loadStatus, eye};
  }
  function syncStage() {
    stageAppearance = app.pet.appearance;
    app.pet.setStage(layout().actor, "detail");
  }
  function setPanel(next) {
    if (next === panel) return;
    panelTransition = {from: layout().frame.bottom, elapsed: 0};
    panel = next;
  }
  function showPageData() {
    const {group: rememberedGroup = "常用", page: rememberedPage = 0} = lastShowPage.get(app.pet.appearance) || {};
    const shows = petDef(app.pet.appearance).shows || [];
    const groups = SHOW_GROUPS.filter(group => shows.some(entry => (entry[2] || "常用") === group));
    const selected = groups.includes(rememberedGroup) ? rememberedGroup : groups[0];
    const items = shows.filter(entry => (entry[2] || "常用") === selected);
    const total = Math.max(1, Math.ceil(items.length / SHOWS_PER_PAGE));
    const page = Math.min(rememberedPage, total - 1);
    return {total, page, groups, selected, items: items.slice(page * SHOWS_PER_PAGE, (page + 1) * SHOWS_PER_PAGE)};
  }

  function buttons(ui) {
    const {outer, toolbarY, sheet, compactShows} = ui;
    const result = [];
    const add = (id, name, bounds, extra) => result.push({id, name, bounds, ...extra});
    function addPageControls(type, page, total) {
      const y = sheet.bottom - HIT / 2;
      if (page > 0) add(type + "-prev", "left", centered(midX(sheet) - 120, y, HIT), {round: true});
      if (page + 1 < total) add(type + "-next", "right", centered(midX(sheet) + 120, y, HIT), {round: true});
    }
    const needsRetry = app.pet.appearanceError;
    if (immersive) {
      add("show", "show", ui.eye, {round: true});
      if (needsRetry) add("retry", "", ui.loadStatus, {retry: true});
      return result;
    }
    if (panel) {
      add("dismiss", "close", centered(sheet.right - HIT / 2, sheet.top + HIT / 2, HIT), {plain: true});
      if (panel === "background") {
        const tileW = (width(sheet) - GAP * 4) / 3;
        const tileH = Math.min(112, height(sheet) * 0.39);
        BACKGROUNDS.forEach((id, i) => {
          add("bg:" + id, "", rect(sheet.left + GAP + i * (tileW + GAP), sheet.top + height(sheet) * 0.29, tileW, tileH), {background: id});
        });
        add("confirm", "", centered(midX(sheet), sheet.bottom - HIT / 2, 158, HIT), {caption: "应用"});
      } else if (panel === "pet") {
        const tileW = (width(sheet) - (PET_COLUMNS + 1) * GAP) / PET_COLUMNS;
        const navHeight = PET_PAGES > 1 ? HIT : 0;
        const tileH = Math.min(156, (height(sheet) - HIT - navHeight - (PET_ROWS + 1) * GAP) / PET_ROWS);
        const first = petPage * PETS_PER_PAGE;
        PET_GROUPS.slice(first, first + PETS_PER_PAGE).forEach((group, i) => {
          const x = sheet.left + GAP + i % PET_COLUMNS * (tileW + GAP);
          const y = sheet.top + HIT + Math.floor(i / PET_COLUMNS) * (tileH + GAP);
          add("pet:" + group.id, "", rect(x, y, tileW, tileH), {pet: group});
        });
        addPageControls("pets", petPage, PET_PAGES);
      } else if (panel === "shows") {
        const {page, total, groups, selected, items} = showPageData();
        const gap = GAP / 2;
        const tabW = Math.min(145, (width(sheet) - 2 * GAP - gap * (groups.length - 1)) / groups.length);
        if (!compactShows) {
          groups.forEach((group, i) => {
            add("show-group:" + group, "", rect(sheet.left + GAP + i * (tabW + gap), sheet.top + 67, tabW, 60),
              {group, selected: selected === group});
          });
        }
        const cellW = compactShows ? Math.min(260, width(sheet) - 2 * GAP) : (width(sheet) - 4 * GAP) / 3;
        const top = sheet.top + (compactShows ? HIT : 139);
        const cellH = Math.min(88, compactShows ? sheet.bottom - top - GAP : (height(sheet) - 139 - HIT - GAP) / 2);
        items.forEach(([slot, title], i) => {
          const x = compactShows ? midX(sheet) - cellW / 2 : sheet.left + GAP + i % 3 * (cellW + GAP);
          add("perform:" + slot, "", rect(x,
            top + Math.floor(i / 3) * (cellH + GAP), cellW, cellH), {
            label: title, value: pendingShow?.slot === slot ? "加载中…" : failedShow === slot ? "点击重试" : ""
          });
        });
        addPageControls("shows", page, total);
      } else {
        const names = [
          ["name", "昵称", app.whale.nicknameFor(app.pet.appearance)],
          ["minus", "小一点", ""], ["plus", "大一点", ""],
          ["center", "回中间", ""], ["hiss", "哈一声", ""],
          ["sound", "声音", app.whale.state.muted ? "关" : "开"]
        ];
        const cellW = (width(sheet) - 4 * GAP) / 3;
        const cellH = Math.min(88, (height(sheet) - HIT - 3 * GAP) / 2);
        names.forEach(([id, label, value], i) => {
          add(id, "", rect(sheet.left + GAP + i % 3 * (cellW + GAP),
            sheet.top + HIT + Math.floor(i / 3) * (cellH + GAP), cellW, cellH), {label, value});
        });
      }
      return result;
    }
    add("pet", "down", rect(outer.left, toolbarY - HIT / 2, 218, HIT), {avatar: true});
    ["background", "hide", "more"].forEach((name, i) => {
      add(name, name, centered(outer.right - HIT / 2 - (2 - i) * (HIT + 4), toolbarY, HIT), {});
    });

    const ids = petGroup(app.pet.appearance).appearances;
    if (ids.length > 1) {
      const tileW = Math.min(216, (width(outer) - (ids.length - 1) * GAP) / ids.length);
      ids.forEach((id, i) => {
        add("select:" + id, "", centered(midX(outer) + (i - (ids.length - 1) / 2) * (tileW + GAP),
          outer.bottom - 158, tileW, 110), {appearance: id});
      });
    }
    const appearance = petDef(app.pet.appearance);
    const actions = ["pat", "speech"];
    if (appearance.shows?.length) actions.push("play");
    actions.forEach((name, i) => {
      const w = Math.min(146, (width(outer) - (actions.length - 1) * GAP) / actions.length);
      add(name, name, centered(midX(outer) + (i - (actions.length - 1) / 2) * (w + GAP),
        outer.bottom - HIT / 2, w, HIT), {primary: name === "play"});
    });
    if (needsRetry) add("retry", "", ui.loadStatus, {retry: true});
    return result;
  }

  async function playShow(slot) {
    if (pendingShow) return;
    const request = {slot};
    pendingShow = request;
    failedShow = "";
    app.invalidate();
    const loaded = await app.pet.performShow(slot, () => panel === "shows" && pendingShow === request, () => {
      setPanel("");
    });
    if (pendingShow !== request) return;
    pendingShow = null;
    if (!loaded && panel === "shows") failedShow = slot;
    app.invalidate();
  }

  function act(id) {
    const whale = app.whale;
    if (id === "background") {
      setPanel("background");
      backgroundPreview = whale.state.bg;
    } else if (id === "pet" || id === "more") {
      setPanel(id === "pet" ? "pet" : "settings");
      if (panel === "pet") {
        petPage = Math.floor(PET_GROUPS.indexOf(petGroup(app.pet.appearance)) / PETS_PER_PAGE);
      }
    } else if (id === "dismiss" || id === "confirm") {
      if (id === "confirm") whale.setBackground(backgroundPreview);
      if (panel === "shows") pendingShow = null;
      setPanel("");
      backgroundPreview = null;
    } else if (id.startsWith("bg:")) {
      backgroundPreview = id.slice(3);
    } else if (id.startsWith("select:") || id.startsWith("pet:")) {
      const chosen = panel === "pet"
        ? whale.appearanceFor(PET_GROUPS.find(group => group.id === id.slice(4)))
        : id.slice(7);
      app.pet.selectAppearance(chosen);
      setPanel("");
    } else if (id === "pets-prev" || id === "pets-next") {
      petPage += id === "pets-prev" ? -1 : 1;
    } else if (id === "hide" || id === "show") {
      immersive = id === "hide";
      panelTransition = null;
    } else if (id === "play") {
      failedShow = "";
      setPanel("shows");
    } else if (id.startsWith("show-group:")) {
      lastShowPage.set(app.pet.appearance, {group: id.slice(11), page: 0});
    } else if (id === "shows-prev" || id === "shows-next") {
      const delta = id === "shows-next" ? 1 : -1;
      const {selected, page} = showPageData();
      lastShowPage.set(app.pet.appearance, {group: selected, page: page + delta});
    } else if (id.startsWith("perform:")) void playShow(id.slice(8));
    else if (id === "retry") app.pet.retryAppearance();
    else if (id === "pat") app.pet.headpat();
    else if (id === "speech") app.pet.tap();
    else if (id === "name") app.pet.say("我叫" + whale.cycleName(app.pet.appearance) + "。", 1.4);
    else if (id === "minus" || id === "plus") {
      whale.setScale(whale.state.scale + (id === "plus" ? 10 : -10));
      app.pet.applyScale();
    } else if (id === "center") app.pet.center();
    else if (id === "hiss") app.pet.hiss(true);
    else if (id === "sound") {
      if (whale.toggleMuted()) app.pet.stopVoice();
      else app.pet.hiss(true);
    }
    syncStage();
    app.vibrate();
    app.invalidate();
  }

  function pointer(type, point) {
    if (!app.box) return;
    if (type === "pointerdown") {
      app.pet.enableVoice();
      app.pet.resetIdleAction();
      gestureHint = 0;
      const ui = layout();
      pressed = buttons(ui).find(b => inside(b.bounds, point))?.id || "";
      if (pressed || panel || app.pet.appearanceLoading) return;
      if (app.pet.hit(point)) touch = {x: point.x, y: point.y, at: __douyinInteractBridgeWin.performance.now(), dragging: false, patted: false};
      else if (inside(immersive ? ui.actor : ui.frame, point)) app.pet.walkTo(point.x);
    } else if (type === "pointermove" && touch && !touch.patted) {
      const d = Math.abs(point.x - touch.x) + Math.abs(point.y - touch.y);
      if (!touch.dragging && d > DRAG_SLOP) {
        touch.dragging = true;
        app.pet.beginDrag();
      }
      if (touch.dragging) app.pet.moveDrag(point);
    } else if (type === "pointerup" || type === "pointercancel") {
      const id = pressed;
      pressed = "";
      if (type === "pointerup" && id && buttons(layout()).some(b => b.id === id && inside(b.bounds, point))) act(id);
      if (touch?.dragging) app.pet.endDrag();
      else if (touch && !touch.patted && type === "pointerup") app.pet.tap();
      touch = null;
    }
    app.invalidate();
  }

  function renderButton(ctx, b) {
    if (b.retry) return;
    const bounds = b.bounds;
    const x = midX(bounds), y = midY(bounds);
    if (b.group) {
      drawControl(ctx, bounds, {selected: b.selected, radius: 18});
      ctx.save();
      ctx.fillStyle = "#324C60";
      ctx.font = "25px " + app.font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.group, x, y);
      ctx.restore();
      return;
    }
    if (b.label) {
      drawPanelCell(ctx, app, bounds, b.label, b.value, false);
      return;
    }
    if (b.caption) {
      drawControl(ctx, drawingRect(bounds, 6), {primary: true, pressed: b.id === pressed, radius: 38});
      ctx.save();
      ctx.font = "600 28px " + app.font;
      ctx.fillStyle = "#F7FAF9";
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(b.caption, x, y);
      ctx.restore();
      return;
    }
    if (b.avatar) {
      const pill = rect(bounds.left, y - 34, width(bounds), 68);
      const portrait = centered(bounds.left + 35, y, 54);
      drawControl(ctx, pill, {radius: 34, pressed: b.id === pressed});
      const image = thumbs[app.pet.appearance]?.image;
      if (image) {
        ctx.save();
        roundRect2(ctx, portrait.left, portrait.top, 54, 54, 27);
        ctx.clip();
        const side = image.width * 0.82;
        ctx.drawImage(image, (image.width - side) / 2, image.height * 0.04, side, side, portrait.left, portrait.top, 54, 54);
        ctx.restore();
      }
      ctx.save();
      ctx.font = "27px " + app.font;
      ctx.fillStyle = "#324C60";
      ctx.textAlign = "left";
      ctx.textBaseline = "middle";
      ctx.fillText("选来客", bounds.left + 70, y);
      ctx.restore();
      drawIcon(ctx, "down", bounds.right - 31, y, 33);
      return;
    }
    const look = b.round ? centered(x, y, 70) : b.background !== undefined || b.pet || b.appearance ? bounds : drawingRect(bounds, 5);
    const picked = b.pet ? b.pet === petGroup(app.pet.appearance) : b.appearance === app.pet.appearance;
    const selected = picked || b.background !== undefined && backgroundPreview === b.background;
    if (!b.plain) drawControl(ctx, look, {primary: b.primary, selected, pressed: b.id === pressed, radius: b.round ? 35 : 23});
    if (b.background !== undefined) {
      const tile = drawingRect(bounds, 5);
      const image = artFor(b.background);
      ctx.save();
      roundRect2(ctx, tile.left, tile.top, width(tile), height(tile), 18);
      ctx.clip();
      if (b.background === "plain") {
        const cell = 16;
        ctx.fillStyle = "#F3F5F7";
        ctx.fillRect(tile.left, tile.top, width(tile), height(tile));
        ctx.fillStyle = "#D4DBE1";
        for (let row = 0; row * cell < height(tile); row++) {
          for (let x = row % 2 * cell; x < width(tile); x += cell * 2) {
            ctx.fillRect(tile.left + x, tile.top + row * cell, cell, cell);
          }
        }
      } else if (image) drawCover(ctx, image, tile);
      else {
        ctx.fillStyle = "#D5E9F5";
        ctx.fillRect(tile.left, tile.top, width(tile), height(tile));
      }
      ctx.restore();
    } else if (b.pet || b.appearance) {
      const image = thumbs[b.pet?.portrait || b.appearance]?.image;
      const imageHeight = height(bounds) - (b.pet ? 46 : 14);
      const imageY = bounds.top + 7 + imageHeight / 2;
      const imageX = b.pet ? x : bounds.left + width(bounds) * 0.3;
      const imageWidth = b.pet ? width(bounds) - 20 : width(bounds) * 0.47 - 12;
      if (image) {
        const scale = Math.min(imageWidth / image.width, imageHeight / image.height);
        ctx.drawImage(image, imageX - image.width * scale / 2, imageY - image.height * scale / 2, image.width * scale, image.height * scale);
      }
      if (b.pet) {
        ctx.save();
        ctx.font = "27px " + app.font;
        ctx.fillStyle = "#324C60";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.pet.name, x, bounds.bottom - 26, width(bounds) - 18);
        ctx.restore();
      } else {
        ctx.save();
        ctx.font = "26px " + app.font;
        ctx.fillStyle = "#324C60";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        const label = petDef(b.appearance).styleLabel;
        const compact = ctx.measureText(label).width > width(bounds) * 0.42;
        ctx.fillText(label, bounds.left + width(bounds) * (compact ? 0.73 : 0.68), y, width(bounds) * (compact ? 0.43 : 0.48));
        ctx.restore();
      }
    } else {
      drawIcon(ctx, b.name, x, y, b.round ? 39 : 44, b.primary ? "#F7FAF9" : undefined);
    }
    if (selected) {
      const tick = centered(bounds.right - 24, bounds.top + 23, 30);
      drawControl(ctx, tick, {primary: true, radius: 15});
      drawIcon(ctx, "check", midX(tick), midY(tick), 24, "#F7FAF9");
    }
  }

  function artFor(bg) {
    return bg === "window" ? windowArt.image : bg === "scene" ? ocean.image : null;
  }
  function render(ctx) {
    if (stageAppearance !== app.pet.appearance) syncStage();
    const ui = layout();
    const bg = backgroundPreview ?? app.whale.state.bg;
    app.pet.render(ctx, app, {
      background: artFor(bg),
      frame: immersive ? null : ui.frame,
      transparent: bg === "plain",
      quiet: !!panel,
      showAmbient: immersive
    });
    app.applyDesignTransform(ctx);
    if (panel) {
      const sheet = ui.sheet;
      drawControl(ctx, sheet, {radius: 28});
      ctx.fillStyle = "#C8D5DC";
      roundRect2(ctx, midX(sheet) - 25, sheet.top + 16, 50, 5, 3);
      ctx.fill();
      if (panel === "pet") {
        ctx.save();
        ctx.font = "600 30px " + app.font;
        ctx.fillStyle = "#324C60";
        ctx.textAlign = "left";
        ctx.textBaseline = "middle";
        ctx.fillText("选来客", sheet.left + 24, sheet.top + HIT / 2 + 5);
        ctx.restore();
      }
      const {page, total} = panel === "shows" ? showPageData() : {page: petPage, total: PET_PAGES};
      if ((panel === "shows" || panel === "pet") && total > 1) {
        ctx.save();
        ctx.font = "25px " + app.font;
        ctx.fillStyle = "#324C60";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((page + 1) + " / " + total, midX(sheet), sheet.bottom - HIT / 2);
        ctx.restore();
      }
    }
    const loading = __douyinInteractBridgeWin.performance.now() - app.pet.appearanceLoadingAt >= 120;
    const failed = app.pet.appearanceError;
    if (loading || failed) {
      const label = failed ? "加载失败，点击重试" : "正在切换";
      drawLoadStatus(ctx, app, ui.loadStatus, label, !failed);
    }
    if (immersive && gestureHint > 0) {
      const left = ui.outer.left + GAP;
      const right = ui.eye.left - GAP;
      const available = right - left - GAP;
      const eyeWidth = Math.min(128, available * 0.36);
      const gestureWidth = Math.min(224, available - eyeWidth);
      const y = midY(ui.eye);
      ctx.save();
      ctx.globalAlpha = Math.min(1, gestureHint / 0.25) * 0.9;
      ctx.font = "23px " + app.font;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      for (const [label, x, w] of [["轻点 · 长按 · 拖动", left, gestureWidth], ["更多玩法", right - eyeWidth, eyeWidth]]) {
        drawControl(ctx, rect(x, y - 22, w, 44), {radius: 22});
        ctx.fillStyle = "#324C60";
        ctx.fillText(label, x + w / 2, y, w - 24);
      }
      ctx.restore();
    }
    for (const b of buttons(ui)) renderButton(ctx, b);
  }
  function cancelPress() {
    touch = null;
    pressed = "";
    app.pet.endDrag();
  }
  return {
    mount(hostApp) {
      app = hostApp;
      app.pet.setVoiceClips(voiceClipsByAppearance);
      if (!gestureHintSeen) {
        gestureHintSeen = true;
        try {
          const storage = __douyinInteractBridgeWin.localStorage;
          if (storage?.getItem(GESTURE_HINT_KEY) !== "1") {
            gestureHint = GESTURE_HINT_SECONDS;
            storage?.setItem(GESTURE_HINT_KEY, "1");
          }
        } catch {
          gestureHint = GESTURE_HINT_SECONDS;
        }
      }
      ocean = app.loadArt("assets/backgrounds/shallow-sea.jpg");
      windowArt = app.loadArt("detail/assets/backgrounds/sunlit-window.jpg");
      thumbs = Object.fromEntries(PET_GROUPS.flatMap(group => group.appearances.map(id =>
        [id, app.loadArt("detail/assets/thumbnails/" + petDef(id).thumbnail)]
      )));
      syncStage();
      app.invalidate();
    },
    get artworkPending() {
      const bg = app.whale.state.bg;
      return bg === "window" ? windowArt.loading : bg === "scene" && ocean.loading;
    },
    unmount() {
      cancelPress();
      app.pet.setVoiceClips(null);
      pendingShow = null;
      panel = "";
      panelTransition = null;
    },
    onHide() {
      app.pet.stopVoice();
      app.pet.resetIdleAction();
      if (panel === "shows") {
        pendingShow = null;
        panel = "";
        panelTransition = null;
        syncStage();
      }
    },
    onLayout() {
      panelTransition = null;
      syncStage();
    },
    update(dt) {
      gestureHint = Math.max(0, gestureHint - dt);
      if (panelTransition && !touch) {
        panelTransition.elapsed += dt;
        if (panelTransition.elapsed >= PANEL_TRANSITION) panelTransition = null;
        syncStage();
      }
      app.pet.update(dt, !panel && !touch && !pressed);
      if (touch && !touch.dragging && !touch.patted && __douyinInteractBridgeWin.performance.now() - touch.at >= LONG_PRESS) {
        touch.patted = true;
        app.pet.headpat();
      }
      return true;
    },
    onPointer: pointer,
    render,
    cancelPress
  };
}

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
