function LoadingMark({ branded = false }) {
    return React.createElement("span", { className: 'ea-loading-mark' + (branded ? ' ea-loading-mark--brand' : ''), "aria-hidden": "true" }, branded && React.createElement(EverafterBrand, null));
}
function LoadingStatus({ message, compact = false, className = '' }) {
    return React.createElement("div", { className: 'ea-loading-status' + (compact ? ' ea-loading-status--compact' : '') + (className ? ' ' + className : ''), role: "status", "data-ea-loading": "status" },
        React.createElement(LoadingMark, { branded: true }),
        React.createElement("span", null, message));
}
function LoadingBusyLabel({ busy, children }) {
    if (!busy)
        return children;
    return React.createElement("span", { className: "ea-busy-label", "data-ea-loading": "action" },
        React.createElement(LoadingMark, null),
        React.createElement("span", null, children));
}
const visiblePosters = new Set();
const posterObservers = new Map();
let posterObserver;
function watchPoster(image, onTimeout, { initialOnly = false } = {}) {
    if (!image)
        return;
    let timer, finished = false;
    const visible = show => {
        if (finished || visiblePosters.has(image) === show)
            return;
        if (show) {
            visiblePosters.add(image);
            timer = window.setTimeout(() => {
                onTimeout();
                finish();
            }, 12000);
        }
        else {
            window.clearTimeout(timer);
            visiblePosters.delete(image);
        }
        window.dispatchEvent(new Event('ea:posters'));
    };
    function finish() {
        if (finished)
            return;
        visible(false);
        finished = true;
        posterObserver?.unobserve(image);
        posterObservers.delete(image);
        image.removeEventListener('load', loaded);
        image.removeEventListener('error', finish);
    }
    function loaded() {
        if (image.decode && image.naturalWidth)
            image.decode().then(finish, finish);
        else
            finish();
    }
    if (initialOnly) {
        const rect = image.getBoundingClientRect();
        if (!rect.width || !rect.height || rect.bottom <= 0 || rect.right <= 0 ||
            rect.top >= innerHeight || rect.left >= innerWidth)
            return;
        visible(true);
    }
    else if (window.IntersectionObserver) {
        posterObserver || (posterObserver = new IntersectionObserver(entries => {
            for (const entry of entries) {
                posterObservers.get(entry.target)?.(entry.isIntersecting && entry.intersectionRatio > 0);
            }
        }, { threshold: [0, .001] }));
        posterObservers.set(image, visible);
        posterObserver.observe(image);
    }
    else {
        const rect = image.getBoundingClientRect();
        visible(rect.width > 0 && rect.height > 0 && rect.bottom > 0 && rect.right > 0 &&
            rect.top < innerHeight && rect.left < innerWidth);
    }
    if (image.complete)
        loaded();
    else {
        image.addEventListener('load', loaded, { once: true });
        image.addEventListener('error', finish, { once: true });
    }
    return finish;
}
function networkSnapshot() {
    if (['pending', 'revealing'].includes(document.documentElement.dataset.eaWelcome))
        return 'welcome';
    if (window.navigator.onLine === false)
        return 'offline';
    if (visiblePosters.size)
        return 'artwork';
    return window.EA?.hasSlowRequests() ? 'waiting' : 'ready';
}
function subscribeNetwork(notify) {
    const events = ['everafter:network', 'ea:posters', 'ea:welcome-revealed', 'online', 'offline'];
    events.forEach(name => window.addEventListener(name, notify));
    return () => events.forEach(name => window.removeEventListener(name, notify));
}
function WaitOverlay({ message }) {
    const dialog = React.useRef(null);
    React.useLayoutEffect(() => {
        const panel = dialog.current;
        const block = event => {
            if (!panel.open || event.metaKey || event.ctrlKey || event.altKey)
                return;
            event.preventDefault();
            event.stopImmediatePropagation();
        };
        window.addEventListener('keydown', block, true);
        panel.showModal();
        return () => {
            window.removeEventListener('keydown', block, true);
            panel.close();
        };
    }, []);
    return ReactDOM.createPortal(React.createElement("dialog", { ref: dialog, className: "ea-wait-overlay", "aria-label": "Please wait", onCancel: event => event.preventDefault() },
        React.createElement(LoadingStatus, { message: message })), document.body);
}
function PageWait({ message }) {
    const network = React.useSyncExternalStore(subscribeNetwork, networkSnapshot);
    if (network === 'offline' || network === 'welcome')
        return null;
    return React.createElement(WaitOverlay, { message: message });
}
function NetworkStatus({ message, quiet = false }) {
    const state = React.useSyncExternalStore(subscribeNetwork, networkSnapshot);
    if (state === 'welcome')
        return null;
    if (state === 'offline')
        return React.createElement("div", { className: "ea-network-status", role: "status" }, "You\u2019re offline. Reconnect to load or save changes.");
    if (message || state === 'artwork')
        return React.createElement(WaitOverlay, { message: message || 'Loading invitation previews…' });
    if (quiet || state !== 'waiting')
        return null;
    return React.createElement("div", { className: "ea-network-status", role: "status" },
        React.createElement(LoadingMark, null),
        " Waiting for a response\u2026");
}
Object.assign(window, { EverafterLoading: Object.freeze({ Status: LoadingStatus, BusyLabel: LoadingBusyLabel, NetworkStatus, PageWait, watchPoster }) });
