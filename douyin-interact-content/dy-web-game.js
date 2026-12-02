(function (tt) {
var __douyinInteractBridgeEnv = require('./dy-web-env.js').env;
if (!__douyinInteractBridgeEnv) throw new Error('[dy] 请通过互动内容入口加载此模块');
var __douyinInteractBridgeRun = function (__douyinInteractBridgeWin) {

};
try {
__douyinInteractBridgeRun.call(__douyinInteractBridgeEnv.win, __douyinInteractBridgeEnv.win);
require('./dy-web-chunks/index.js');
} catch (error) { __douyinInteractBridgeEnv.reportError(error); }
})();
