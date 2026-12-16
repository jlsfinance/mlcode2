// A temporary step on the current page. Only an opaque marker belongs in
// history. Never serialize form contents, a quote or a payment action here.
(function (win) {
  'use strict';
  const history = win.history;
  const handled = new WeakSet();
  let sequence = 0;
  const prefix = Date.now().toString(36);

  function open(name, onBack) {
    const token = name + '-' + prefix + '-' + (++sequence);
    const url = win.location.href;
    try {
      history.pushState({ ...history.state, eaDialog: token }, '', url);
    } catch {
      // Browsers can deny history writes. The visible close button still works.
      return { close: () => Promise.resolve(), dispose() {} };
    }
    let disposed = false, closing, resolveClose, timer;
    function dispose() {
      disposed = true;
      win.removeEventListener('popstate', pop, true);
      win.clearTimeout(timer);
      resolveClose?.();
    }
    function pop(event) {
      if (event.state?.eaDialog === token) return;
      if (win.location.href === url) handled.add(event);
      dispose();
      if (!closing) onBack();
    }
    win.addEventListener('popstate', pop, true);

    function close() {
      if (closing) return closing;
      if (disposed || history.state?.eaDialog !== token || win.location.href !== url) {
        dispose();
        return Promise.resolve();
      }
      closing = new Promise(resolve => { resolveClose = resolve; });
      // A browser that ignores back() must not block the next user action.
      timer = win.setTimeout(dispose, 1000);
      try { history.back(); } catch { dispose(); }
      return closing;
    }
    return { close, dispose };
  }

  win.EA_DIALOG_HISTORY = Object.freeze({ open, isDialogPop: event => handled.has(event) });
})(window);
