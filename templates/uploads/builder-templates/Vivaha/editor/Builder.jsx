(function () {
    const VIVAHA_CONFIG_KEY = "everafter-vivaha-config";
    const VIVAHA_BUILDER_TEMPLATE_PATH = TemplateCatalog.get("vivaha").builderTemplatePath;
    const VIVAHA_DEFAULT_EVENTS = [
        {
            id: "mehendi",
            label: "01 · Mehendi & Tilak",
            title: "The hands begin to remember him.",
            subtitle: "Henna takes its time. So does Diya. Family-only, low candles, songs only the dadis still know.",
            date: "16 Dec · 5:30 PM",
            venue: "Saffron Terrace · Diya's home",
            mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
            photos: [
                { src: "assets/photos/mehendi.jpg", alt: "Mehendi hands", span: "col-span-6 sm:col-span-7 row-span-2", caption: "The artist begins at the fingertips." },
                { src: "assets/photos/bride-portrait.jpg", alt: "Mehendi detail", span: "col-span-6 sm:col-span-5 row-span-1", caption: "A small heart hidden in the design." },
                { src: "assets/photos/groom.jpg", alt: "Tilak", span: "col-span-6 sm:col-span-5 row-span-1", caption: "A drop of saffron from her father." },
            ],
        },
        {
            id: "haldi",
            label: "02 · Haldi & Sangeet",
            title: "Turmeric mornings, neon nights.",
            subtitle: "Yellow hands at noon, choreographed bhangra by midnight. Bring soft shoes and a louder voice.",
            date: "17 Dec · 11 AM + 7:30 PM",
            venue: "Lawns + Mirror Hall, hotel",
            mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
            photos: [
                { src: "assets/photos/couple-2.jpg", alt: "Haldi", span: "col-span-6 sm:col-span-5 row-span-2", caption: "A grandmother's palm, yellow all afternoon." },
                { src: "assets/photos/sangeet-1.jpg", alt: "Sangeet", span: "col-span-6 sm:col-span-7 row-span-1", caption: "The cousins have been rehearsing for months." },
                { src: "assets/photos/couple.jpg", alt: "Haldi pots", span: "col-span-6 sm:col-span-3 row-span-1" },
                { src: "assets/photos/sangeet-2.jpg", alt: "Lights", span: "col-span-6 sm:col-span-4 row-span-1", caption: "Dress to dance." },
            ],
        },
        {
            id: "pheras",
            label: "03 · Pheras & Vidaai",
            title: "Seven steps around the fire.",
            subtitle: "On the morning of the eighteenth, by the lake, with our families holding their breath — we will take the steps her grandparents took fifty years ago.",
            date: "18 Dec · Wedding 11:42 AM",
            venue: "Banyan Courtyard, by the lake",
            mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
            photos: [
                { src: "assets/photos/pheras-1.jpg", alt: "Mandap", span: "col-span-6 sm:col-span-8 row-span-2", caption: "The mandap, dressed in jasmine." },
                { src: "assets/photos/bride.jpg", alt: "Pheras", span: "col-span-6 sm:col-span-4 row-span-1", caption: "The fire takes us round." },
                { src: "assets/photos/pheras-3.jpg", alt: "Vidaai", span: "col-span-6 sm:col-span-4 row-span-1", caption: "Vidaai · by four in the afternoon." },
            ],
        },
    ];
    const VIVAHA_DEFAULT_PHOTO_STRIP = [
        { src: "assets/photos/couple.jpg", year: "2018", caption: "A monsoon, an inbox." },
        { src: "assets/photos/couple-2.jpg", year: "2019", caption: "A train station that smelled like rain." },
        { src: "assets/photos/bride-portrait.jpg", year: "2021", caption: "A postcard from Kasol." },
        { src: "assets/photos/groom.jpg", year: "2024", caption: "A voice note that ended in yes." },
        { src: "assets/photos/sangeet-1.jpg", year: "2026", caption: "Rehearsing the rooms we will fill." },
        { src: "assets/photos/mehendi.jpg", year: "2026", caption: "And then — December." },
    ];
    const VIVAHA_TABS = window.EverafterEditorFlow.tabs("vivaha", [
        { id: "essentials", label: "Essentials" },
        { id: "story", label: "Story" },
        { id: "photos", label: "Photo strip" },
        { id: "events", label: "Ceremonies" },
        { id: "closing", label: "RSVP & Closing" },
        { id: "visibility", label: "Sections" },
        { id: "music", label: "Music" },
    ]);
    function readVivahaConfig() { return readBuilderConfig(VIVAHA_CONFIG_KEY); }
    function writeVivahaConfig(config) { writeBuilderConfig(VIVAHA_CONFIG_KEY, config); }
    function vivahaAutoHashtag(bride, groom) {
        const strip = (s) => (s || "").replace(/[^A-Za-z0-9]+/g, "");
        return "#" + strip(bride) + strip(groom);
    }
    function inferVivahaCityFromVenue(venue, fallback = "Udaipur") {
        const parts = String(venue || "").split(",").map((part) => part.trim()).filter(Boolean);
        return parts.length > 1 ? parts[parts.length - 1] : fallback;
    }
    function vivahaVenueShort(venue, city) {
        const cleanVenue = String(venue || "").trim();
        const cleanCity = String(city || "").trim();
        if (!cleanVenue)
            return cleanCity;
        if (!cleanCity || cleanVenue.toLowerCase().includes(cleanCity.toLowerCase()))
            return cleanVenue;
        return `${cleanVenue} · ${cleanCity}`;
    }
    function vivahaBaseDraft(seed = {}, options = {}) {
        const stored = options.ignoreSaved ? null : readVivahaConfig();
        const saved = options.source || (isLegacyGlobalSeedDraft(stored, "vivaha") ? null : stored);
        const src = saved || {};
        const couple = src.couple || {};
        const hero = src.hero || {};
        const story = src.story || {};
        const lap = story.laptop || {};
        const boy = story.boy || {};
        const girl = story.girl || {};
        const tog = story.together || {};
        const cd = story.countdown || {};
        const ps = story.photoStrip || {};
        const scratch = src.scratch || {};
        const pullRope = src.pullRope || {};
        const closing = src.closing || {};
        const pause = src.pause || {};
        const visibility = src.visibility || {};
        const bride = couple.bride ?? "Diya";
        const groom = couple.groom ?? "Aarav";
        const auto = vivahaAutoHashtag(bride, groom);
        const rawHashtag = (couple.hashtag || "").trim();
        const isAutoHashtag = !rawHashtag || rawHashtag === auto || rawHashtag === "#DiyaAarav";
        const frames = Array.isArray(ps.frames) ? ps.frames : VIVAHA_DEFAULT_PHOTO_STRIP;
        return builderNewDraftMusic({
            ...cloneDraft(src),
            couple: {
                bride,
                groom,
                brideDevanagari: couple.brideDevanagari ?? "दीया",
                groomDevanagari: couple.groomDevanagari ?? "आरव",
                date: couple.date ?? "2026-12-18",
                timeLabel: couple.timeLabel ?? "11:42 AM",
                timeRaw: couple.timeRaw ?? "11:42:00+05:30",
                cityTz: couple.cityTz ?? "Asia/Kolkata",
                venue: couple.venue ?? "Banyan Courtyard, by the lake",
                city: couple.city ?? "Udaipur",
                country: couple.country ?? "India",
                mapsLink: couple.mapsLink ?? "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
                hashtag: isAutoHashtag ? auto : rawHashtag,
                hashtagCustom: !isAutoHashtag,
            },
            hero: {
                eyebrow: hero.eyebrow ?? "The wedding of",
                subtitle: hero.subtitle ?? "An invitation, with our families",
                scrollHint: hero.scrollHint ?? "Scroll to walk through our story",
            },
            story: {
                laptop: {
                    chapter: lap.chapter ?? "Chapter One",
                    title: lap.title ?? "How it began — at a desk.",
                    intro: lap.intro ?? `${groom} was twenty-three, two cups of chai deep, and writing the function that would one day find her.`,
                    groomAge: lap.groomAge ?? "28",
                    groomRoleLabel: lap.groomRoleLabel ?? "Software Engineer, Pune",
                },
                boy: { chapterLabel: boy.chapterLabel ?? "Chapter II · The Groom", quote: boy.quote ?? "I rehearsed my vows on the 4:42 local — and forgot them all when she walked in." },
                girl: { chapterLabel: girl.chapterLabel ?? "Chapter III · The Bride", quote: girl.quote ?? "He proposed on a postcard. I said yes on a voice note. We've been clumsy and certain ever since." },
                together: {
                    caption: tog.caption ?? "The world rearranged itself.",
                    subtext: tog.subtext ?? "Two cities, two grandmothers, two stubborn hearts — kept finding each other until they stopped needing to.",
                },
                countdown: {
                    numerals: (Array.isArray(cd.numerals) && cd.numerals.length === 3) ? cd.numerals : ["7", "4", "1"],
                    finalText: cd.finalText ?? "And then their orbits met.",
                },
                photos: {
                    groomLaptop: (story.photos && story.photos.groomLaptop) || "",
                    groomPortrait: (story.photos && story.photos.groomPortrait) || "",
                    bridePortrait: (story.photos && story.photos.bridePortrait) || "",
                },
                extraPortraits: Array.isArray(story.extraPortraits) ? story.extraPortraits.map((s) => ({
                    id: s.id ?? `extra-${Math.random().toString(36).slice(2, 8)}`,
                    chapterLabel: s.chapterLabel ?? "",
                    name: s.name ?? "",
                    devanagari: s.devanagari ?? "",
                    quote: s.quote ?? "",
                    photo: s.photo ?? "",
                    side: s.side === "right" ? "right" : "left",
                })) : [],
                photoStrip: {
                    kicker: ps.kicker ?? "Seven Years · Six Frames",
                    title: ps.title ?? "How they got here.",
                    frames: frames.map((f) => ({ src: f.src ?? "", year: f.year ?? "", caption: f.caption ?? "" })),
                },
            },
            scratch: {
                eyebrow: scratch.eyebrow ?? "An interactive moment",
                title: scratch.title ?? "Scratch to find the auspicious date.",
                instruction: scratch.instruction ?? "The pandit chose this wedding. Brush away the gold to see the day the seven steps begin.",
                revealEyebrow: scratch.revealEyebrow ?? "The Sacred Date",
                revealTime: scratch.revealTime ?? "Friday · Wedding 11:42 AM",
                revealVenue: scratch.revealVenue ?? "Banyan Courtyard · Udaipur",
                afterLine: scratch.afterLine ?? "The day is set. Now meet the rituals.",
            },
            events: Array.isArray(src.events) ? src.events : VIVAHA_DEFAULT_EVENTS,
            pause: { label: pause.label ?? "a small breath, before the patakhe" },
            pullRope: {
                eyebrow: pullRope.eyebrow ?? "Light the sky",
                title: pullRope.title ?? "Pull the rope, set off the patakhe.",
                before: pullRope.before ?? "Every Indian celebration begins with a sound. Drag the bell down and let the patakhe sing.",
                after: pullRope.after ?? "There. You've lit the whole sky. Save that feeling — we'll be doing this for real come December.",
                blessing: pullRope.blessing ?? "॥ शुभ विवाह ॥",
            },
            closing: {
                eyebrow: closing.eyebrow ?? "An invitation",
                invite: closing.invite ?? "We would be honoured to have you stand with us as the seven steps are taken. Kindly reply by the thirtieth of November so the kitchens, the cars, and the priests can hold a space for you.",
                countdownLabel: closing.countdownLabel ?? "Until the pheras",
                cta: closing.cta ?? "Accept with joy",
                whatsapp: closing.whatsapp ?? "",
                ctaHref: closing.ctaHref === "#" ? "" : (closing.ctaHref || ""),
            },
            marquee: Array.isArray(src.marquee) && JSON.stringify(src.marquee) !== JSON.stringify(vivahaDefaultMarquee(couple))
                ? src.marquee : null,
            visibility: {
                laptop: visibility.laptop !== false,
                boy: visibility.boy !== false,
                girl: visibility.girl !== false,
                extraPortraits: visibility.extraPortraits !== false,
                countdown: visibility.countdown !== false,
                together: visibility.together !== false,
                marquee: visibility.marquee !== false,
                photoStrip: visibility.photoStrip !== false,
                scratch: visibility.scratch !== false,
                events: visibility.events !== false,
                pause: visibility.pause !== false,
                pullRope: visibility.pullRope !== false,
                closing: visibility.closing !== false,
            },
        }, saved);
    }
    function vivahaDefaultMarquee(couple) {
        const [year, month, day] = (couple.date || '').split('-');
        return [couple.bride, couple.groom, ...(day ? [[day, month, year].join(' . ')] : []),
            couple.city, 'with our families', 'in joy', 'by the lake'];
    }
    function vivahaOffset(timeRaw, cityTz) {
        const offset = /([+-]\d\d:\d\d|Z)$/.exec(timeRaw || cityTz)?.[1] || '+05:30';
        return offset === 'Z' ? '+00:00' : offset;
    }
    function updateVivahaClock(current, field, value) {
        const next = cloneDraft(current);
        const { couple } = next;
        const raw = couple.timeRaw;
        if (field === 'date')
            couple.date = value;
        else if (field === 'offset')
            couple.timeRaw = raw.slice(0, 5) + ':00' + value;
        else {
            const typed = field === 'timeLabel';
            const clock = typed ? window.WeddingKeepsakeModel.clockFromWording(value) : value;
            if (!typed || clock)
                couple.timeRaw = clock ? clock + ':00' + vivahaOffset(raw, couple.cityTz) : '';
            if (typed)
                couple.timeLabel = value;
            else if (clock) {
                const [hour, minute] = clock.split(':');
                couple.timeLabel = (hour % 12 || 12) + ':' + minute + (hour < 12 ? ' AM' : ' PM');
            }
            else
                couple.timeLabel = '';
        }
        const zone = vivahaOffset(couple.timeRaw || raw, couple.cityTz);
        couple.cityTz = zone === '+05:30' ? 'Asia/Kolkata' : zone;
        const line = (source, options) => {
            const date = window.WeddingKeepsakeModel.formatDay(source.date, options);
            return [date, source.timeLabel && 'Wedding ' + source.timeLabel].filter(Boolean).join(' · ');
        };
        const day = { weekday: 'long' }, short = { day: 'numeric', month: 'short' };
        if (current.scratch.revealTime === line(current.couple, day) || current.scratch.revealTime === 'Friday · Wedding 11:42 AM') {
            next.scratch.revealTime = line(couple, day);
        }
        for (const event of next.events) {
            if (event.id === 'pheras' && (event.date === line(current.couple, short) || event.date === '18 Dec · Wedding 11:42 AM')) {
                event.date = line(couple, short);
            }
        }
        return next;
    }
    function buildVivahaConfig(draft) {
        const cfg = cloneDraft(draft);
        const inferredCity = inferVivahaCityFromVenue(cfg.couple.venue, cfg.couple.city || "Udaipur");
        if (!cfg.couple.city || (cfg.couple.city === "Udaipur" && inferredCity !== "Udaipur")) {
            cfg.couple.city = inferredCity;
        }
        cfg.couple.venueShort = vivahaVenueShort(cfg.couple.venue, cfg.couple.city);
        const labelYear = cfg.couple.date?.slice(0, 4);
        cfg.couple.locationLabel = [cfg.couple.city || "Udaipur", cfg.couple.country || "India", labelYear].filter(Boolean).join(' · ');
        const offset = vivahaOffset(cfg.couple.timeRaw, cfg.couple.cityTz);
        cfg.couple.cityTz = offset === '+05:30' ? 'Asia/Kolkata' : offset;
        cfg.couple.cityTzLabel = (cfg.couple.city || "Udaipur") + ' · ' + (offset === '+05:30' ? 'IST' : 'UTC' + offset);
        if (!cfg.scratch.revealVenue || cfg.scratch.revealVenue === "Banyan Courtyard · Udaipur") {
            cfg.scratch.revealVenue = cfg.couple.venueShort;
        }
        cfg.story.photoStrip.frames = (cfg.story.photoStrip.frames || []).filter((f) => f.src);
        cfg.events = (cfg.events || []).filter((e) => e && (e.title || e.label));
        if (cfg.closing.ctaHref === "#")
            cfg.closing.ctaHref = "";
        if (!Array.isArray(cfg.marquee) || !cfg.marquee.length) {
            cfg.marquee = vivahaDefaultMarquee(cfg.couple);
        }
        return cfg;
    }
    function VivahaBuilder({ goTo, t, template, user, openSignIn, projectId, verifiedProject, verifiedOwnerId, recoveredDraft }) {
        const api = useBuilderApi();
        const activeTemplate = template || TemplateCatalog.get("vivaha");
        const [draft, setDraft] = React.useState(() => vivahaBaseDraft(t));
        const [activeProjectId, setActiveProjectId] = React.useState(projectId || null);
        const [tab, setTab] = React.useState("essentials");
        const [previewVersion, setPreviewVersion] = React.useState(1);
        const [savedAt, setSavedAt] = React.useState("");
        const [isPreviewMode, setIsPreviewMode] = React.useState(() => {
            try {
                return new URLSearchParams(window.location.search).get("preview") === "1";
            }
            catch (_) {
                return false;
            }
        });
        const [shareSlug, setShareSlug] = React.useState(null);
        const [publishedProjectId, setPublishedProjectId] = React.useState(verifiedProject?.status === 'published' ? verifiedProject.id : null);
        const live = Boolean(activeProjectId && publishedProjectId === activeProjectId);
        const actionInFlight = React.useRef(false);
        const [publishStage, setPublishing] = React.useState(false);
        const publishing = Boolean(publishStage);
        const [publishAfterAuth, setPublishAfterAuth] = React.useState(false);
        const [savingDraft, setSavingDraft] = React.useState(false);
        const [musicUploading, setMusicUploading] = React.useState(false);
        const photoUploads = useBuilderPhotoUploads({ templateId: 'vivaha', projectId: activeProjectId || projectId, user });
        const mediaUploading = musicUploading || photoUploads.busy;
        const [saveAfterAuth, setSaveAfterAuth] = React.useState(false);
        const [draftMsg, setDraftMsg] = React.useState("");
        const skipNextAutosaveRef = React.useRef(true);
        const projectLoadPendingRef = React.useRef(false);
        const previewSessionRef = React.useRef(`vivaha-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`);
        const { enterPreview, returnToEditor } = useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode);
        const config = React.useMemo(() => buildVivahaConfig(draft), [draft]);
        const builderTemplatePath = activeTemplate?.builderTemplatePath || VIVAHA_BUILDER_TEMPLATE_PATH;
        const builderTemplateUrl = resolveWeddingAssetUrl(builderTemplatePath);
        const previewSrc = buildBuilderPreviewSrc(builderTemplateUrl, "vivaha", previewVersion, previewSessionRef.current, isPreviewMode ? null : tab);
        useBuilderPreviewPolish([previewSrc, isPreviewMode]);
        useLoadedProjectConfig({
            verifiedProject, verifiedOwnerId, recoveredDraft,
            projectId,
            templateId: "vivaha",
            user,
            setActiveProjectId,
            setDraft,
            makeDraft: (source) => vivahaBaseDraft(t, { source }),
            writeConfig: writeVivahaConfig,
            setPreviewVersion,
            setSavedAt,
            onConfigLoaded: () => { skipNextAutosaveRef.current = true; },
            loadPendingRef: projectLoadPendingRef,
        });
        useBuilderAutosave({
            uploading: mediaUploading, photoUploads,
            user,
            config,
            activeProjectId,
            templateId: "vivaha",
            writeConfig: writeVivahaConfig,
            setPreviewVersion,
            setSavedAt,
            skipNextRef: skipNextAutosaveRef,
            loadPendingRef: projectLoadPendingRef,
        });
        const update = (path, value) => setDraft((current) => setDeepDraft(current, path, value));
        const changeClock = (field, value) => setDraft(current => updateVivahaClock(current, field, value));
        const offset = vivahaOffset(draft.couple.timeRaw, draft.couple.cityTz);
        const updateCoupleName = (key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.couple[key] = value;
            if (!next.couple.hashtagCustom) {
                next.couple.hashtag = vivahaAutoHashtag(next.couple.bride, next.couple.groom);
            }
            return next;
        });
        const updateHashtag = (value) => setDraft((current) => {
            const next = cloneDraft(current);
            const trimmed = (value || "").trim();
            const auto = vivahaAutoHashtag(next.couple.bride, next.couple.groom);
            next.couple.hashtag = trimmed || auto;
            next.couple.hashtagCustom = !!trimmed && trimmed !== auto;
            return next;
        });
        const updateFrame = (index, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.story.photoStrip.frames[index][key] = value;
            return next;
        });
        const addFrame = () => setDraft((current) => {
            if ((current.story.photoStrip.frames || []).length >= 20)
                return current;
            const next = cloneDraft(current);
            next.story.photoStrip.frames.push({ src: "", year: "", caption: "" });
            return next;
        });
        const removeFrame = (index) => setDraft((current) => {
            if (!(current.story.photoStrip.frames || []).length)
                return current;
            const next = cloneDraft(current);
            next.story.photoStrip.frames.splice(index, 1);
            return next;
        });
        const updateEvent = (index, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            const event = next.events[index];
            event[key] = value;
            if (key === 'title') {
                const legacySlot = window.EA_TEMPLATE_PRESENTATION_SLOTS?.getLegacyEventTitleSlot('vivaha', event.id);
                const previous = legacySlot && next.presentation?.[legacySlot.id];
                if (previous) {
                    delete previous.text;
                    if (!Object.keys(previous).length)
                        delete next.presentation[legacySlot.id];
                }
            }
            return next;
        });
        const updateExtraPortrait = (index, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            if (!next.story.extraPortraits[index])
                return current;
            next.story.extraPortraits[index][key] = value;
            return next;
        });
        const addExtraPortrait = () => setDraft((current) => {
            if ((current.story.extraPortraits || []).length >= 20)
                return current;
            const next = cloneDraft(current);
            const i = next.story.extraPortraits.length;
            const romanNumerals = ["IV", "V", "VI", "VII", "VIII", "IX", "X", "XI"];
            next.story.extraPortraits.push({
                id: `extra-${Math.random().toString(36).slice(2, 8)}`,
                chapterLabel: `Chapter ${romanNumerals[i] || (i + 4)}`,
                name: "",
                devanagari: "",
                quote: "",
                photo: "",
                side: i % 2 === 0 ? "left" : "right",
            });
            return next;
        });
        const removeExtraPortrait = (index) => setDraft((current) => {
            const next = cloneDraft(current);
            next.story.extraPortraits.splice(index, 1);
            return next;
        });
        const updateEventPhoto = (eventIndex, photoIndex, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            if (!next.events[eventIndex].photos)
                next.events[eventIndex].photos = [];
            if (!next.events[eventIndex].photos[photoIndex])
                next.events[eventIndex].photos[photoIndex] = { src: "", alt: "", caption: "" };
            next.events[eventIndex].photos[photoIndex][key] = value;
            return next;
        });
        const addCeremony = () => {
            if (photoUploads.pending())
                return;
            const id = 'ceremony-' + crypto.randomUUID();
            setDraft(current => ({
                ...current,
                events: [...current.events, { id, label: '', title: 'New ceremony', subtitle: '', date: '', venue: '', mapsLink: '', photos: [] }],
            }));
        };
        const removeCeremony = (index) => {
            if (photoUploads.pending())
                return;
            setDraft(current => ({ ...current, events: current.events.filter((_, eventIndex) => eventIndex !== index) }));
        };
        const updateNumeral = (index, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.story.countdown.numerals[index] = value;
            return next;
        });
        const saveNow = () => {
            writeVivahaConfig(config);
            setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
            setPreviewVersion((v) => v + 1);
        };
        const persistDraft = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setSavingDraft(true);
            setDraftMsg("");
            const res = await runSaveDraft({ api, templateId: "vivaha", config, writeConfig: writeVivahaConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
                .finally(() => { actionInFlight.current = false; setSavingDraft(false); });
            if (res.ok) {
                setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
                setPreviewVersion((v) => v + 1);
                setDraftMsg(res.local ? "Draft saved on this device for this UI preview." : res.message);
            }
            else if (res.reason === "login") {
                setDraftMsg("Sign in to save this draft.");
            }
            else {
                setDraftMsg("Could not save draft: " + res.reason);
            }
        }, [config, activeProjectId, mediaUploading]);
        const handleSaveDraft = () => {
            if (mediaUploading || photoUploads.pending())
                return;
            if (window.EA_UI_PREVIEW === true) {
                persistDraft();
                return;
            }
            if (!api?.isLoggedIn()) {
                setSaveAfterAuth(true);
                setDraftMsg("Sign in to save this draft.");
                if (openSignIn)
                    openSignIn("builder", () => { setSaveAfterAuth(false); setDraftMsg(""); });
                else
                    alert("Please sign in to save your draft.");
                return;
            }
            persistDraft();
        };
        const showRealtimePreview = (event) => { saveNow(); enterPreview(event); };
        const resetDemo = () => {
            if (photoUploads.pending())
                return;
            if (!window.confirm("Reset this design to its sample details? Your current changes will be replaced." + (activeProjectId ? " Your saved invitation will also update." : "")))
                return;
            try {
                window.localStorage.removeItem(builderDraftKey(VIVAHA_CONFIG_KEY));
            }
            catch (_) { }
            setDraft({ ...vivahaBaseDraft(t, { ignoreSaved: true }), presentation: {} });
            setTab("essentials");
            setIsPreviewMode(false);
            setPreviewVersion((v) => v + 1);
        };
        const publishNow = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setPublishing(true);
            const res = await runPublish({ api, onProgress: message => setPublishing(message || true), templateId: "vivaha", config, writeConfig: writeVivahaConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
                .finally(() => { actionInFlight.current = false; setPublishing(false); });
            if (res.ok) {
                setPublishedProjectId(res.projectId);
                setShareSlug(res.slug);
            }
            else if (!res.cancelled && res.reason !== "login")
                alert("Could not publish: " + res.reason);
        }, [config, activeProjectId, mediaUploading]);
        React.useEffect(() => {
            if (!publishAfterAuth || !api?.isLoggedIn())
                return;
            setPublishAfterAuth(false);
            publishNow();
        }, [publishAfterAuth, user, publishNow]);
        React.useEffect(() => {
            if (!saveAfterAuth || !api?.isLoggedIn())
                return;
            setSaveAfterAuth(false);
            persistDraft();
        }, [saveAfterAuth, user, persistDraft]);
        const handlePublish = async () => {
            if (mediaUploading || photoUploads.pending())
                return;
            if (!api?.isLoggedIn()) {
                setPublishAfterAuth(true);
                if (openSignIn)
                    openSignIn("builder", () => setPublishAfterAuth(false));
                else
                    alert("Please sign in to publish your invitation.");
                return;
            }
            publishNow();
        };
        const Studio = window.EverafterWeddingStudio;
        const Action = Studio?.Button || 'button';
        const templateName = activeTemplate?.name || "Vivaha";
        const changeDesign = () => goTo("builder", { projectId: null });
        const designAction = api.isAdminEditor ? 'Administration' : 'Change design';
        const editorDisabled = savingDraft || publishing || mediaUploading;
        const studio = (React.createElement("div", { className: 'saas-template-builder' + (Studio ? ' ea-wedding-studio' : ''), "data-ea-template": Studio ? 'vivaha' : undefined },
            shareSlug && React.createElement(ShareModal, { slug: shareSlug, projectId: activeProjectId || projectId, onClose: () => setShareSlug(null) }),
            React.createElement("aside", { className: "saas-builder-side" },
                Studio ? React.createElement(React.Fragment, null,
                    React.createElement(Studio.Identity, { title: templateName, templateId: "vivaha", actionLabel: designAction, onAction: changeDesign, disabled: editorDisabled }),
                    React.createElement(Studio.Navigator, { tabs: VIVAHA_TABS, value: tab, onChange: setTab, disabled: editorDisabled, label: "Editing section" })) : React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "saas-template-switch" },
                        React.createElement("div", null,
                            React.createElement("span", null, "Template"),
                            React.createElement("strong", null, templateName)),
                        React.createElement("button", { type: "button", onClick: changeDesign }, designAction)),
                    React.createElement("label", { className: "builder-section-picker" },
                        React.createElement("span", null, "Editing section"),
                        React.createElement("select", { disabled: photoUploads.busy, value: tab, onChange: event => setTab(event.target.value) }, VIVAHA_TABS.map((item, index) => React.createElement("option", { key: item.id, value: item.id },
                            String(index + 1).padStart(2, "0"),
                            " \u00B7 ",
                            item.label)))),
                    React.createElement("nav", { className: "saas-builder-tabs", "aria-label": "Builder sections" }, VIVAHA_TABS.map(item => React.createElement("button", { key: item.id, disabled: photoUploads.busy, "aria-current": tab === item.id ? 'step' : undefined, className: tab === item.id ? 'active' : '', onClick: () => setTab(item.id) }, item.label)))),
                React.createElement(InvitationCustomization, { templateId: "vivaha", tab: tab, tabs: VIVAHA_TABS, onSectionChange: setTab, draft: draft, previewConfig: config, setDraft: setDraft, uploadScope: photoUploads, disabled: savingDraft || publishing || mediaUploading }),
                React.createElement("fieldset", { className: "saas-builder-form", disabled: mediaUploading || savingDraft || publishing, style: { border: 0, margin: 0, minWidth: 0 } },
                    React.createElement(TemplateSectionsPanel, { sections: window.EverafterLegacyOptions.definitions("vivaha", draft), value: draft.sections, onChange: sections => setDraft(current => window.EverafterLegacyOptions.prepare({ ...current, sections }, "vivaha")) }),
                    tab === "essentials" && (React.createElement(BuilderPanel, { icon: "o", title: "The couple", hint: "Add your names, date and venue. You can include both scripts in the opening." },
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Bride's name", value: draft.couple.bride, onChange: (v) => updateCoupleName("bride", v) }),
                            React.createElement(BuildField, { label: "Bride \u00B7 Devanagari", value: draft.couple.brideDevanagari, onChange: (v) => update(["couple", "brideDevanagari"], v), placeholder: "\u0926\u0940\u092F\u093E" })),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Groom's name", value: draft.couple.groom, onChange: (v) => updateCoupleName("groom", v) }),
                            React.createElement(BuildField, { label: "Groom \u00B7 Devanagari", value: draft.couple.groomDevanagari, onChange: (v) => update(["couple", "groomDevanagari"], v), placeholder: "\u0906\u0930\u0935" })),
                        React.createElement(BuilderNameOrder, { templateId: "vivaha", draft: draft, setDraft: setDraft, disabled: savingDraft || publishing || mediaUploading }),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Wedding date", type: "date", value: draft.couple.date, onChange: v => changeClock('date', v) }),
                            Studio?.TimeField ? React.createElement(Studio.TimeField, { id: "vivaha-ceremony-time", label: "Wedding time", linkedLabel: true, value: draft.couple.timeRaw.slice(0, 5), zone: offset, wording: draft.couple.timeLabel, onChange: v => changeClock('time', v), onWording: v => changeClock('timeLabel', v), disabled: editorDisabled })
                                : React.createElement(BuildField, { label: "Countdown time", type: "time", value: draft.couple.timeRaw.slice(0, 5), onChange: v => changeClock('time', v) })),
                        !Studio?.TimeField && React.createElement(BuildField, { label: "Time shown to guests", value: draft.couple.timeLabel, onChange: v => changeClock('timeLabel', v), placeholder: "11:42 AM onwards" }),
                        draft.couple.timeRaw && React.createElement(BuildSelect, { label: "Countdown time zone", value: offset, onChange: v => changeClock('offset', v), options: Array.from({ length: 105 }, (_, index) => {
                                const minutes = index * 15 - 720;
                                const zone = (minutes < 0 ? '-' : '+') + String(Math.floor(Math.abs(minutes) / 60)).padStart(2, '0') + ':' + String(Math.abs(minutes) % 60).padStart(2, '0');
                                return [zone, 'UTC' + zone + (zone === '+05:30' ? ' · India' : '')];
                            }) }),
                        React.createElement(BuildField, { label: "Venue (long form)", value: draft.couple.venue, onChange: (v) => update(["couple", "venue"], v) }),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "City", value: draft.couple.city, onChange: (v) => update(["couple", "city"], v) }),
                            React.createElement(BuildField, { label: "Country", value: draft.couple.country, onChange: (v) => update(["couple", "country"], v) })),
                        React.createElement(BuildField, { label: "Maps link", value: draft.couple.mapsLink, onChange: (v) => update(["couple", "mapsLink"], v), placeholder: "https://maps.app.goo.gl/..." }),
                        React.createElement(BuildField, { label: draft.couple.hashtagCustom ? "Wedding hashtag (custom)" : "Wedding hashtag (auto from names — type to override)", value: draft.couple.hashtag, onChange: updateHashtag, placeholder: vivahaAutoHashtag(draft.couple.bride, draft.couple.groom) }),
                        React.createElement("div", { style: { height: 14 } }),
                        React.createElement(BuilderPanel, { icon: "h", title: "Hero copy", hint: "The top-of-page film card. The big date/weekday/city line is auto-derived from the fields above." },
                            React.createElement(BuildField, { label: "Eyebrow ('The wedding of')", value: draft.hero.eyebrow, onChange: (v) => update(["hero", "eyebrow"], v) }),
                            React.createElement(BuildField, { label: "Top-right subtitle", value: draft.hero.subtitle, onChange: (v) => update(["hero", "subtitle"], v) }),
                            React.createElement(BuildField, { label: "Scroll hint at bottom", value: draft.hero.scrollHint, onChange: (v) => update(["hero", "scrollHint"], v) })))),
                    tab === "story" && (React.createElement(BuilderPanel, { icon: "s", title: "Origin Scene \u00B7 Laptop", hint: "The opening sequence \u2014 scroll zooms into the groom's laptop screen." },
                        React.createElement(BuildField, { label: "Chapter eyebrow", value: draft.story.laptop.chapter, onChange: (v) => update(["story", "laptop", "chapter"], v) }),
                        React.createElement(BuildField, { label: "Title", value: draft.story.laptop.title, onChange: (v) => update(["story", "laptop", "title"], v) }),
                        React.createElement(BuildField, { label: "Intro paragraph", value: draft.story.laptop.intro, onChange: (v) => update(["story", "laptop", "intro"], v), multi: true, rows: 3 }),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Groom age", value: draft.story.laptop.groomAge, onChange: (v) => update(["story", "laptop", "groomAge"], v) }),
                            React.createElement(BuildField, { label: "Groom role line", value: draft.story.laptop.groomRoleLabel, onChange: (v) => update(["story", "laptop", "groomRoleLabel"], v), placeholder: "Software Engineer, Pune" })),
                        React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo (emerges from the laptop screen)", value: draft.story.photos.groomLaptop, onChange: (v) => update(["story", "photos", "groomLaptop"], v), placeholder: "Leave empty to use the bundled groom.jpg" }),
                        React.createElement("div", { style: { height: 14 } }),
                        React.createElement(BuilderPanel, { icon: "b", title: "The Groom \u00B7 portrait scene", hint: "Full-bleed cinematic image with a quote overlay." },
                            React.createElement(BuildField, { label: "Chapter label", value: draft.story.boy.chapterLabel, onChange: (v) => update(["story", "boy", "chapterLabel"], v), placeholder: "Chapter II \u00B7 The Groom" }),
                            React.createElement(BuildField, { label: "Quote", value: draft.story.boy.quote, onChange: (v) => update(["story", "boy", "quote"], v), multi: true, rows: 3 }),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Groom portrait (also used in the 'Together' split)", value: draft.story.photos.groomPortrait, onChange: (v) => update(["story", "photos", "groomPortrait"], v), placeholder: "Leave empty to use the bundled groom-portrait.jpg" })),
                        React.createElement(BuilderPanel, { icon: "g", title: "The Bride \u00B7 portrait scene", hint: "Mirror of the groom scene \u2014 petal shower behind." },
                            React.createElement(BuildField, { label: "Chapter label", value: draft.story.girl.chapterLabel, onChange: (v) => update(["story", "girl", "chapterLabel"], v), placeholder: "Chapter III \u00B7 The Bride" }),
                            React.createElement(BuildField, { label: "Quote", value: draft.story.girl.quote, onChange: (v) => update(["story", "girl", "quote"], v), multi: true, rows: 3 }),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Bride portrait (also used in the 'Together' split)", value: draft.story.photos.bridePortrait, onChange: (v) => update(["story", "photos", "bridePortrait"], v), placeholder: "Leave empty to use the bundled bride.jpg" })),
                        React.createElement(BuilderPanel, { icon: "+", title: "Extra portrait scenes", hint: "Add up to 20 extra portraits, each with its own name and caption." },
                            (draft.story.extraPortraits || []).map((scene, index) => (React.createElement(BuilderPhotoDisclosure, { key: scene.id || index, label: `Portrait ${index + 1}`, value: scene.photo, caption: scene.chapterLabel },
                                React.createElement("div", { className: "builder-repeat-head" },
                                    React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                            removeExtraPortrait(index); } }, "Remove portrait")),
                                React.createElement(BuildField, { label: "Chapter label (top-left, eyebrow)", value: scene.chapterLabel, onChange: (v) => updateExtraPortrait(index, "chapterLabel", v), placeholder: "Chapter IV \u00B7 Together" }),
                                React.createElement("div", { className: "builder-two-col" },
                                    React.createElement(BuildField, { label: "Name (big italic at bottom)", value: scene.name, onChange: (v) => updateExtraPortrait(index, "name", v), placeholder: "Optional \u2014 leave empty for caption-only" }),
                                    React.createElement(BuildField, { label: "Devanagari", value: scene.devanagari, onChange: (v) => updateExtraPortrait(index, "devanagari", v), placeholder: "Optional" })),
                                React.createElement(BuildField, { label: "Quote / caption", value: scene.quote, onChange: (v) => updateExtraPortrait(index, "quote", v), multi: true, rows: 3 }),
                                React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: scene.photo, onChange: (v) => updateExtraPortrait(index, "photo", v), placeholder: "Upload or paste an asset path" }),
                                React.createElement(BuildSelect, { label: "Text alignment", value: scene.side, onChange: (v) => updateExtraPortrait(index, "side", v), options: [["left", "Left-aligned (like the groom scene)"], ["right", "Right-aligned (like the bride scene)"]] })))),
                            (draft.story.extraPortraits || []).length < 20 && (React.createElement("button", { className: "builder-add-btn", onClick: addExtraPortrait },
                                "Add portrait scene (",
                                (draft.story.extraPortraits || []).length,
                                " / 20)"))),
                        React.createElement(BuilderPanel, { icon: "t", title: "Together \u00B7 split \u2192 merge", hint: "Two halves meet, a medallion glows, a caption settles in." },
                            React.createElement(BuildField, { label: "Caption", value: draft.story.together.caption, onChange: (v) => update(["story", "together", "caption"], v) }),
                            React.createElement(BuildField, { label: "Subtext", value: draft.story.together.subtext, onChange: (v) => update(["story", "together", "subtext"], v), multi: true, rows: 3 })),
                        React.createElement(BuilderPanel, { icon: "c", title: "Suspense countdown", hint: "Three big numerals pulse in over a long scroll, then a final line types out." },
                            React.createElement("div", { className: "builder-two-col", style: { gridTemplateColumns: "1fr 1fr 1fr" } },
                                React.createElement(BuildField, { label: "Numeral 1", value: draft.story.countdown.numerals[0], onChange: (v) => updateNumeral(0, v) }),
                                React.createElement(BuildField, { label: "Numeral 2", value: draft.story.countdown.numerals[1], onChange: (v) => updateNumeral(1, v) }),
                                React.createElement(BuildField, { label: "Numeral 3", value: draft.story.countdown.numerals[2], onChange: (v) => updateNumeral(2, v) })),
                            React.createElement(BuildField, { label: "Final reveal line", value: draft.story.countdown.finalText, onChange: (v) => update(["story", "countdown", "finalText"], v) })))),
                    tab === "photos" && (React.createElement(BuilderPanel, { icon: "p", title: "Photo strip \u00B7 sticky horizontal", hint: "Add up to 20 photographs. Guests move through them as they scroll." },
                        React.createElement(BuildField, { label: "Kicker", value: draft.story.photoStrip.kicker, onChange: (v) => update(["story", "photoStrip", "kicker"], v), placeholder: "Seven Years \u00B7 Six Frames" }),
                        React.createElement(BuildField, { label: "Title", value: draft.story.photoStrip.title, onChange: (v) => update(["story", "photoStrip", "title"], v), placeholder: "How they got here." }),
                        draft.story.photoStrip.frames.map((frame, index) => (React.createElement(BuilderPhotoDisclosure, { key: index, label: `Photograph ${index + 1}`, value: frame.src, caption: frame.caption || frame.year },
                            React.createElement("div", { className: "builder-repeat-head" }, draft.story.photoStrip.frames.length > 0 && (React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                    removeFrame(index); } }, "Remove photograph"))),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: frame.src, onChange: (v) => updateFrame(index, "src", v), placeholder: "assets/photos/your-photo.jpg" }),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "Year", value: frame.year, onChange: (v) => updateFrame(index, "year", v), placeholder: "2024" }),
                                React.createElement(BuildField, { label: "Caption", value: frame.caption, onChange: (v) => updateFrame(index, "caption", v), placeholder: "A voice note that ended in yes." }))))),
                        draft.story.photoStrip.frames.length < 20 && (React.createElement("button", { className: "builder-add-btn", onClick: addFrame },
                            "Add frame (",
                            draft.story.photoStrip.frames.length,
                            " / 20)")))),
                    tab === "events" && (React.createElement(BuilderPanel, { icon: "e", title: "Ceremonies", hint: "Add a ceremony with its own date, venue, wording and photographs. Ceremonies appear in this order." },
                        draft.events.map((event, index) => (React.createElement("div", { className: "builder-repeat", key: event.id || index },
                            React.createElement("div", { className: "builder-repeat-head" },
                                React.createElement("strong", null, event.label || event.title || `Ceremony ${index + 1}`),
                                React.createElement("button", { type: "button", onClick: () => removeCeremony(index) }, "Remove ceremony")),
                            React.createElement(BuildField, { label: "Section eyebrow (e.g. '01 \u00B7 Mehendi & Tilak')", value: event.label, onChange: (v) => updateEvent(index, "label", v) }),
                            React.createElement(BuildField, { label: "Title", value: draft.presentation?.[window.EA_TEMPLATE_PRESENTATION_SLOTS?.getLegacyEventTitleSlot('vivaha', event.id)?.id]?.text ?? event.title, onChange: (v) => updateEvent(index, "title", v) }),
                            React.createElement(LegacyCeremonyOrdering, { index: index, count: draft.events.length, disabled: editorDisabled, setDraft: setDraft }),
                            React.createElement(BuildField, { label: "Subtitle / blurb", value: event.subtitle, onChange: (v) => updateEvent(index, "subtitle", v), multi: true, rows: 3 }),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "Date (display)", value: event.date, onChange: (v) => updateEvent(index, "date", v), placeholder: "16 Dec \u00B7 5:30 PM" }),
                                React.createElement(BuildField, { label: "Venue", value: event.venue, onChange: (v) => updateEvent(index, "venue", v) })),
                            React.createElement(BuildField, { label: "Maps link", value: event.mapsLink, onChange: (v) => updateEvent(index, "mapsLink", v), placeholder: "https://maps.app.goo.gl/..." }),
                            React.createElement("div", { className: "builder-section-divider", style: { marginTop: 12, paddingTop: 12, borderTop: "1px solid rgba(44,33,24,0.12)" } },
                                React.createElement("strong", { style: { display: "block", fontSize: 12, letterSpacing: "0.2em", textTransform: "uppercase", opacity: 0.7, marginBottom: 8 } },
                                    "Photos (",
                                    (event.photos || []).length,
                                    ")"),
                                (event.photos || []).length < 20 && React.createElement("button", { type: "button", onClick: () => update(["events", index, "photos"], [...(event.photos || []), { src: "", alt: "", caption: "", span: "col-span-12 sm:col-span-6" }]) }, "Add photograph"),
                                (event.photos || []).map((ph, pi) => (React.createElement(BuilderPhotoDisclosure, { key: pi, label: `Photograph ${pi + 1}`, value: ph.src, caption: ph.caption },
                                    React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                            update(["events", index, "photos"], event.photos.filter((_, i) => i !== pi)); } }, "Remove photograph"),
                                    React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: `Photo ${pi + 1}`, value: ph.src, onChange: (v) => updateEventPhoto(index, pi, "src", v), placeholder: "assets/photos/your-photo.jpg" }),
                                    React.createElement(BuildField, { label: "Caption (shown on hover overlay)", value: ph.caption || "", onChange: (v) => updateEventPhoto(index, pi, "caption", v), placeholder: "Leave empty for no caption" })))))))),
                        React.createElement("button", { type: "button", className: "builder-add-btn", onClick: addCeremony }, "Add ceremony"))),
                    tab === "closing" && (React.createElement(React.Fragment, null,
                        React.createElement(BuilderPanel, { icon: "r", title: "Scratch the date", hint: "The interactive scratch-to-reveal moment that uncovers the wedding date." },
                            React.createElement(BuildField, { label: "Eyebrow", value: draft.scratch.eyebrow, onChange: (v) => update(["scratch", "eyebrow"], v) }),
                            React.createElement(BuildField, { label: "Title", value: draft.scratch.title, onChange: (v) => update(["scratch", "title"], v), multi: true, rows: 2 }),
                            React.createElement(BuildField, { label: "Instruction", value: draft.scratch.instruction, onChange: (v) => update(["scratch", "instruction"], v), multi: true, rows: 3 }),
                            React.createElement(BuildField, { label: "Revealed venue line", value: draft.scratch.revealVenue, onChange: (v) => update(["scratch", "revealVenue"], v), placeholder: "Banyan Courtyard \u00B7 Udaipur" }),
                            React.createElement(BuildField, { label: "Revealed time line", value: draft.scratch.revealTime, onChange: (v) => update(["scratch", "revealTime"], v), placeholder: "Friday \u00B7 Wedding 11:42 AM" }),
                            React.createElement(BuildField, { label: "Closing line after reveal", value: draft.scratch.afterLine, onChange: (v) => update(["scratch", "afterLine"], v) })),
                        React.createElement(BuilderPanel, { icon: "p", title: "Pull rope \u00B7 patakhe", hint: "Interactive bell-pull that triggers the fireworks finale." },
                            React.createElement(BuildField, { label: "Eyebrow", value: draft.pullRope.eyebrow, onChange: (v) => update(["pullRope", "eyebrow"], v) }),
                            React.createElement(BuildField, { label: "Title", value: draft.pullRope.title, onChange: (v) => update(["pullRope", "title"], v) }),
                            React.createElement(BuildField, { label: "Before pull", value: draft.pullRope.before, onChange: (v) => update(["pullRope", "before"], v), multi: true, rows: 3 }),
                            React.createElement(BuildField, { label: "After pull", value: draft.pullRope.after, onChange: (v) => update(["pullRope", "after"], v), multi: true, rows: 3 }),
                            React.createElement(BuildField, { label: "Blessing (rendered in Devanagari)", value: draft.pullRope.blessing, onChange: (v) => update(["pullRope", "blessing"], v), placeholder: "\u0965 \u0936\u0941\u092D \u0935\u093F\u0935\u093E\u0939 \u0965" })),
                        React.createElement(BuilderPanel, { icon: "c", title: "Closing / RSVP", hint: "The final scene \u2014 couple's names, the three When/Wedding/Where cells, the live countdown, the CTA button." },
                            React.createElement(BuildField, { label: "Eyebrow", value: draft.closing.eyebrow, onChange: (v) => update(["closing", "eyebrow"], v), placeholder: "An invitation" }),
                            React.createElement(BuildField, { label: "Invite paragraph", value: draft.closing.invite, onChange: (v) => update(["closing", "invite"], v), multi: true, rows: 4 }),
                            React.createElement(BuildField, { label: "Countdown label", value: draft.closing.countdownLabel, onChange: (v) => update(["closing", "countdownLabel"], v), placeholder: "Until the pheras" }),
                            React.createElement(BuildField, { label: "WhatsApp number for RSVPs", value: draft.closing.whatsapp, onChange: (v) => update(["closing", "whatsapp"], v), placeholder: "+91 98765 43210" }),
                            React.createElement("div", { className: "builder-upload-placeholder" }, "Guests tap the closing button to RSVP on WhatsApp. Leave the CTA link empty to use this number, or paste a custom link below to override it."),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "CTA button text", value: draft.closing.cta, onChange: (v) => update(["closing", "cta"], v), placeholder: "Accept with joy" }),
                                React.createElement(BuildField, { label: "CTA link", value: draft.closing.ctaHref, onChange: (v) => update(["closing", "ctaHref"], v), placeholder: "https://\u2026 or #" })),
                            React.createElement(BuildField, { label: "Pause section label", value: draft.pause.label, onChange: (v) => update(["pause", "label"], v), placeholder: "a small breath, before the patakhe" })))),
                    React.createElement("div", { hidden: tab !== "music" },
                        React.createElement(BuilderPanel, { icon: "a", title: "Music" },
                            React.createElement(MusicUploadPanel, { value: draft.music, nativeMusic: undefined, templateId: "vivaha", projectId: activeProjectId || projectId, scopeKey: projectId || 'new', user: user, disabled: savingDraft || publishing || photoUploads.busy, onChange: value => update(["music"], value), onBusyChange: setMusicUploading, openSignIn: openSignIn, active: tab === "music" })))),
                React.createElement(BuilderProgressActions, { tabs: VIVAHA_TABS, tab: tab, onTabChange: setTab, onPreview: showRealtimePreview, disabled: editorDisabled, hidePreview: Boolean(Studio) })),
            React.createElement("main", { className: "saas-builder-preview" },
                React.createElement("div", { className: "saas-builder-topbar" },
                    React.createElement("div", { className: "builder-save-status" },
                        React.createElement("span", { className: "builder-status-dot" }),
                        React.createElement("span", null,
                            React.createElement("strong", null, activeProjectId ? "Your invitation" : "New design"),
                            React.createElement("small", { role: "status" }, builderSaveMessage(savedAt === BUILDER_ACCOUNT_SAVING ? savedAt : draftMsg || builderSaveStatus(savedAt))))),
                    window.EA_UI_PREVIEW === true && React.createElement(BuilderPreviewNotice, { compact: true }),
                    React.createElement("div", { className: "saas-builder-actions" },
                        React.createElement(Action, { type: "button", variant: Studio ? 'text' : undefined, className: "mobile-edit-action", onClick: scrollBuilderEditorIntoView },
                            React.createElement(BuilderActionLabel, { full: "Edit details", compact: "Edit" })),
                        React.createElement(Action, { type: "button", variant: Studio ? 'text' : undefined, className: "desktop-reset-action", onClick: resetDemo, disabled: editorDisabled }, "Reset"),
                        React.createElement(Action, { type: "button", variant: Studio ? 'outlined' : undefined, "aria-label": Studio ? (savingDraft ? "Saving draft" : "Save draft") : undefined, onClick: handleSaveDraft, disabled: editorDisabled, "aria-busy": savingDraft || undefined },
                            React.createElement(BuilderActionLabel, { full: savingDraft ? "Saving…" : "Save draft", compact: savingDraft ? "Saving" : "Save", busy: savingDraft })),
                        React.createElement(Action, { type: "button", variant: Studio ? 'outlined' : undefined, "aria-label": Studio ? "Preview so far" : undefined, className: "primary", onClick: showRealtimePreview, disabled: editorDisabled },
                            React.createElement(BuilderActionLabel, { full: "Preview so far", compact: Studio ? "Preview" : "Preview so far" })),
                        React.createElement(Action, { type: "button", variant: Studio ? 'contained' : undefined, className: "publish", onClick: handlePublish, disabled: editorDisabled || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                            React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), compact: builderPublishText(api, publishStage, true, live), busy: publishing })))),
                React.createElement("div", { className: "saas-preview-label" }, "Live preview"),
                React.createElement("div", { className: "saas-preview-workspace" }, !isPreviewMode && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: "Vivaha", previewSrc: previewSrc })),
                React.createElement("div", { className: "saas-publish-bar" },
                    React.createElement("div", { className: "saas-publish-template" },
                        React.createElement("span", { className: "saas-publish-thumb" }),
                        React.createElement("div", null,
                            React.createElement("strong", null, activeTemplate?.name || "Vivaha"),
                            React.createElement("span", null, "Cinematic scroll \u00B7 Mobile optimised \u00B7 WhatsApp sharing"))),
                    React.createElement("button", { type: "button", className: "saas-publish-btn", onClick: handlePublish, disabled: publishing || savingDraft || mediaUploading || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                        React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), busy: publishing })))),
            React.createElement(BuilderPreviewWindow, { open: isPreviewMode, onClose: returnToEditor, activeTemplate: activeTemplate, fallbackName: "Vivaha", previewSrc: previewSrc })));
        return Studio ? React.createElement(Studio.Scope, null, studio) : studio;
    }
    registerTemplateBuilder("vivaha", VivahaBuilder);
})();
