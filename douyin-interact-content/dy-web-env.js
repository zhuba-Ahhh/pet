module.exports = {
  manifest: {"title":"窗边来客","orientation":"portrait","storageKey":"game:","domTree":true,"canvases":[],"elements":[{"order":1,"attrs":{"content":"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover","name":"viewport"},"tag":"meta","id":"","className":"","text":"","name":"viewport","content":"width=device-width,initial-scale=1,maximum-scale=1,user-scalable=no,viewport-fit=cover"}]},
  createSubpackageLoader(host) {
    const loads = new Map();
    return function loadSubpackage(name) {
      if (!loads.has(name)) {
        const load = new Promise((resolve, reject) => {
          if (typeof host.loadSubpackage !== "function") {
            reject(new Error("[dy] 宿主不支持分包加载"));
            return;
          }
          host.loadSubpackage({ name, success: resolve, fail: reject });
        }).catch(error => {
          loads.delete(name);
          throw error;
        });
        loads.set(name, load);
      }
      return loads.get(name);
    };
  }
};
