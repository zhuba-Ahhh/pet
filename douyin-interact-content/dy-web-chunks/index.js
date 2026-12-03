(function (tt, dy) {
if (!dy) throw new Error('[dy] 请通过互动内容入口加载此模块');
return function () {
var __douyinInteractBridgeEnv = require("../dy-web-env.js").env;
(function (__douyinInteractBridgeWin, __douyinInteractBridgeLoadDetail) {
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));

// stdin.js
var import_chunk_TUUMTUGF = require("./chunk-TUUMTUGF.js");
function pointerToCanvasUV(event, canvas2) {
  if (Number.isFinite(event.canvasX) && Number.isFinite(event.canvasY) && canvas2.width > 0 && canvas2.height > 0) {
    return { x: event.canvasX / canvas2.width, y: event.canvasY / canvas2.height };
  }
  const rect = canvas2.getBoundingClientRect();
  if (rect.width > 0 && rect.height > 0 && Number.isFinite(event.clientX) && Number.isFinite(event.clientY)) {
    return { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height };
  }
  return null;
}
if (/[?&#]detail(?:[=&]|$)/.test(String(typeof __douyinInteractBridgeWin.location !== "undefined" && __douyinInteractBridgeWin.location.href || ""))) {
  __douyinInteractBridgeWin.dy.enterDetail();
}
function drawFeedEntry(ctx, app, rect, label, pressed) {
  const cx = (rect.left + rect.right) / 2;
  const cy = (rect.top + rect.bottom) / 2;
  const w = rect.right - rect.left - 36;
  const h = rect.bottom - rect.top - 14;
  const top = cy - h / 2;
  ctx.save();
  const glass = ctx.createLinearGradient(0, top, 0, top + h);
  glass.addColorStop(0, pressed ? "#E8F6FB" : "rgba(250,254,255,0.96)");
  glass.addColorStop(1, pressed ? "#D5ECF6" : "rgba(227,244,252,0.88)");
  (0, import_chunk_TUUMTUGF.roundRect2)(ctx, cx - w / 2, top, w, h, h / 2);
  ctx.fillStyle = glass;
  ctx.shadowColor = "rgba(32,85,114,0.19)";
  ctx.shadowBlur = 12;
  ctx.shadowOffsetY = 3;
  ctx.fill();
  ctx.shadowColor = "transparent";
  ctx.strokeStyle = "rgba(255,255,255,0.9)";
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.font = "500 32px " + app.font;
  const width = ctx.measureText(label).width;
  const start = cx - (width + 36) / 2;
  ctx.fillStyle = "#244A65";
  ctx.textAlign = "left";
  ctx.textBaseline = "middle";
  ctx.fillText(label, start, cy);
  ctx.restore();
  (0, import_chunk_TUUMTUGF.drawIcon)(ctx, "right", start + width + 24, cy, 28, "#365E77");
}
function createScene() {
  let app2 = null;
  let ocean = null;
  let pressed = "";
  const CTA_W = 286;
  const CTA_H = 90;
  const CTA_GAP = 16;
  const STAGE_GAP = 30;
  function safeRect() {
    return app2.safe || { left: 56, top: 196, right: app2.W - 56, bottom: app2.H * 0.94 };
  }
  function ctaRect() {
    const safe = safeRect();
    const bounds = app2.box || safe;
    const cx = Math.min((safe.left + safe.right) / 2, bounds.right - CTA_W / 2);
    const bottom = safe.bottom - CTA_GAP;
    return { left: cx - CTA_W / 2, right: cx + CTA_W / 2, top: bottom - CTA_H, bottom };
  }
  function stageRect() {
    const box2 = app2.box || { left: 56, top: 196, right: app2.W * 0.8, bottom: app2.H * 0.75 };
    const safe = safeRect();
    const bottom = Math.max(box2.top + 240, ctaRect().top - STAGE_GAP);
    return {
      left: safe.left + 16,
      right: Math.max(safe.left + 40, safe.right - 16),
      top: box2.top,
      bottom
    };
  }
  function syncStage() {
    if (!app2) return;
    app2.pet.setStage(stageRect(), "feed");
  }
  function pointer(type, point) {
    if (!app2.box) return;
    if (type === "pointerdown") {
      if ((0, import_chunk_TUUMTUGF.inside)(ctaRect(), point)) pressed = "cta";
      else if (app2.pet.appearanceError && (0, import_chunk_TUUMTUGF.inside)(stageRect(), point)) pressed = "retry";
    } else if (type === "pointerup" || type === "pointercancel") {
      if (pressed) {
        const target = pressed;
        const rect = target === "retry" ? stageRect() : ctaRect();
        const hit = type === "pointerup" && (0, import_chunk_TUUMTUGF.inside)(rect, point);
        pressed = "";
        if (hit) {
          if (target === "retry") app2.pet.retryAppearance();
          else {
            app2.vibrate();
            app2.enterDetail();
          }
        }
      }
    }
    app2.invalidate();
  }
  return {
    mount(hostApp) {
      app2 = hostApp;
      ocean = app2.loadArt("assets/backgrounds/shallow-sea.jpg");
      syncStage();
      app2.invalidate();
    },
    unmount() {
      pressed = "";
    },
    onLayout() {
      syncStage();
    },
    update(dt) {
      app2.pet.update(dt);
      return true;
    },
    // Feed 自动展示，点击只用于进入详情或重试资源。
    onPointer(type, point) {
      pointer(type, point);
    },
    render(ctx2) {
      if (!app2) return;
      app2.pet.render(ctx2, app2, {background: ocean?.image, quiet: true});
      app2.applyDesignTransform(ctx2);
      const box2 = app2.box;
      if (box2) {
        if (app2.pet.appearanceError) {
          (0, import_chunk_TUUMTUGF.drawCapsule)(ctx2, app2, "来客加载失败，点击重试", (box2.left + box2.right) / 2, box2.top + 168, 1);
        }
        drawFeedEntry(ctx2, app2, ctaRect(), "\u8FDB\u53BB\u73A9", pressed === "cta");
      }
    },
    get artworkPending() {
      return ocean?.loading;
    },
    cancelPress() {
      if (!app2) return;
      pressed = "";
      app2.pet.endDrag();
    }
  };
}
var ready = __douyinInteractBridgeWin.dy.deferFeedReady();
var TITLE = "\u684C\u9762\u5C0F\u9CB8";
var W = 720;
var H = 1560;
var MIN_HIT = 88;
var FALLBACK = { left: 56, top: 196, right: W * 0.8, bottom: H * 0.75 };
var canvas = __douyinInteractBridgeWin.document.createElement("canvas");
__douyinInteractBridgeWin.document.body.appendChild(canvas);
var view = { dpr: 0, scale: 1, ox: 0, oy: 0 };
function applyCanvasSize() {
  const nextDpr = Math.min(__douyinInteractBridgeWin.window.devicePixelRatio || 1, 3);
  const nextW = Math.max(1, Math.round(__douyinInteractBridgeWin.window.innerWidth * nextDpr));
  const nextH = Math.max(1, Math.round(__douyinInteractBridgeWin.window.innerHeight * nextDpr));
  if (view.dpr === nextDpr && canvas.width === nextW && canvas.height === nextH) return false;
  view.dpr = nextDpr;
  if (canvas.width !== nextW) canvas.width = nextW;
  if (canvas.height !== nextH) canvas.height = nextH;
  view.scale = Math.min(canvas.width / W, canvas.height / H);
  view.ox = (canvas.width - W * view.scale) / 2;
  view.oy = (canvas.height - H * view.scale) / 2;
  return true;
}
applyCanvasSize();
var ctx = canvas.getContext("2d");
var snapshot = __douyinInteractBridgeWin.dy.getSafeArea();
var box = layoutBox();
var font = "sans-serif";
function toDesign(x, y) {
  return { x: (x * view.dpr - view.ox) / view.scale, y: (y * view.dpr - view.oy) / view.scale };
}
function pointerToDesign(e) {
  const point = pointerToCanvasUV(e, canvas);
  if (!point) return null;
  return { x: (point.x * canvas.width - view.ox) / view.scale, y: (point.y * canvas.height - view.oy) / view.scale };
}
function designRect(rect) {
  const a = toDesign(rect.left, rect.top);
  const b = toDesign(rect.right, rect.bottom);
  return { left: a.x, top: a.y, right: b.x, bottom: b.y };
}
function usable(rect) {
  return rect.right - rect.left >= MIN_HIT * 2 && rect.bottom - rect.top >= MIN_HIT * 3;
}
function layoutBox() {
  if (!snapshot) return FALLBACK;
  const safe = designRect(snapshot.safeArea);
  let candidates = [{ left: Math.max(0, safe.left), top: Math.max(0, safe.top), right: Math.min(W, safe.right), bottom: Math.min(H, safe.bottom) }];
  snapshot.avoidAreas.forEach(function(raw) {
    const avoid = designRect(raw);
    candidates = candidates.flatMap(function(r) {
      const left = Math.max(r.left, avoid.left);
      const top = Math.max(r.top, avoid.top);
      const right = Math.min(r.right, avoid.right);
      const bottom = Math.min(r.bottom, avoid.bottom);
      if (left >= right || top >= bottom) return [r];
      return [
        { left: r.left, top: r.top, right: left, bottom: r.bottom },
        { left: right, top: r.top, right: r.right, bottom: r.bottom },
        { left: r.left, top: r.top, right: r.right, bottom: top },
        { left: r.left, top: bottom, right: r.right, bottom: r.bottom }
      ];
    }).filter(usable);
  });
  return candidates.reduce(function(best, r) {
    return !best || (r.right - r.left) * (r.bottom - r.top) > (best.right - best.left) * (best.bottom - best.top) ? r : best;
  }, null);
}
var whale = (0, import_chunk_TUUMTUGF.createWhaleStore)(function() {
  app.pet.applyScale();
  if (whale.state.muted) app.pet.stopVoice();
  if (readyCalled) app.pet.syncFeedAppearance();
  invalidate();
});
var lastVibrateAt = 0;
var artwork = new Map();
var app = {
  title: TITLE,
  W,
  H,
  canvas,
  whale,
  // 小鲸本体也放这里：两个场景拿的是同一个实例，切页不重置位置和情绪
  pet: (0, import_chunk_TUUMTUGF.createPet)(whale, {
    vibrate() {
      app.vibrate();
    },
    onAsset: invalidate
  }),
  get font() {
    return font;
  },
  // box 是当前能放按钮和文字的矩形（设计坐标），放不下时为 null
  get box() {
    return box;
  },
  // safe 是安全区本身（扣掉宿主占用），只用来摆小鲸、放大背景
  get safe() {
    if (!snapshot) return { left: 56, top: 196, right: W - 56, bottom: H * 0.94 };
    const safe = designRect(snapshot.safeArea);
    return {
      left: Math.max(0, safe.left),
      top: Math.max(0, safe.top),
      right: Math.min(W, safe.right),
      bottom: Math.min(H, safe.bottom)
    };
  },
  invalidate,
  loadArt(path) {
    if (artwork.has(path)) return artwork.get(path);
    const asset = {image: null, loading: true};
    artwork.set(path, asset);
    const image = new __douyinInteractBridgeWin.Image();
    const timeout = __douyinInteractBridgeWin.setTimeout(() => {
      asset.loading = false;
      invalidate();
    }, 1200);
    image.onload = () => {
      __douyinInteractBridgeWin.clearTimeout(timeout);
      asset.image = image;
      asset.loading = false;
      invalidate();
    };
    image.onerror = () => {
      __douyinInteractBridgeWin.clearTimeout(timeout);
      asset.loading = false;
      artwork.delete(path);
      invalidate();
    };
    image.src = path;
    return asset;
  },
  applyDesignTransform(target) {
    target.setTransform(view.scale, 0, 0, view.scale, view.ox, view.oy);
  },
  vibrate() {
    if (typeof __douyinInteractBridgeWin.dy.vibrateShort !== "function") return;
    const now = __douyinInteractBridgeWin.performance.now();
    if (now - lastVibrateAt < 70) return;
    lastVibrateAt = now;
    __douyinInteractBridgeWin.dy.vibrateShort({});
  },
  // 自绘详情入口：Feed 的主按钮点下去请求切到详情页（工程配置里开了自绘入口）
  enterDetail() {
    __douyinInteractBridgeWin.dy.enterDetail();
  }
};
function loadDetailModule() {
  return __douyinInteractBridgeLoadDetail(function() {
    return Promise.resolve().then(() => __toESM(require("../detail/dy-web-chunks/detail-6VXJGZNN.js")));
  });
}
var loaded = { feed: createScene };
var active = null;
var activeName = "";
var wanted = "";
var switching = null;
var loadFailed = false;
var detailLoadingAt = 0;
var readyCalled = false;
var paused = true;
var last = 0;
var frameId = null;
function render() {
  if (paused) return;
  if (active) {
    active.render(ctx);
  } else {
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = "#E8F2F7";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }
  if (wanted !== "detail" || activeName === wanted || !box) return;
  if (active && !loadFailed && __douyinInteractBridgeWin.performance.now() - detailLoadingAt < 120) return;
  app.applyDesignTransform(ctx);
  (0, import_chunk_TUUMTUGF.drawLoadStatus)(ctx, app, detailLoadStatus(),
    loadFailed ? "加载失败，点击重试" : "详情加载中", !loadFailed);
}
function detailLoadStatus() {
  const x = (box.left + box.right) / 2;
  const half = Math.min(134, (box.right - box.left) / 2);
  return {left: x - half, right: x + half, top: box.bottom - MIN_HIT, bottom: box.bottom - MIN_HIT + 64};
}
function markReady() {
  if (readyCalled || paused || !active || activeName !== wanted || !box) return;
  if (active.artworkPending) return;
  if (app.pet.drawnFrame < 0 && !app.pet.appearanceError) return;
  readyCalled = true;
  ready();
  (0, __douyinInteractBridgeWin.setTimeout)(function() {
    app.pet.syncFeedAppearance();
    void whale.start();
    loadFont().catch(function(err) {
      __douyinInteractBridgeWin.console.warn("[font] \u4E2D\u6587\u5B57\u4F53\u52A0\u8F7D\u5931\u8D25", err);
    });
  }, 0);
}
function switchScene(name) {
  var _a;
  if (name !== wanted) {
    (_a = active == null ? void 0 : active.cancelPress) == null ? void 0 : _a.call(active);
    loadFailed = false;
    invalidate();
  }
  wanted = name;
  if (switching || name === activeName || loadFailed) return;
  if (loaded[name]) {
    if (active) active.unmount();
    active = loaded[name]();
    activeName = name;
    active.mount(app);
    render();
    markReady();
    invalidate();
    return;
  }
  detailLoadingAt = __douyinInteractBridgeWin.performance.now();
  switching = loadDetailModule().then(async function(mod) {
    if (mod.prepareScene) await mod.prepareScene();
    return mod.createScene;
  }).then(function(createScene2) {
    loaded[name] = createScene2;
  }).catch(function(err) {
    __douyinInteractBridgeWin.console.warn("[scene] \u52A0\u8F7D\u5931\u8D25", name, err);
    if (wanted === name) {
      loadFailed = true;
      invalidate();
    }
  }).then(function() {
    switching = null;
    switchScene(wanted);
  });
}
function relayout(sizeChanged) {
  const nextBox = layoutBox();
  const sameBox = nextBox === box || nextBox && box && nextBox.left === box.left && nextBox.top === box.top && nextBox.right === box.right && nextBox.bottom === box.bottom;
  if (!sizeChanged && sameBox) return;
  box = nextBox;
  if (active && typeof active.onLayout === "function") active.onLayout(sizeChanged);
  render();
  markReady();
}
function resize() {
  const sizeChanged = applyCanvasSize();
  snapshot = __douyinInteractBridgeWin.dy.getSafeArea();
  relayout(sizeChanged);
}
["pointerdown", "pointermove", "pointerup", "pointercancel"].forEach(function(type) {
  canvas.addEventListener(type, function(e) {
    const point = pointerToDesign(e);
    if (paused || !point) return;
    if (loadFailed && wanted === "detail" && box && type === "pointerup" && (0, import_chunk_TUUMTUGF.inside)(detailLoadStatus(), point)) {
      loadFailed = false;
      switchScene(wanted);
      invalidate();
    } else if (active && activeName === wanted) {
      active.onPointer(type, point, e);
    }
  });
});
__douyinInteractBridgeWin.window.addEventListener("resize", resize);
__douyinInteractBridgeWin.dy.onSafeAreaChange(function(next) {
  snapshot = next;
  relayout(applyCanvasSize());
});
function invalidate() {
  if (paused || frameId !== null) return;
  last = __douyinInteractBridgeWin.performance.now();
  frameId = (0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);
}
function frame(now) {
  frameId = null;
  if (paused) return;
  const dt = Math.min(0.05, Math.max(0, (now - last) / 1e3));
  last = now;
  const animating = (active == null ? void 0 : active.update) && active.update(dt) !== false;
  render();
  markReady();
  if ((animating || switching) && frameId === null) frameId = (0, __douyinInteractBridgeWin.requestAnimationFrame)(frame);
}
async function loadFont() {
  var _a;
  const path = "fonts/NotoSansSC-Subset.ttf";
  let family = (_a = __douyinInteractBridgeWin.dy.loadFont) == null ? void 0 : _a.call(__douyinInteractBridgeWin.dy, path);
  if (!family && typeof __douyinInteractBridgeWin.FontFace === "function" && __douyinInteractBridgeWin.document.fonts) {
    const face = await new __douyinInteractBridgeWin.FontFace("GameFont", "url(" + path + ")").load();
    __douyinInteractBridgeWin.document.fonts.add(face);
    family = face.family;
  }
  if (family) {
    font = JSON.stringify(family) + ", sans-serif";
    invalidate();
  }
}
if (typeof __douyinInteractBridgeWin.dy.setPreferredFramesPerSecond === "function") __douyinInteractBridgeWin.dy.setPreferredFramesPerSecond(60);
__douyinInteractBridgeWin.dy.onLifecycleChange(function(state) {
  var _a, _b;
  paused = !state.visible;
  if (paused) {
    (_a = active == null ? void 0 : active.cancelPress) == null ? void 0 : _a.call(active);
    active?.onHide?.();
    if (frameId !== null) (0, __douyinInteractBridgeWin.cancelAnimationFrame)(frameId);
    frameId = null;
    return;
  }
  if (state.type === "show") void whale.start();
  switchScene((_b = state.scene) != null ? _b : "feed");
  invalidate();
});
__douyinInteractBridgeWin.window.__gameApp = {
  get scene() {
    return activeName;
  },
  get loadedScenes() {
    return Object.keys(loaded);
  },
  get ready() {
    return readyCalled;
  },
  get visual() {
    return {
      appearance: app.pet.appearance,
      loading: app.pet.appearanceLoading,
      error: app.pet.appearanceError,
      frame: app.pet.drawnFrame
    };
  },
  whale
};

}).call(this, __douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.loadDetail);

};
})(void 0, (typeof GameGlobal !== 'undefined' && GameGlobal || globalThis).dy).call(this);
