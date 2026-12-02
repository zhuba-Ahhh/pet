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
var import_chunk_TUUMTUGF = require("../../dy-web-chunks/chunk-TUUMTUGF.js");
var ROW_H = 96;
var GAP = 12;
var PANEL_PAD = 16;
var LONG_PRESS = 0.62;
var DRAG_SLOP = 22;
var PANEL_BOTTOM_GAP = 16;
var CHOICES = [
  { id: import_chunk_TUUMTUGF.DEFAULT_APPEARANCE, label: "大鲸鱼" },
  { id: "xiaojing", label: "Q 版" },
  { id: "rem", label: "花嫁蕾姆" }
];
var PICKER_HEIGHT = 88;
function createScene() {
  let app = null;
  let press = null;
  let switchPress = "";
  function boxRect() {
    return app.box || { left: 56, top: 196, right: app.W * 0.8, bottom: app.H * 0.75 };
  }
  function panelBottom() {
    return boxRect().bottom - PANEL_BOTTOM_GAP;
  }
  function panelTop() {
    return panelBottom() - (ROW_H * 2 + GAP + PANEL_PAD * 2);
  }
  function stageRect() {
    const box = boxRect();
    const safe = app.safe;
    return {
      left: safe.left + 16,
      right: Math.max(safe.left + 40, safe.right - 16),
      top: box.top,
      bottom: panelTop() - 24
    };
  }
  function headerY() {
    return boxRect().top + 100;
  }
  function choices() {
    const box = boxRect();
    const w = (box.right - box.left - (CHOICES.length - 1) * GAP) / CHOICES.length;
    const top = headerY() - PICKER_HEIGHT / 2;
    return CHOICES.map((choice, i) => {
      const left = box.left + i * (w + GAP);
      return { ...choice, rect: { left, top, right: left + w, bottom: top + PICKER_HEIGHT } };
    });
  }
  function loadingRect() {
    const box = boxRect();
    const stage = stageRect();
    return { left: box.left, top: headerY() + 112, right: box.right, bottom: stage.bottom };
  }
  function drawAppearanceStatus(ctx) {
    const loading = app.pet.appearanceLoading;
    const error = app.pet.appearanceError;
    if (!loading && !error) return;
    const rect = loadingRect();
    if (rect.bottom <= rect.top) return;
    ctx.save();
    ctx.fillStyle = "rgba(241,247,255,0.62)";
    ctx.fillRect(rect.left, rect.top, rect.right - rect.left, rect.bottom - rect.top);
    const label = error ? "加载失败，点击重试" : "正在加载 " + import_chunk_TUUMTUGF.petDef(loading).name + "…";
    (0, import_chunk_TUUMTUGF.drawCapsule)(ctx, app, label, (rect.left + rect.right) / 2, (rect.top + rect.bottom) / 2, 1, rect.right - rect.left - 28);
    ctx.restore();
  }
  function layout() {
    const box = boxRect();
    const top = panelTop();
    const innerW = box.right - box.left - PANEL_PAD * 2;
    const colW = (innerW - GAP * 3) / 4;
    const whale = app.whale.state;
    const defs = [
      { id: "name", label: "\u540D\u5B57", value: whale.name },
      { id: "minus", label: "\u5C0F\u4E00\u70B9", value: String(Math.max(import_chunk_TUUMTUGF.MIN_SCALE, whale.scale - 10)) + "%" },
      { id: "plus", label: "\u5927\u4E00\u70B9", value: String(Math.min(import_chunk_TUUMTUGF.MAX_SCALE, whale.scale + 10)) + "%" },
      { id: "bg", label: "\u80CC\u666F", value: whale.bg === "scene" ? "\u5C0F\u573A\u666F" : "\u7559\u767D" },
      { id: "hiss", label: "\u54C8\u4E00\u58F0" },
      { id: "pat", label: "\u6478\u5934" },
      { id: "center", label: "\u56DE\u4E2D\u95F4" },
      { id: "sound", label: "\u58F0\u97F3", value: whale.muted ? "\u5173" : "\u5F00", active: !whale.muted }
    ];
    const buttons = defs.map(function(def, i) {
      const row = Math.floor(i / 4);
      const col = i % 4;
      const left = box.left + PANEL_PAD + col * (colW + GAP);
      const buttonTop = top + PANEL_PAD + row * (ROW_H + GAP);
      def.rect = { left, top: buttonTop, right: left + colW, bottom: buttonTop + ROW_H };
      return def;
    });
    return {
      box,
      panel: { left: box.left, top, right: box.right, bottom: top + ROW_H * 2 + GAP + PANEL_PAD * 2 },
      buttons
    };
  }
  function syncStage() {
    if (!app) return;
    app.pet.setStage(stageRect(), "detail");
  }
  function pressOnPet() {
    if (press) return;
    press = { x: 0, y: 0, at: __douyinInteractBridgeWin.performance.now(), dragging: false, patted: false };
  }
  function handleButton(id) {
    const whale = app.whale;
    if (id === "name") whale.cycleName();
    else if (id === "minus") {
      whale.setScale(whale.state.scale - 10);
      app.pet.applyScale();
    } else if (id === "plus") {
      whale.setScale(whale.state.scale + 10);
      app.pet.applyScale();
    } else if (id === "bg") whale.toggleBg();
    else if (id === "hiss") app.pet.hiss(true);
    else if (id === "pat") app.pet.headpat();
    else if (id === "center") app.pet.center();
    else if (id === "sound") {
      const muted = whale.toggleMuted();
      if (!muted) app.pet.hiss(true);
    }
    const line = id === "name" ? "\u6211\u53EB" + whale.state.name + "\u3002" : id === "bg" ? whale.state.bg === "scene" ? "\u8FD8\u662F\u8FD9\u6837\u597D\u770B\u3002" : "\u2026\u2026\u7A7A\u8361\u8361\u7684\u3002" : id === "sound" ? whale.state.muted ? "\u2026\u2026\u90A3\u6211\u95ED\u5634\u3002" : "\u54FC\uFF0C\u542C\u7740\u5462\u3002" : "";
    if (line) app.pet.say(line, 1.4);
    app.invalidate();
  }
  function pointer(type, point) {
    if (!app.box) return;
    if (type === "pointerdown") {
      switchPress = "";
      const choice = choices().find((entry) => (0, import_chunk_TUUMTUGF.inside)(entry.rect, point));
      if (choice) {
        press = null;
        app.pet.endDrag();
        switchPress = choice.id;
        app.invalidate();
        return;
      }
      if (app.pet.appearanceLoading) return;
      if (app.pet.appearanceError && (0, import_chunk_TUUMTUGF.inside)(loadingRect(), point)) {
        switchPress = "retry";
        return;
      }
      const panel = layout();
      for (let i = 0; i < panel.buttons.length; i++) {
        if ((0, import_chunk_TUUMTUGF.inside)(panel.buttons[i].rect, point)) {
          handleButton(panel.buttons[i].id);
          return;
        }
      }
      if (app.pet.hit(point)) {
        pressOnPet();
        press.x = point.x;
        press.y = point.y;
      } else {
        app.pet.walkTo(point.x);
      }
      app.invalidate();
      return;
    }
    if (type === "pointermove") {
      if (!press) return;
      const dx = point.x - press.x;
      const dy = point.y - press.y;
      if (press.patted) {
        return;
      }
      if (!press.dragging && Math.abs(dx) + Math.abs(dy) > DRAG_SLOP) {
        press.dragging = true;
        app.pet.beginDrag();
      }
      if (press.dragging) app.pet.moveDrag(point);
      app.invalidate();
      return;
    }
    if (type === "pointerup" || type === "pointercancel") {
      if (switchPress) {
        const target = switchPress;
        switchPress = "";
        if (type === "pointerup") {
          if (target === "retry" && (0, import_chunk_TUUMTUGF.inside)(loadingRect(), point)) {
            app.pet.retryAppearance();
          } else {
            const choice = choices().find((entry) => entry.id === target);
            if (choice && (0, import_chunk_TUUMTUGF.inside)(choice.rect, point)) {
              app.pet.selectAppearance(choice.id);
              app.vibrate();
            }
          }
        }
        app.invalidate();
        return;
      }
      if (!press) return;
      const wasDragging = press.dragging;
      const tapped = !press.patted && !wasDragging;
      press = null;
      if (wasDragging) app.pet.endDrag();
      else if (tapped) app.pet.tap();
      app.invalidate();
    }
  }
  return {
    mount(hostApp) {
      app = hostApp;
      syncStage();
      app.invalidate();
    },
    unmount() {
      press = null;
      switchPress = "";
      app == null ? void 0 : app.pet.endDrag();
    },
    onLayout() {
      syncStage();
    },
    update(dt) {
      app.pet.update(dt);
      if (press && !press.dragging && !press.patted && (__douyinInteractBridgeWin.performance.now() - press.at) / 1e3 >= LONG_PRESS) {
        press.patted = true;
        app.pet.headpat();
        app.invalidate();
      }
      return true;
    },
    onPointer(type, point) {
      pointer(type, point);
    },
    render(ctx) {
      if (!app) return;
      app.pet.render(ctx, app);
      app.applyDesignTransform(ctx);
      const panel = layout();
      const hintY = headerY() + 82;
      (0, import_chunk_TUUMTUGF.drawPanelTray)(ctx, panel.panel);
      for (let i = 0; i < panel.buttons.length; i++) {
        const b = panel.buttons[i];
        (0, import_chunk_TUUMTUGF.drawPanelCell)(ctx, app, b.rect, b.label, b.value, b.active);
      }
      for (const choice of choices()) {
        (0, import_chunk_TUUMTUGF.drawPanelCell)(ctx, app, choice.rect, choice.label, "", app.pet.appearance === choice.id || switchPress === choice.id);
      }
      (0, import_chunk_TUUMTUGF.drawCapsule)(
        ctx,
        app,
        app.pet.hintText(),
        (panel.box.left + panel.box.right) / 2,
        hintY,
        app.pet.hintAlpha(),
        Math.max(120, panel.box.right - panel.box.left - 168)
      );
      (0, import_chunk_TUUMTUGF.drawScaleLabel)(ctx, app, app.whale.state.scale + "%", panel.box.right - PANEL_PAD - 4, hintY);
      drawAppearanceStatus(ctx);
    },
    cancelPress() {
      press = null;
      switchPress = "";
      app == null ? void 0 : app.pet.endDrag();
    }
  };
}

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
