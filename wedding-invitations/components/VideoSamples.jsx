function sampleDuration(seconds) {
    const total = Math.round(seconds);
    return Math.floor(total / 60) + ":" + String(total % 60).padStart(2, "0");
}
function SampleCard({ sample, onWatch, priority, initial }) {
    const { template, seconds } = sample;
    const poster = window.templateCardPoster(template);
    const [image, setImage] = React.useState(poster.src ? "loading" : "missing");
    const cover = React.useRef(null);
    const firstGrid = React.useRef(initial);
    React.useLayoutEffect(() => {
        if (firstGrid.current && cover.current) {
            return window.EverafterLoading.watchPoster(cover.current, () => setImage("missing"), { initialOnly: true });
        }
    }, [poster.src]);
    return React.createElement("button", { className: "vs-card", type: "button", onClick: onWatch, "aria-haspopup": "dialog", "aria-label": "Watch " + template.name + " video", "aria-describedby": "vs-duration-" + template.id },
        React.createElement("span", { className: "vs-phone" },
            React.createElement("span", { className: "vs-screen", "data-image": image },
                image !== "missing" && React.createElement("img", { ref: cover, src: poster.src, srcSet: poster.srcSet, alt: "", loading: priority ? "eager" : "lazy", onLoad: () => setImage("ready"), onError: () => setImage("missing"), sizes: "(max-width: 560px) 42vw, (max-width: 860px) 27vw, 220px", decoding: "async" }),
                React.createElement("span", { className: "vs-play" },
                    React.createElement(FilmIcon, { name: "play", size: 24 })))),
        React.createElement("span", { className: "vs-card-name" }, template.name),
        React.createElement("span", { className: "vs-watch" },
            "Watch video",
            React.createElement("span", { className: "vs-duration", id: "vs-duration-" + template.id }, sampleDuration(seconds))));
}
function FilmIcon({ name, size = 22 }) {
    const icons = {
        play: React.createElement("path", { d: "M6 4.8a1.5 1.5 0 0 1 2.26-1.3l12.1 7.2a1.5 1.5 0 0 1 0 2.6l-12.1 7.2A1.5 1.5 0 0 1 6 19.2Z", fill: "currentColor", stroke: "none" }),
        pause: React.createElement("path", { d: "M8 5v14M16 5v14", strokeWidth: "4" }),
        replay: React.createElement("path", { d: "M4 11a8 8 0 1 1 1.4 5M4 5v6h6" }),
        previous: React.createElement("path", { d: "m15 5-7 7 7 7" }),
        next: React.createElement("path", { d: "m9 5 7 7-7 7" }),
        close: React.createElement("path", { d: "m6 6 12 12M6 18 18 6" }),
        volume: React.createElement("path", { d: "M3 9v6h4l5 4V5L7 9Zm13 0q3 3 0 6m3-9q6 6 0 12" }),
        muted: React.createElement("path", { d: "M3 9v6h4l5 4V5L7 9Zm13 1 5 5m0-5-5 5" }),
        expand: React.createElement("path", { d: "M4 10V5h5m6 0h5v5m0 4v5h-5m-6 0H4v-5" }),
        shrink: React.createElement("path", { d: "M9 5v5H4m16 0h-5V5M4 14h5v5m6 0v-5h5" })
    };
    return React.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", "aria-hidden": "true", stroke: "currentColor", strokeWidth: "1.7", strokeLinecap: "round", strokeLinejoin: "round" }, icons[name]);
}
function SampleEmbed({ sample, onClose }) {
    const [ready, setReady] = React.useState(false);
    const [url, setUrl] = React.useState(null);
    const [attempt, retry] = React.useReducer(n => n + 1, 0);
    const { template, id } = sample;
    React.useEffect(() => {
        const controller = new AbortController();
        window.EA.videoSamples(controller.signal).then(({ samples }) => {
            if (controller.signal.aborted)
                return;
            const current = samples.find(movie => movie.id === id);
            if (!current)
                return setUrl("");
            setUrl("https://drive.google.com/file/d/" + encodeURIComponent(current.fileId) + "/preview" +
                (current.resourceKey ? "?resourcekey=" + encodeURIComponent(current.resourceKey) : ""));
        }).catch(() => { if (!controller.signal.aborted)
            setUrl(""); });
        return () => controller.abort();
    }, [id, attempt]);
    React.useEffect(() => {
        if (!url || ready)
            return;
        const timer = setTimeout(() => setUrl(""), 15000);
        return () => clearTimeout(timer);
    }, [url, ready]);
    return React.createElement("div", { className: "vs-player-body vs-embed" },
        url && React.createElement("iframe", { title: template.name + " invitation video", src: url, onLoad: () => setReady(true), onError: () => setUrl(""), sandbox: "allow-scripts allow-same-origin allow-presentation", allow: "autoplay; fullscreen; picture-in-picture", allowFullScreen: true }),
        url === "" ? React.createElement("div", { className: "vs-unavailable" },
            React.createElement("p", { role: "alert" }, "This video is currently unavailable."),
            React.createElement("button", { type: "button", onClick: () => { setReady(false); setUrl(null); retry(); } }, "Try again")) : !ready && React.createElement(window.EverafterLoading.Status, { compact: true, className: "vs-loading", message: "Loading video\u2026" }),
        React.createElement("button", { className: "vs-close", type: "button", "aria-label": "Close player", onClick: onClose },
            React.createElement(FilmIcon, { name: "close" })));
}
function SampleFilm({ sample, video, muted, onMute, onFallback, onMove }) {
    const frame = React.useRef(null);
    const swipe = React.useRef(null);
    const hideTimer = React.useRef(null);
    const [busy, setBusy] = React.useState(true);
    const [playing, setPlaying] = React.useState(false);
    const [ended, setEnded] = React.useState(false);
    const [idle, setIdle] = React.useState(false);
    const [time, setTime] = React.useState(0);
    const [scrubbing, setScrubbing] = React.useState(null);
    const [duration, setDuration] = React.useState(sample.seconds);
    const [fullscreen, setFullscreen] = React.useState(false);
    function showControls() {
        setIdle(false);
        clearTimeout(hideTimer.current);
        hideTimer.current = setTimeout(() => {
            if (!video.current?.paused)
                setIdle(true);
        }, 2800);
    }
    function play() {
        const film = video.current;
        film.play().catch(error => {
            if (video.current !== film || error.name === "AbortError")
                return;
            if (error.name === "NotAllowedError")
                setBusy(false);
            else
                onFallback();
        });
    }
    React.useEffect(() => {
        const film = video.current;
        const syncSize = () => setFullscreen(document.fullscreenElement === frame.current);
        document.addEventListener("fullscreenchange", syncSize);
        play();
        return () => {
            document.removeEventListener("fullscreenchange", syncSize);
            clearTimeout(hideTimer.current);
            film.pause();
            film.removeAttribute("src");
            film.load();
        };
    }, []);
    React.useEffect(() => {
        if (!busy)
            return;
        const timer = setTimeout(onFallback, 15000);
        return () => clearTimeout(timer);
    }, [busy, onFallback]);
    function toggle() {
        if (video.current.paused)
            play();
        else
            video.current.pause();
        showControls();
    }
    async function toggleSize() {
        try {
            if (document.fullscreenElement)
                await document.exitFullscreen();
            else if (frame.current.requestFullscreen)
                await frame.current.requestFullscreen();
            else
                video.current.webkitEnterFullscreen?.();
        }
        catch {
            video.current?.webkitEnterFullscreen?.();
        }
    }
    const action = ended ? "Replay" : playing ? "Pause" : "Play";
    const title = sample.template.name;
    const progress = scrubbing ?? time;
    const elapsed = sampleDuration(Math.floor(progress));
    const length = sampleDuration(duration);
    function seek(next) {
        video.current.currentTime = next;
        setTime(next);
        setScrubbing(null);
        setEnded(false);
        showControls();
    }
    return React.createElement("div", { className: "vs-player-body vs-film" + (idle && playing && !busy && scrubbing === null ? " vs-idle" : ""), ref: frame, onPointerMove: showControls, onFocus: showControls, onPointerDown: showControls },
        React.createElement("video", { ref: video, src: window.EA.videoSampleUrl(sample.id), playsInline: true, muted: muted, poster: window.templateCardPoster(sample.template).src, "aria-label": title + " invitation video", onTimeUpdate: event => setTime(event.currentTarget.currentTime), onLoadedMetadata: event => {
                const actual = event.currentTarget.duration;
                if (Number.isFinite(actual) && actual > 0)
                    setDuration(actual);
            }, onWaiting: () => setBusy(true), onCanPlay: () => setBusy(false), onPlaying: () => { setBusy(false); setPlaying(true); setEnded(false); showControls(); }, onPause: () => { setPlaying(false); setIdle(false); }, onEnded: () => { setEnded(true); setBusy(false); }, onError: onFallback }),
        React.createElement("button", { type: "button", className: "vs-stage", "aria-label": action + " " + title, onClick: toggle, onPointerDown: event => {
                if (event.isPrimary && event.button === 0) {
                    swipe.current = { x: event.clientX, y: event.clientY };
                    event.currentTarget.setPointerCapture(event.pointerId);
                }
            }, onPointerCancel: () => { swipe.current = null; }, onPointerUp: event => {
                const start = swipe.current;
                swipe.current = null;
                if (!start || !onMove || fullscreen)
                    return;
                const dx = event.clientX - start.x;
                if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(event.clientY - start.y) * 1.5) {
                    onMove(dx < 0 ? 1 : -1);
                }
            } }, !busy && !playing && React.createElement("span", { className: "vs-play" },
            React.createElement(FilmIcon, { name: ended ? "replay" : "play", size: 28 }))),
        busy && React.createElement(window.EverafterLoading.Status, { compact: true, className: "vs-loading", message: "Loading video\u2026" }),
        React.createElement("div", { className: "vs-transport" },
            React.createElement("input", { type: "range", "aria-label": "Seek video", min: "0", max: duration, step: "0.1", value: Math.min(progress, duration), "aria-valuetext": elapsed + " of " + length, style: { "--elapsed": Math.min(100, progress / duration * 100) + "%" }, onPointerDown: event => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    setScrubbing(time);
                }, onPointerCancel: () => setScrubbing(null), onPointerUp: event => seek(event.currentTarget.valueAsNumber), onChange: event => {
                    if (scrubbing !== null)
                        setScrubbing(event.target.valueAsNumber);
                    else
                        seek(event.target.valueAsNumber);
                } }),
            React.createElement("div", { className: "vs-playback" },
                React.createElement("button", { type: "button", "aria-label": action, onClick: toggle },
                    React.createElement(FilmIcon, { name: action.toLowerCase(), size: 20 })),
                React.createElement("span", { className: "vs-time" },
                    elapsed,
                    " ",
                    React.createElement("span", null,
                        "/ ",
                        length)),
                React.createElement("button", { type: "button", "aria-label": muted ? "Unmute" : "Mute", onClick: onMute },
                    React.createElement(FilmIcon, { name: muted ? "muted" : "volume" })),
                (document.fullscreenEnabled || video.current?.webkitEnterFullscreen) &&
                    React.createElement("button", { type: "button", "aria-label": fullscreen ? "Exit fullscreen" : "Fullscreen", onClick: toggleSize },
                        React.createElement(FilmIcon, { name: fullscreen ? "shrink" : "expand", size: 23 })))));
}
function SamplePlayer({ sample, position, total, onClose, onMove }) {
    const { Dialog } = window.EverafterCustomerUI;
    const { template } = sample;
    const video = React.useRef(null);
    const [muted, setMuted] = React.useState(false);
    const [fallback, setFallback] = React.useState(null);
    const [embedVersion, setEmbedVersion] = React.useState(0);
    const embed = sample.embedOnly || fallback === sample.id;
    const useBackup = React.useCallback(() => setFallback(sample.id), [sample.id]);
    function pauseForOrder() {
        if (embed)
            setEmbedVersion(version => version + 1);
        else
            video.current?.pause();
    }
    function change(step) {
        setFallback(null);
        onMove(step);
    }
    return React.createElement(Dialog, { open: true, onClose: onClose, maxWidth: false, "aria-labelledby": "vs-title", className: "vs-modal" },
        React.createElement("div", { className: "vs-player", onKeyDown: event => {
                if (!onMove || event.target.tagName === "INPUT" || document.fullscreenElement)
                    return;
                if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
                    event.preventDefault();
                    change(event.key === "ArrowRight" ? 1 : -1);
                }
            } },
            React.createElement("div", { className: "vs-player-header" },
                React.createElement("div", { className: "vs-player-title" },
                    React.createElement("h2", { id: "vs-title", "aria-live": "polite" }, template.name),
                    template.style && React.createElement("span", null, template.style)),
                React.createElement("span", { className: "vs-position", "aria-label": "Video " + position + " of " + total },
                    React.createElement("b", null, String(position).padStart(2, "0")),
                    " ",
                    React.createElement("span", null, "/"),
                    " ",
                    String(total).padStart(2, "0")),
                !embed && React.createElement("button", { className: "vs-close", type: "button", "aria-label": "Close player", onClick: onClose },
                    React.createElement(FilmIcon, { name: "close" }))),
            embed ? React.createElement(SampleEmbed, { key: sample.id + embedVersion, sample: sample, onClose: onClose }) :
                React.createElement(SampleFilm, { key: sample.id, sample: sample, video: video, muted: muted, onMute: () => setMuted(value => !value), onFallback: useBackup, onMove: onMove ? change : null }),
            React.createElement("div", { className: "vs-player-footer" },
                onMove && React.createElement("button", { type: "button", "aria-label": "Previous video", onClick: () => change(-1) },
                    React.createElement(FilmIcon, { name: "previous" })),
                React.createElement(WhatsAppSupportLink, { className: "vs-order", text: "DM for order", onClick: pauseForOrder, message: "Hi! I'd like to order the " + template.name + " video. Could you share the price and next steps?" }),
                onMove && React.createElement("button", { type: "button", "aria-label": "Next video", onClick: () => change(1) },
                    React.createElement(FilmIcon, { name: "next" })))));
}
function useVideoListing() {
    const [samples, setSamples] = React.useState(null);
    const [error, setError] = React.useState(false);
    const [retry, setRetry] = React.useState(0);
    React.useEffect(() => {
        let pending;
        async function load(event) {
            if (pending && event?.type === "focus")
                return;
            pending?.abort();
            const request = new AbortController();
            pending = request;
            try {
                const data = await window.EA.videoSamples(request.signal);
                if (request.signal.aborted)
                    return;
                if (!Array.isArray(data.samples))
                    throw new Error("Invalid sample list");
                setSamples(data.samples);
                setError(false);
            }
            catch {
                if (!request.signal.aborted)
                    setError(true);
            }
            finally {
                if (pending === request)
                    pending = null;
            }
        }
        load();
        window.addEventListener("focus", load);
        window.addEventListener("online", load);
        window.addEventListener("everafter:templates-changed", load);
        return () => {
            pending?.abort();
            window.removeEventListener("focus", load);
            window.removeEventListener("online", load);
            window.removeEventListener("everafter:templates-changed", load);
        };
    }, [retry]);
    const videos = React.useMemo(() => {
        return samples?.flatMap(sample => {
            const template = TemplateCatalog.get(sample.id);
            return template?.id === sample.id && template.showInDemo ? [{ ...sample, template }] : [];
        }) || [];
    }, [samples]);
    return { videos, loading: !samples && !error, error, retry: () => { setError(false); setRetry(n => n + 1); } };
}
function VideoSamples() {
    const { videos, loading, error, retry } = useVideoListing();
    const [filters, changeFilters] = window.useCollectionFilters();
    const { query, category, community } = filters;
    const [watching, setWatching] = React.useState(null);
    const layer = React.useRef(null);
    const search = React.useRef(null);
    const firstGrid = React.useRef(true);
    React.useLayoutEffect(() => {
        if (videos.length)
            firstGrid.current = false;
    }, [videos.length]);
    const categories = TemplateCatalog.categories.filter(cat => cat.id === "all" || cat.id === category || videos.some(v => templateMatchesCategory(v.template, cat.id)));
    const labels = { all: "All videos", "girlfriend-boyfriend-sorry": "Apologies", engagement: "Engagement" };
    const visible = videos.filter(({ template }) => templateMatchesCategory(template, category) &&
        templateMatchesCommunity(template, community) && window.galleryMatchesSearch(template, query));
    const current = visible.findIndex(v => v.id === watching);
    const filtered = category !== "all" || query.length > 0;
    const selectCategory = id => changeFilters({ query, category: id, community: "all" });
    function reset() {
        changeFilters({ query: "", category: "all", community: "all" });
        search.current?.focus();
    }
    function watch(id) {
        layer.current = window.EA_DIALOG_HISTORY?.open("video-player", () => setWatching(null));
        setWatching(id);
    }
    async function close() {
        setWatching(null);
        await layer.current?.close();
    }
    React.useEffect(() => () => layer.current?.dispose(), []);
    React.useEffect(() => {
        if (watching && current < 0)
            close();
    }, [watching, current]);
    return React.createElement(React.Fragment, null,
        React.createElement(window.EverafterLoading.NetworkStatus, { message: loading ? "Loading videos…" : "", quiet: current >= 0 }),
        React.createElement("main", { className: "storefront-page video-samples-page", id: "main-content", "aria-busy": loading },
            React.createElement("header", { className: "vs-heading" },
                React.createElement("h1", null,
                    "Video ",
                    React.createElement("em", null, "samples")),
                React.createElement("p", null, "Watch a sample, then order your favourite on WhatsApp.")),
            React.createElement("div", { className: "wrap" },
                loading && React.createElement("div", { className: "vs-grid vs-placeholders", "aria-hidden": "true" }, [0, 1, 2, 3, 4].map(index => React.createElement("span", { key: index }))),
                error && React.createElement("div", { className: "vs-message", role: "alert" },
                    videos.length ? "We couldn’t refresh the video list." : "We couldn’t load the videos.",
                    React.createElement("button", { className: "btn btn-primary", onClick: retry }, "Try again")),
                !loading && !error && !videos.length && React.createElement("p", { className: "vs-message", role: "status" }, "No videos are available right now."),
                videos.length > 0 && React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "vs-controls" },
                        React.createElement("div", { className: "vs-categories", role: "group", "aria-label": "Filter by occasion" }, categories.map(cat => React.createElement("button", { key: cat.id, type: "button", "aria-pressed": category === cat.id, onClick: () => selectCategory(cat.id) }, labels[cat.id] || cat.label))),
                        React.createElement("select", { className: "vs-occasion", "aria-label": "Filter by occasion", value: category, onChange: event => selectCategory(event.target.value) }, categories.map(cat => React.createElement("option", { key: cat.id, value: cat.id }, labels[cat.id] || cat.label))),
                        React.createElement("label", { className: "vs-search" },
                            React.createElement("svg", { width: "20", height: "20", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" },
                                React.createElement("circle", { cx: "10", cy: "10", r: "7" }),
                                React.createElement("path", { d: "m15 15 6 6" })),
                            React.createElement("input", { ref: search, type: "search", "aria-label": "Search videos", placeholder: "Search", value: query, onChange: event => changeFilters({ ...filters, query: event.target.value }) }))),
                    React.createElement("div", { className: "vs-status" },
                        React.createElement("span", { role: "status" },
                            visible.length,
                            " ",
                            visible.length === 1 ? "video" : "videos"),
                        category === "shaadi" && React.createElement(TemplateCommunityFilter, { value: community, onChange: value => changeFilters({ ...filters, community: value }) }),
                        filtered && React.createElement("button", { onClick: reset, type: "button" }, "Clear filters")),
                    visible.length === 0 && React.createElement("p", { className: "vs-message" }, "No videos match these filters. Try another design or occasion."),
                    React.createElement("div", { className: "vs-grid" }, visible.map((sample, index) => React.createElement(SampleCard, { key: sample.id, sample: sample, priority: index < 5, initial: firstGrid.current, onWatch: () => watch(sample.id) }))))),
            current >= 0 && React.createElement(SamplePlayer, { sample: visible[current], position: current + 1, total: visible.length, onClose: close, onMove: visible.length > 1 ? step => setWatching(visible[(current + step + visible.length) % visible.length].id) : null })));
}
Object.assign(window, { VideoSamples });
