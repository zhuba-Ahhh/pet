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
  PET_GROUPS, desktopShow, drawCapsule, drawControl, drawCover, drawIcon, drawPanelCell,
  inside, petDef, petGroup, roundRect2
} = require("../../dy-web-chunks/chunk-TUUMTUGF.js");
const desktopShows = require("./desktop-shows.js");
for (const [id, entries] of Object.entries(desktopShows)) {
  const pet = petDef(id);
  for (const [slot, name, group, frames] of entries) {
    pet.shows.push([slot, name, group]);
    pet.anims[slot] = desktopShow(frames, 256);
  }
}
const BACKGROUNDS = ["scene", "window", "plain"];
const SHOW_GROUPS = ["常用", "日常", "玩耍", "吃喝", "节日", "桌面"];
const SHOWS_PER_PAGE = 6;
const PET_COLUMNS = 3;
const PETS_PER_PAGE = PET_COLUMNS * 2;
const PET_PAGES = Math.ceil(PET_GROUPS.length / PETS_PER_PAGE);
const PET_ROWS = Math.ceil(Math.min(PET_GROUPS.length, PETS_PER_PAGE) / PET_COLUMNS);
const GAP = 14;
const HIT = 88;
const LONG_PRESS = 620;
const DRAG_SLOP = 22;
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
  let movie = null;
  let movieError = false;
  let pendingShow = null;
  let failedShow = "";
  let showGroup = "常用";
  let showPage = 0;

  function layout() {
    const box = app.box || app.safe;
    const outer = drawingRect(box, 8);
    const wide = width(outer);
    let modalHeight = Math.min(300, height(outer) * 0.41);
    if (panel === "shows") modalHeight = Math.min(420, height(outer) * 0.55);
    if (panel === "pet") {
      const gridHeight = HIT + PET_ROWS * (156 + GAP) + GAP + (PET_PAGES > 1 ? HIT : 0);
      modalHeight = Math.min(gridHeight, height(outer) * 0.58);
    }
    const sheet = rect(outer.left, outer.bottom - modalHeight, wide, modalHeight);
    const toolbarY = outer.top + HIT / 2;
    const frameTop = outer.top + HIT + GAP;
    const hasStyles = petGroup(app.pet.appearance).appearances.length > 1;
    const toolbarHeight = hasStyles ? 228 : HIT + 2 * GAP;
    const frameBottom = Math.max(frameTop + 32, panel ? sheet.top - GAP : outer.bottom - toolbarHeight);
    const frame = rect(outer.left, frameTop, wide, frameBottom - frameTop);
    const immersiveStage = rect(outer.left, outer.top, wide, Math.max(32, height(outer) - 54));
    const videoFrame = immersive ? outer : rect(outer.left, outer.top, wide, height(outer) - HIT - 8);
    const actor = drawingRect(immersive ? immersiveStage : frame, 10);
    actor.bottom -= Math.min(30, height(actor) * 0.12);
    return {outer, sheet, toolbarY, frame, actor, videoFrame};
  }
  function syncStage() {
    stageAppearance = app.pet.appearance;
    app.pet.setStage(layout().actor, "detail");
  }
  function showPageData() {
    const shows = petDef(app.pet.appearance).shows || [];
    const items = shows.filter(entry => (entry[2] || "常用") === showGroup);
    const total = Math.max(1, Math.ceil(items.length / SHOWS_PER_PAGE));
    const page = Math.min(showPage, total - 1);
    return {total, page, items: items.slice(page * SHOWS_PER_PAGE, (page + 1) * SHOWS_PER_PAGE)};
  }

  function buttons(ui) {
    const {outer, toolbarY, frame, sheet, videoFrame} = ui;
    const result = [];
    const add = (id, name, bounds, extra) => result.push({id, name, bounds, ...extra});
    function addPageControls(type, page, total) {
      const y = sheet.bottom - HIT / 2;
      if (page > 0) add(type + "-prev", "left", centered(midX(sheet) - 120, y, HIT), {round: true});
      if (page + 1 < total) add(type + "-next", "right", centered(midX(sheet) + 120, y, HIT), {round: true});
    }
    const eye = centered(outer.right - HIT / 2 - 50, outer.bottom - HIT / 2, HIT);
    const needsRetry = app.pet.appearanceError || movieError;
    if (immersive) {
      add("show", "show", eye, {round: true});
      if (!movie && needsRetry) add("retry", "", ui.actor, {retry: true});
      return result;
    }
    if (movie) {
      if (movie.ready) {
        add("end", "close", centered(videoFrame.right - HIT / 2, videoFrame.top + HIT / 2, HIT), {round: true});
        add("pause", movie.paused ? "play" : "pause", centered(videoFrame.left + HIT / 2 + 12, videoFrame.bottom - HIT / 2 - 6, HIT), {plain: true});
      } else {
        add("end", "close", centered(frame.right - HIT / 2, frame.top + HIT / 2, HIT), {round: true});
      }
      add("hide", "hide", eye, {round: true});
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
        add("confirm", "check", centered(midX(sheet), sheet.bottom - HIT / 2, HIT), {primary: true, round: true});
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
        const {page, total, items} = showPageData();
        const gap = GAP / 2;
        const tabW = (width(sheet) - 2 * GAP - gap * (SHOW_GROUPS.length - 1)) / SHOW_GROUPS.length;
        SHOW_GROUPS.forEach((group, i) => {
          add("show-group:" + group, "", rect(sheet.left + GAP + i * (tabW + gap), sheet.top + 67, tabW, 60),
            {group, selected: showGroup === group});
        });
        const cellW = (width(sheet) - 4 * GAP) / 3;
        const top = sheet.top + 139;
        const cellH = Math.min(88, (height(sheet) - 139 - HIT - GAP) / 2);
        items.forEach(([slot, title], i) => {
          add("perform:" + slot, "", rect(sheet.left + GAP + i % 3 * (cellW + GAP),
            top + Math.floor(i / 3) * (cellH + GAP), cellW, cellH), {
            label: title, value: pendingShow?.slot === slot ? "加载中…" : failedShow === slot ? "点击重试" : ""
          });
        });
        addPageControls("shows", page, total);
      } else {
        const names = [
          ["name", "名字", app.whale.state.name],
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
    add("pet", "down", rect(outer.left, toolbarY - HIT / 2, 188, HIT), {avatar: true});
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
    if (appearance.video || appearance.shows?.length) actions.push("play");
    actions.forEach((name, i) => {
      const w = Math.min(146, (width(outer) - (actions.length - 1) * GAP) / actions.length);
      add(name, name, centered(midX(outer) + (i - (actions.length - 1) / 2) * (w + GAP),
        outer.bottom - HIT / 2, w, HIT), {primary: name === "play"});
    });
    if (needsRetry) add("retry", "", frame, {retry: true});
    return result;
  }

  function closeVideo(error = false) {
    const active = movie;
    movie = null;
    movieError = error;
    if (active) {
      immersive = active.wasImmersive;
      __douyinInteractBridgeWin.clearTimeout(active.timeout);
      active.video.pause();
      if (active.video.destroy) active.video.destroy();
      else {
        active.video.removeAttribute("src");
        active.video.load();
      }
    }
    if (app) {
      syncStage();
      app.invalidate();
    }
  }
  function playVideo() {
    movieError = false;
    let video;
    try {
      video = dy.createOffscreenVideo?.();
    } catch (error) {
      __douyinInteractBridgeWin.console.warn("[pet] 视频播放器启动失败", error);
    }
    if (!video) {
      movieError = true;
      return;
    }
    const playback = {video, ready: false, paused: false, wasImmersive: immersive, surface: null, timeout: null};
    movie = playback;
    const fail = () => { if (movie === playback) closeVideo(true); };
    const drawable = () => {
      if (movie !== playback || playback.ready) return;
      playback.surface = __douyinInteractBridgeWin.document.createElement("canvas");
      playback.surface.width = video.videoWidth || 480;
      playback.surface.height = video.videoHeight || 832;
      playback.ready = true;
      __douyinInteractBridgeWin.clearTimeout(playback.timeout);
      app.invalidate();
    };
    const ended = () => { if (movie === playback) closeVideo(); };
    if (video.onCandraw) video.onCandraw(drawable);
    else video.addEventListener("loadeddata", drawable);
    if (video.onEnded) {
      video.onEnded(ended);
      video.onError(fail);
    } else {
      video.addEventListener("ended", ended);
      video.addEventListener("error", fail);
    }
    playback.timeout = __douyinInteractBridgeWin.setTimeout(fail, 8000);
    video.muted = app.whale.state.muted;
    try {
      video.src = petDef(app.pet.appearance).video;
      Promise.resolve(video.play()).catch(fail);
    } catch {
      fail();
    }
  }

  async function playShow(slot) {
    if (pendingShow) return;
    const request = {slot};
    pendingShow = request;
    failedShow = "";
    app.invalidate();
    const loaded = await app.pet.performShow(slot, () => panel === "shows" && pendingShow === request, () => {
      panel = "";
      syncStage();
    });
    if (pendingShow !== request) return;
    pendingShow = null;
    if (!loaded && panel === "shows") failedShow = slot;
    app.invalidate();
  }

  function act(id) {
    const whale = app.whale;
    if (id === "background") {
      panel = "background";
      backgroundPreview = whale.state.bg;
    } else if (id === "pet" || id === "more") {
      panel = id === "pet" ? "pet" : "settings";
      if (panel === "pet") {
        petPage = Math.floor(PET_GROUPS.indexOf(petGroup(app.pet.appearance)) / PETS_PER_PAGE);
      }
    } else if (id === "dismiss" || id === "confirm") {
      if (id === "confirm") whale.setBackground(backgroundPreview);
      if (panel === "shows") pendingShow = null;
      panel = "";
      backgroundPreview = null;
    } else if (id.startsWith("bg:")) {
      backgroundPreview = id.slice(3);
    } else if (id.startsWith("select:") || id.startsWith("pet:")) {
      const chosen = panel === "pet"
        ? whale.appearanceFor(PET_GROUPS.find(group => group.id === id.slice(4)))
        : id.slice(7);
      app.pet.selectAppearance(chosen);
      movieError = false;
      panel = "";
    } else if (id === "pets-prev" || id === "pets-next") {
      petPage += id === "pets-prev" ? -1 : 1;
    } else if (id === "hide" || id === "show") {
      immersive = id === "hide";
    } else if (id === "play") {
      if (petDef(app.pet.appearance).video) playVideo();
      else {
        failedShow = "";
        showGroup = "常用";
        showPage = 0;
        panel = "shows";
      }
    } else if (id.startsWith("show-group:")) {
      showGroup = id.slice(11);
      showPage = 0;
    } else if (id === "shows-prev" || id === "shows-next") {
      const delta = id === "shows-next" ? 1 : -1;
      showPage = showPageData().page + delta;
    } else if (id.startsWith("perform:")) void playShow(id.slice(8));
    else if (id === "end") closeVideo();
    else if (id === "pause" && movie?.ready) {
      const active = movie;
      active.paused = !active.paused;
      if (active.paused) active.video.pause();
      else Promise.resolve(active.video.play()).catch(() => { if (movie === active) closeVideo(true); });
    } else if (id === "retry") {
      if (app.pet.appearanceError) app.pet.retryAppearance();
      else playVideo();
    } else if (id === "pat") app.pet.headpat();
    else if (id === "speech") app.pet.tap();
    else if (id === "name") app.pet.say("我叫" + whale.cycleName() + "。", 1.4);
    else if (id === "minus" || id === "plus") {
      whale.setScale(whale.state.scale + (id === "plus" ? 10 : -10));
      app.pet.applyScale();
    } else if (id === "center") app.pet.center();
    else if (id === "hiss") app.pet.hiss(true);
    else if (id === "sound") {
      if (!whale.toggleMuted()) app.pet.hiss(true);
    }
    syncStage();
    app.vibrate();
    app.invalidate();
  }

  function pointer(type, point) {
    if (!app.box) return;
    if (type === "pointerdown") {
      const ui = layout();
      pressed = buttons(ui).find(b => inside(b.bounds, point))?.id || "";
      if (pressed || panel || movie || app.pet.appearanceLoading) return;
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
      ctx.fillText("换宠", bounds.left + 70, y);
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
      if (image) {
        const scale = Math.min((width(bounds) - 20) / image.width, imageHeight / image.height);
        ctx.drawImage(image, x - image.width * scale / 2, imageY - image.height * scale / 2, image.width * scale, image.height * scale);
      }
      if (b.pet) {
        ctx.save();
        ctx.font = "27px " + app.font;
        ctx.fillStyle = "#324C60";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(b.pet.name, x, bounds.bottom - 26, width(bounds) - 18);
        ctx.restore();
      } else if (!image) drawCapsule(ctx, app, petDef(b.appearance).name, x, y, 1, width(bounds) - 8);
    } else {
      drawIcon(ctx, b.name, x, y, b.round ? 39 : 44, b.primary || b.id === "pause" ? "#F7FAF9" : undefined);
    }
    if (selected) {
      const tick = centered(bounds.right - 24, bounds.top + 23, 30);
      drawControl(ctx, tick, {primary: true, radius: 15});
      drawIcon(ctx, "check", midX(tick), midY(tick), 24, "#F7FAF9");
    }
  }

  function renderVideo(ctx, frame) {
    const {video, surface, paused} = movie;
    if (!paused || !movie.hasFrame) {
      video.paintTo(surface, 0, 0, 0, 0, surface.width, surface.height);
      movie.hasFrame = true;
    }
    ctx.save();
    roundRect2(ctx, frame.left, frame.top, width(frame), height(frame), 24);
    ctx.clip();
    drawCover(ctx, surface, frame);
    ctx.restore();
    if (immersive) return;
    const left = frame.left + 14, y = frame.bottom - HIT / 2 - 6;
    roundRect2(ctx, left, y - 33, width(frame) - 28, 66, 33);
    ctx.fillStyle = "rgba(43,70,89,0.82)";
    ctx.fill();
    const start = left + 90, end = frame.right - 34;
    const position = video.duration > 0 && Number.isFinite(video.currentTime)
      ? Math.min(1, video.currentTime / video.duration) : 0;
    ctx.lineWidth = 5;
    ctx.lineCap = "round";
    for (const [fill, to] of [["rgba(235,244,248,0.38)", end], ["#E5F1F7", start + (end - start) * position]]) {
      ctx.beginPath();
      ctx.moveTo(start, y);
      ctx.lineTo(to, y);
      ctx.strokeStyle = fill;
      ctx.stroke();
    }
    ctx.lineCap = "butt";
  }
  function artFor(bg) {
    return bg === "window" ? windowArt.image : bg === "scene" ? ocean.image : null;
  }
  function render(ctx) {
    if (stageAppearance !== app.pet.appearance) syncStage();
    const ui = layout();
    const bg = backgroundPreview ?? app.whale.state.bg;
    try {
      app.pet.render(ctx, app, {
        background: artFor(bg),
        frame: immersive ? null : ui.frame,
        transparent: bg === "plain",
        quiet: !!panel || !!movie,
        showAmbient: immersive
      });
      app.applyDesignTransform(ctx);
      if (movie?.ready) renderVideo(ctx, ui.videoFrame);
    } catch (error) {
      if (!movie) throw error;
      closeVideo(true);
      return;
    }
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
        ctx.fillText("换宠", sheet.left + 24, sheet.top + HIT / 2 + 5);
        ctx.restore();
      }
      if (panel === "shows" || panel === "pet" && PET_PAGES > 1) {
        const {page, total} = panel === "shows" ? showPageData() : {page: petPage, total: PET_PAGES};
        ctx.save();
        ctx.font = "25px " + app.font;
        ctx.fillStyle = "#324C60";
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText((page + 1) + " / " + total, midX(sheet), sheet.bottom - HIT / 2);
        ctx.restore();
      }
    }
    const loading = app.pet.appearanceLoading || movie && !movie.ready;
    const failed = app.pet.appearanceError || movieError;
    if (loading || failed) {
      const r = immersive ? ui.actor : ui.frame;
      ctx.fillStyle = "rgba(241,247,255,0.62)";
      roundRect2(ctx, r.left, r.top, width(r), height(r), 24);
      ctx.fill();
      drawCapsule(ctx, app, failed ? "加载失败，点击重试" : "加载中…", midX(r), midY(r), 1);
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
      ocean = app.loadArt("assets/scenes/ocean.jpg");
      windowArt = app.loadArt("detail/assets/scenes/window.jpg");
      thumbs = Object.fromEntries(PET_GROUPS.flatMap(group => group.appearances.map(id =>
        [id, app.loadArt("detail/assets/ui/" + petDef(id).thumbnail)]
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
      pendingShow = null;
      panel = "";
      if (movie) closeVideo();
    },
    onHide() {
      if (panel === "shows") {
        pendingShow = null;
        panel = "";
        syncStage();
      }
      if (movie) closeVideo();
    },
    onLayout: syncStage,
    update(dt) {
      if (!movie?.ready) app.pet.update(dt);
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
