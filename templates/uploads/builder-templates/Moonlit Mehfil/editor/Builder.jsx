(function () {
    const MOONLIT_CONFIG_KEY = "everafter-moonlit-mehfil-config";
    const MOONLIT_BUILDER_TEMPLATE_PATH = TemplateCatalog.get("moonlit-mehfil").builderTemplatePath;
    const MOONLIT_DEFAULT_STORY = [
        { kicker: "How we met", title: "An evening, a lake,\nand a stranger who stayed", copy: "It was supposed to be a quick dinner with mutual friends. Two hours in, {groom} stopped pretending to look at his phone, and {bride} stopped pretending she didn't notice.", mood: "Udaipur · First evening · 2023", image: "assets/cinema/noor-palace-lake.jpg" },
        { kicker: "Falling slowly", title: "A hundred dinners,\none thousand voice notes", copy: "Long walks after long days. Lanterns on the roof, playlists made at 2 a.m., jokes only the two of them understood. Somewhere along the way, every story started with 'we'.", mood: "Together · The early days", image: "assets/cinema/noor-white-aisle.jpg" },
        { kicker: "The yes", title: "Marigolds, a ring,\nand a very long pause", copy: "On the morning of her birthday, in a garden full of yellow flowers, {groom} finally asked the question he'd been carrying for months. {bride} cried first, then laughed, then said yes — twice.", mood: "Spring · The proposal · 2025", image: "assets/cinema/noor-mehendi-marigold.jpg" },
        { kicker: "And now", title: "Two families,\none beautiful night", copy: "Eighteenth of December, under a sky full of lanterns. Everyone we love, in one place, watching us say the only word that matters. This is the story we've been writing all along.", mood: "December 2026 · {venueShort}", image: "assets/cinema/noor-couple-portrait.jpg" },
    ];
    const MOONLIT_DEFAULT_EVENTS = [
        { id: "mehendi", name: "Mehfil-e-Mehendi", date: "2026-12-16", time: "5:30 PM", venue: "Saffron Terrace", desc: "Henna, marigolds, close family, and the first music of the celebration.", image: "assets/cinema/noor-mehendi-marigold.jpg", icon: "❋", mapsLink: "" },
        { id: "sangeet", name: "Shaam-e-Sangeet", date: "2026-12-17", time: "7:30 PM", venue: "Mirror Hall", desc: "A floral stage, candlelight, choreography, and late-night desserts.", image: "assets/cinema/noor-floral-stage.jpg", icon: "♪", mapsLink: "" },
        { id: "nikah", name: "Nikah & Vows", date: "2026-12-18", time: "11:30 AM", venue: "Moon Courtyard", desc: "A serene ceremony framed with white florals and warm aisle light.", image: "assets/cinema/noor-white-aisle.jpg", icon: "☾", mapsLink: "" },
        { id: "daawat", name: "Daawat", date: "2026-12-18", time: "8:00 PM", venue: "Garden Lawns", desc: "Dinner, speeches, and one more dance with the palace glowing behind you.", image: "assets/cinema/noor-palace-lake.jpg", icon: "✦", mapsLink: "" },
    ];
    const MOONLIT_DEFAULT_PHOTOS = [
        "assets/cinema/noor-palace-lake.jpg",
        "assets/cinema/noor-couple-portrait.jpg",
        "assets/cinema/noor-floral-stage.jpg",
        "assets/cinema/noor-mehendi-marigold.jpg",
        "assets/cinema/noor-mehendi-rings.jpg",
        "assets/cinema/noor-candle-detail.jpg",
        "assets/cinema/noor-white-aisle.jpg",
        "assets/cinema/palace-facade-night.jpg",
    ];
    const MOONLIT_DEFAULT_COUPLE = {
        show: true,
        lede: "Our love, told in lanterns and small rituals — quiet mehendi mornings, candlelit aisles, and one long moonlit night that ends in vows.",
        moments: [
            { num: "I", title: "Mehendi", when: "Hands sealed in henna", date: "16 Dec", image: "assets/cinema/noor-mehendi-marigold.jpg" },
            { num: "II", title: "Sangeet", when: "Music, marigolds, midnight", date: "17 Dec", image: "assets/cinema/noor-floral-stage.jpg" },
            { num: "III", title: "Nikah", when: "Vows by candlelight", date: "18 Dec", image: "assets/cinema/noor-white-aisle.jpg" },
            { num: "IV", title: "Together", when: "A night you will remember", date: "18 Dec", image: "assets/cinema/noor-couple-portrait.jpg" },
        ],
        quote: "Of all the eyes that I have known, your eyes are the night I want to keep.",
        cite: "Zoya, to Ayaan",
    };
    const MOONLIT_TABS = window.EverafterEditorFlow.tabs("moonlit-mehfil", [
        { id: "sections", label: "Sections" },
        { id: "essentials", label: "Essentials" },
        { id: "story", label: "Our Story" },
        { id: "events", label: "Celebrations" },
        { id: "couple", label: "Us, Together" },
        { id: "gallery", label: "Photos" },
        { id: "rsvp", label: "RSVP" },
        { id: "music", label: "Music" },
    ]);
    function readMoonlitConfig() { return readBuilderConfig(MOONLIT_CONFIG_KEY); }
    function writeMoonlitConfig(config) { writeBuilderConfig(MOONLIT_CONFIG_KEY, config); }
    function moonlitAutoHashtag(bride, groom) {
        const strip = (s) => (s || "").replace(/[^A-Za-z0-9]+/g, "");
        return "#" + strip(bride) + strip(groom);
    }
    function moonlitBaseDraft(seed = {}, options = {}) {
        const stored = options.ignoreSaved ? null : readMoonlitConfig();
        const saved = options.source || (isLegacyGlobalSeedDraft(stored, "moonlit-mehfil") ? null : stored);
        const source = saved || {};
        const couple = source.couple || {};
        const rsvp = source.rsvp || {};
        const coupleSection = source.coupleSection || {};
        const music = source.music || {};
        const visibility = source.visibility || {};
        const bride = couple.bride ?? "Zoya";
        const groom = couple.groom ?? "Ayaan";
        const auto = moonlitAutoHashtag(bride, groom);
        const rawHashtag = (couple.hashtag || "").trim();
        const isAutoHashtag = !rawHashtag || rawHashtag === auto || rawHashtag === "#ZoyaAyaanNoor";
        return builderNewDraftMusic({
            ...cloneDraft(source),
            couple: {
                bride,
                groom,
                date: couple.date ?? "2026-12-18",
                venue: couple.venue ?? "Noor Mahal Courtyard, Udaipur",
                hashtag: isAutoHashtag ? auto : rawHashtag,
                hashtagCustom: !isAutoHashtag,
                tagline: couple.tagline ?? "An evening sealed in moonlight",
                whatsapp: couple.whatsapp ?? "",
            },
            story: Array.isArray(source.story) ? source.story : MOONLIT_DEFAULT_STORY,
            events: Array.isArray(source.events) ? source.events : MOONLIT_DEFAULT_EVENTS,
            coupleSection: {
                show: coupleSection.show !== false,
                lede: coupleSection.lede ?? MOONLIT_DEFAULT_COUPLE.lede,
                moments: Array.isArray(coupleSection.moments) ? coupleSection.moments : MOONLIT_DEFAULT_COUPLE.moments,
                quote: coupleSection.quote ?? MOONLIT_DEFAULT_COUPLE.quote,
                cite: coupleSection.cite ?? MOONLIT_DEFAULT_COUPLE.cite,
            },
            gallery: { photos: Array.isArray(source.gallery?.photos) ? source.gallery.photos : MOONLIT_DEFAULT_PHOTOS },
            rsvp: {
                heading: rsvp.heading ?? "Will you join the mehfil?",
                subtext: rsvp.subtext ?? "We have saved you a place near the lights, beside the music, and right in the middle of our story.",
                btnText: rsvp.btnText ?? "RSVP on WhatsApp",
                whatsapp: rsvp.whatsapp ?? couple.whatsapp ?? "",
            },
            music: builderMusicConfig(music, { enabled: true, mode: "ambient", src: "", autoplay: false, label: "Ambient mehfil" }),
            visibility: {
                story: visibility.story !== false,
                events: visibility.events !== false,
                couple: visibility.couple !== false && coupleSection.show !== false,
                gallery: visibility.gallery !== false,
                rsvp: visibility.rsvp !== false,
            },
        }, saved);
    }
    function buildMoonlitConfig(draft) {
        const config = cloneDraft(draft);
        config.story = (config.story || []).filter((s) => s.kicker || s.title || s.copy);
        config.events = (config.events || []).filter((e) => e.name || e.date || e.time || e.venue);
        if (config.coupleSection && Array.isArray(config.coupleSection.moments)) {
            config.coupleSection.moments = config.coupleSection.moments.filter((m) => m.title || m.image);
        }
        config.gallery.photos = (config.gallery.photos || []).filter(Boolean);
        config.calendarUrls = buildCalendarUrls(config.couple, config.presentation?.nameOrder?.reversed);
        return config;
    }
    function MoonlitMehfilBuilder({ goTo, t, template, user, openSignIn, projectId, verifiedProject, verifiedOwnerId, recoveredDraft }) {
        const api = useBuilderApi();
        const activeTemplate = template || TemplateCatalog.get("moonlit-mehfil");
        const [draft, setDraft] = React.useState(() => moonlitBaseDraft(t));
        const [activeProjectId, setActiveProjectId] = React.useState(projectId || null);
        const [tab, setTab] = React.useState("opening");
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
        const photoUploads = useBuilderPhotoUploads({ templateId: 'moonlit-mehfil', projectId: activeProjectId || projectId, user });
        const mediaUploading = musicUploading || photoUploads.busy;
        const [saveAfterAuth, setSaveAfterAuth] = React.useState(false);
        const [draftMsg, setDraftMsg] = React.useState("");
        const skipNextAutosaveRef = React.useRef(true);
        const projectLoadPendingRef = React.useRef(false);
        const previewSessionRef = React.useRef(`moonlit-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`);
        const { enterPreview, returnToEditor } = useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode);
        const config = React.useMemo(() => buildMoonlitConfig(draft), [draft]);
        const builderTemplatePath = activeTemplate?.builderTemplatePath || MOONLIT_BUILDER_TEMPLATE_PATH;
        const builderTemplateUrl = resolveWeddingAssetUrl(builderTemplatePath);
        const previewSrc = buildBuilderPreviewSrc(builderTemplateUrl, "moonlit-mehfil", previewVersion, previewSessionRef.current, isPreviewMode ? null : tab);
        useBuilderPreviewPolish([previewSrc, isPreviewMode]);
        useLoadedProjectConfig({
            verifiedProject, verifiedOwnerId, recoveredDraft,
            projectId,
            templateId: "moonlit-mehfil",
            user,
            setActiveProjectId,
            setDraft,
            makeDraft: (source) => moonlitBaseDraft(t, { source }),
            writeConfig: writeMoonlitConfig,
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
            templateId: "moonlit-mehfil",
            writeConfig: writeMoonlitConfig,
            setPreviewVersion,
            setSavedAt,
            skipNextRef: skipNextAutosaveRef,
            loadPendingRef: projectLoadPendingRef,
        });
        const update = (path, value) => setDraft((current) => setDeepDraft(current, path, value));
        const updateCoupleName = (key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.couple[key] = value;
            if (!next.couple.hashtagCustom) {
                next.couple.hashtag = moonlitAutoHashtag(next.couple.bride, next.couple.groom);
            }
            return next;
        });
        const updateHashtag = (value) => setDraft((current) => {
            const next = cloneDraft(current);
            const trimmed = (value || "").trim();
            const auto = moonlitAutoHashtag(next.couple.bride, next.couple.groom);
            next.couple.hashtag = trimmed || auto;
            next.couple.hashtagCustom = !!trimmed && trimmed !== auto;
            return next;
        });
        const updateStory = (index, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.story[index][key] = value;
            return next;
        });
        const updateMoment = (index, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.coupleSection.moments[index][key] = value;
            return next;
        });
        const addMoment = () => setDraft((current) => {
            if ((current.coupleSection.moments || []).length >= 20)
                return current;
            const next = cloneDraft(current);
            const romanFor = ["I", "II", "III", "IV", "V", "VI", "VII", "VIII"];
            next.coupleSection.moments.push({
                num: romanFor[next.coupleSection.moments.length] || "·",
                title: "New chapter",
                when: "",
                date: "",
                image: ""
            });
            return next;
        });
        const removeMoment = (index) => setDraft((current) => {
            if ((current.coupleSection.moments || []).length === 0)
                return current;
            const next = cloneDraft(current);
            next.coupleSection.moments.splice(index, 1);
            return next;
        });
        const updateEvent = (index, key, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.events[index][key] = value;
            return next;
        });
        const addEvent = () => setDraft((current) => ({
            ...cloneDraft(current),
            events: [...current.events, { id: `event-${Date.now()}`, name: "New ceremony", date: current.couple.date, time: "6:00 PM", venue: "", desc: "", image: "", icon: "✦", mapsLink: "" }],
        }));
        const removeEvent = (index) => setDraft((current) => {
            const next = cloneDraft(current);
            next.events.splice(index, 1);
            return next;
        });
        const updatePhoto = (index, value) => setDraft((current) => {
            const next = cloneDraft(current);
            next.gallery.photos[index] = value;
            return next;
        });
        const addPhoto = () => setDraft((current) => {
            if ((current.gallery.photos || []).length >= 20)
                return current;
            const next = cloneDraft(current);
            next.gallery.photos.push("");
            return next;
        });
        const removePhoto = (index) => setDraft((current) => {
            if (!(current.gallery.photos || []).length)
                return current;
            const next = cloneDraft(current);
            next.gallery.photos.splice(index, 1);
            return next;
        });
        const saveNow = () => {
            writeMoonlitConfig(config);
            setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
            setPreviewVersion((v) => v + 1);
        };
        const persistDraft = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setSavingDraft(true);
            setDraftMsg("");
            const res = await runSaveDraft({ api, templateId: "moonlit-mehfil", config, writeConfig: writeMoonlitConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
                window.localStorage.removeItem(builderDraftKey(MOONLIT_CONFIG_KEY));
            }
            catch (_) { }
            setDraft({ ...moonlitBaseDraft(t, { ignoreSaved: true }), presentation: {} });
            setTab("opening");
            setIsPreviewMode(false);
            setPreviewVersion((v) => v + 1);
        };
        const publishNow = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setPublishing(true);
            const res = await runPublish({ api, onProgress: message => setPublishing(message || true), templateId: "moonlit-mehfil", config, writeConfig: writeMoonlitConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
        const templateName = activeTemplate?.name || "Moonlit Mehfil";
        const changeDesign = () => goTo("builder", { projectId: null });
        const designAction = api.isAdminEditor ? 'Administration' : 'Change design';
        const editorDisabled = savingDraft || publishing || mediaUploading;
        const studio = (React.createElement("div", { className: 'saas-template-builder' + (Studio ? ' ea-wedding-studio' : ''), "data-ea-template": Studio ? 'moonlit-mehfil' : undefined },
            shareSlug && React.createElement(ShareModal, { slug: shareSlug, projectId: activeProjectId || projectId, onClose: () => setShareSlug(null) }),
            React.createElement("aside", { className: "saas-builder-side" },
                Studio ? React.createElement(React.Fragment, null,
                    React.createElement(Studio.Identity, { title: templateName, templateId: "moonlit-mehfil", actionLabel: designAction, onAction: changeDesign, disabled: editorDisabled }),
                    React.createElement(Studio.Navigator, { tabs: MOONLIT_TABS, value: tab, onChange: setTab, disabled: editorDisabled, label: "Editing section" })) : React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "saas-template-switch" },
                        React.createElement("div", null,
                            React.createElement("span", null, "Template"),
                            React.createElement("strong", null, templateName)),
                        React.createElement("button", { type: "button", onClick: changeDesign }, designAction)),
                    React.createElement("label", { className: "builder-section-picker" },
                        React.createElement("span", null, "Editing section"),
                        React.createElement("select", { disabled: photoUploads.busy, value: tab, onChange: event => setTab(event.target.value) }, MOONLIT_TABS.map((item, index) => React.createElement("option", { key: item.id, value: item.id },
                            String(index + 1).padStart(2, "0"),
                            " \u00B7 ",
                            item.label)))),
                    React.createElement("nav", { className: "saas-builder-tabs", "aria-label": "Builder sections" }, MOONLIT_TABS.map(item => React.createElement("button", { key: item.id, disabled: photoUploads.busy, "aria-current": tab === item.id ? 'step' : undefined, className: tab === item.id ? 'active' : '', onClick: () => setTab(item.id) }, item.label)))),
                React.createElement(InvitationCustomization, { templateId: "moonlit-mehfil", tab: tab, tabs: MOONLIT_TABS, onSectionChange: setTab, draft: draft, previewConfig: config, setDraft: setDraft, uploadScope: photoUploads, disabled: savingDraft || publishing || mediaUploading }),
                React.createElement("fieldset", { className: "saas-builder-form", disabled: mediaUploading || savingDraft || publishing, style: { border: 0, margin: 0, minWidth: 0 } },
                    React.createElement(BuilderOpeningStage, { templateId: "moonlit-mehfil", tab: tab, draft: draft, onChange: setDraft }),
                    React.createElement(TemplateSectionsPanel, { sections: window.EverafterLegacyOptions.definitions("moonlit-mehfil", draft), value: draft.sections, onChange: sections => setDraft(current => window.EverafterLegacyOptions.prepare({ ...current, sections }, "moonlit-mehfil")) }),
                    tab === "essentials" && (React.createElement(BuilderPanel, { icon: "o", title: "The couple", hint: "The first page shows your names, date and tagline." },
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Bride's name", value: draft.couple.bride, onChange: (v) => updateCoupleName("bride", v) }),
                            React.createElement(BuildField, { label: "Groom's name", value: draft.couple.groom, onChange: (v) => updateCoupleName("groom", v) })),
                        React.createElement(BuilderNameOrder, { templateId: "moonlit-mehfil", draft: draft, setDraft: setDraft, disabled: savingDraft || publishing || mediaUploading }),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Wedding date", type: "date", value: draft.couple.date, onChange: (v) => update(["couple", "date"], v) }),
                            React.createElement(BuildField, { label: "Venue", value: draft.couple.venue, onChange: (v) => update(["couple", "venue"], v) })),
                        React.createElement(BuildField, { label: "Tagline", value: draft.couple.tagline, onChange: (v) => update(["couple", "tagline"], v), placeholder: "An evening sealed in moonlight" }),
                        React.createElement(BuildField, { label: draft.couple.hashtagCustom ? "Wedding hashtag (custom)" : "Wedding hashtag (auto from names — type to override)", value: draft.couple.hashtag, onChange: updateHashtag, placeholder: moonlitAutoHashtag(draft.couple.bride, draft.couple.groom) }),
                        React.createElement(BuildField, { label: "WhatsApp number", value: draft.couple.whatsapp, onChange: (v) => update(["couple", "whatsapp"], v), placeholder: "+91 98765 43210" }))),
                    tab === "story" && (React.createElement(BuilderPanel, { icon: "s", title: "Our Story", hint: "Four love-story moments: how you met, falling slowly, the yes, and now. Each renders as a scroll-driven scene." },
                        React.createElement(BuildToggle, { label: "Show this section", checked: draft.visibility.story, onChange: (v) => update(["visibility", "story"], v) }),
                        draft.story.map((scene, index) => (React.createElement("div", { className: "builder-repeat", key: index },
                            React.createElement("div", { className: "builder-repeat-head" },
                                React.createElement("strong", null, scene.kicker || `Moment ${index + 1}`)),
                            React.createElement(BuildField, { label: "Tag (e.g. How we met)", value: scene.kicker, onChange: (v) => updateStory(index, "kicker", v) }),
                            React.createElement(BuildField, { label: "Title", value: scene.title, onChange: (v) => updateStory(index, "title", v), multi: true, rows: 2, placeholder: "Use a newline to break the title into two lines" }),
                            React.createElement(BuildField, { label: "Story", value: scene.copy, onChange: (v) => updateStory(index, "copy", v), multi: true, rows: 4 }),
                            React.createElement(BuildField, { label: "Mood line", value: scene.mood, onChange: (v) => updateStory(index, "mood", v), placeholder: "Udaipur \u00B7 First evening \u00B7 2023" }),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: scene.image, onChange: (v) => updateStory(index, "image", v), placeholder: "assets/cinema/..." })))))),
                    tab === "events" && (React.createElement(BuilderPanel, { icon: "e", title: "Celebrations", hint: "Each event becomes a tab in the Celebrations section. The photo path renders as the background image for that night." },
                        React.createElement(BuildToggle, { label: "Show this section", checked: draft.visibility.events, onChange: (v) => update(["visibility", "events"], v) }),
                        draft.events.map((event, index) => (React.createElement("div", { className: "builder-repeat", key: event.id || index },
                            React.createElement("div", { className: "builder-repeat-head" },
                                React.createElement("strong", null, event.name || `Event ${index + 1}`),
                                React.createElement("button", { onClick: () => removeEvent(index), "aria-label": "Remove event" }, "Remove")),
                            React.createElement(BuildField, { label: "Event name", value: event.name, onChange: (v) => updateEvent(index, "name", v) }),
                            React.createElement(LegacyCeremonyOrdering, { index: index, count: draft.events.length, disabled: editorDisabled, setDraft: setDraft }),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "Date", type: "date", value: event.date, onChange: (v) => updateEvent(index, "date", v) }),
                                React.createElement(BuildField, { label: "Time", value: event.time, onChange: (v) => updateEvent(index, "time", v) })),
                            React.createElement(BuildField, { label: "Venue", value: event.venue, onChange: (v) => updateEvent(index, "venue", v) }),
                            React.createElement(BuildField, { label: "Description", value: event.desc, onChange: (v) => updateEvent(index, "desc", v), multi: true }),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: event.image, onChange: (v) => updateEvent(index, "image", v), placeholder: "assets/cinema/your-photo.jpg" }),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "Icon (single character)", value: event.icon, onChange: (v) => updateEvent(index, "icon", v), placeholder: "\u274B / \u266A / \u263E / \u2726" }),
                                React.createElement(BuildField, { label: "Map link (optional)", value: event.mapsLink, onChange: (v) => updateEvent(index, "mapsLink", v), placeholder: "https://maps.google.com/..." }))))),
                        React.createElement("button", { className: "builder-add-btn", onClick: addEvent }, "Add ceremony"))),
                    tab === "couple" && (React.createElement(BuilderPanel, { icon: "u", title: "Us, Together", hint: "Add up to 20 moments with an optional photograph and your own words." },
                        React.createElement(BuildToggle, { label: "Show this section", checked: draft.visibility.couple, onChange: (v) => update(["visibility", "couple"], v) }),
                        React.createElement(BuildField, { label: "Section lede", value: draft.coupleSection.lede, onChange: (v) => update(["coupleSection", "lede"], v), multi: true, rows: 3 }),
                        draft.coupleSection.moments.map((moment, index) => (React.createElement(BuilderPhotoDisclosure, { key: index, label: `Moment ${index + 1}`, value: moment.image, caption: moment.title },
                            React.createElement("div", { className: "builder-repeat-head" }, draft.coupleSection.moments.length > 0 && (React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                    removeMoment(index); } }, "Remove moment"))),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "Number (I / II / III\u2026)", value: moment.num, onChange: (v) => updateMoment(index, "num", v) }),
                                React.createElement(BuildField, { label: "Title (Mehendi / Sangeet\u2026)", value: moment.title, onChange: (v) => updateMoment(index, "title", v) })),
                            React.createElement(BuildField, { label: "One-line description (the 'when' phrase)", value: moment.when, onChange: (v) => updateMoment(index, "when", v), placeholder: "Hands sealed in henna" }),
                            React.createElement(BuildField, { label: "Date label", value: moment.date, onChange: (v) => updateMoment(index, "date", v), placeholder: "16 Dec" }),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: moment.image, onChange: (v) => updateMoment(index, "image", v), placeholder: "assets/cinema/your-photo.jpg" })))),
                        draft.coupleSection.moments.length < 20 && (React.createElement("button", { className: "builder-add-btn", onClick: addMoment },
                            "Add chapter (",
                            draft.coupleSection.moments.length,
                            " / 20)")),
                        React.createElement(BuildField, { label: "Closing love quote", value: draft.coupleSection.quote, onChange: (v) => update(["coupleSection", "quote"], v), multi: true, rows: 3 }),
                        React.createElement(BuildField, { label: "Quote attribution", value: draft.coupleSection.cite, onChange: (v) => update(["coupleSection", "cite"], v), placeholder: "Zoya, to Ayaan" }))),
                    tab === "gallery" && (React.createElement(BuilderPanel, { icon: "g", title: "Photos", hint: "Upload photos from your device or paste a URL. Empty slots are skipped. Add up to 20." },
                        React.createElement(BuildToggle, { label: "Show this section", checked: draft.visibility.gallery, onChange: (v) => update(["visibility", "gallery"], v) }),
                        draft.gallery.photos.map((photo, index) => (React.createElement(BuilderPhotoDisclosure, { key: index, label: `Photograph ${index + 1}`, value: photo || "" },
                            React.createElement("div", { className: "builder-repeat-head" }, draft.gallery.photos.length > 0 && (React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                    removePhoto(index); } }, "Remove photograph"))),
                            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: photo || "", onChange: (v) => updatePhoto(index, v), placeholder: "assets/cinema/your-photo.jpg" })))),
                        draft.gallery.photos.length < 20 && (React.createElement("button", { className: "builder-add-btn", onClick: addPhoto },
                            "Add photo (",
                            draft.gallery.photos.length,
                            " / 20)")))),
                    tab === "rsvp" && (React.createElement(BuilderPanel, { icon: "r", title: "RSVP", hint: "The closing 'Will you join the mehfil?' card." },
                        React.createElement(BuildToggle, { label: "Show this section", checked: draft.visibility.rsvp, onChange: (v) => update(["visibility", "rsvp"], v) }),
                        React.createElement(BuildField, { label: "Heading", value: draft.rsvp.heading, onChange: (v) => update(["rsvp", "heading"], v) }),
                        React.createElement(BuildField, { label: "Subtext", value: draft.rsvp.subtext, onChange: (v) => update(["rsvp", "subtext"], v), multi: true, rows: 4 }),
                        React.createElement(BuildField, { label: "Button text", value: draft.rsvp.btnText, onChange: (v) => update(["rsvp", "btnText"], v) }),
                        React.createElement(BuildField, { label: "WhatsApp number", value: draft.rsvp.whatsapp, onChange: (v) => update(["rsvp", "whatsapp"], v) }))),
                    React.createElement("div", { hidden: tab !== "music" },
                        React.createElement(BuilderPanel, { icon: "a", title: "Music" },
                            React.createElement(MusicUploadPanel, { value: draft.music, nativeMusic: moonlitBaseDraft({}, { ignoreSaved: true }).music, templateId: "moonlit-mehfil", projectId: activeProjectId || projectId, scopeKey: projectId || 'new', user: user, disabled: savingDraft || publishing || photoUploads.busy, onChange: value => update(["music"], value), onBusyChange: setMusicUploading, openSignIn: openSignIn, active: tab === "music" })))),
                React.createElement(BuilderProgressActions, { tabs: MOONLIT_TABS, tab: tab, onTabChange: setTab, onPreview: showRealtimePreview, disabled: editorDisabled, hidePreview: Boolean(Studio) })),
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
                React.createElement("div", { className: "saas-preview-workspace" }, !isPreviewMode && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: "Moonlit Mehfil", previewSrc: previewSrc })),
                React.createElement("div", { className: "saas-publish-bar" },
                    React.createElement("div", { className: "saas-publish-template" },
                        React.createElement("span", { className: "saas-publish-thumb" }),
                        React.createElement("div", null,
                            React.createElement("strong", null, activeTemplate?.name || "Moonlit Mehfil"),
                            React.createElement("span", null, "Cinematic scroll \u00B7 Mobile optimised \u00B7 WhatsApp sharing"))),
                    React.createElement("button", { type: "button", className: "saas-publish-btn", onClick: handlePublish, disabled: publishing || savingDraft || mediaUploading || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                        React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), busy: publishing })))),
            React.createElement(BuilderPreviewWindow, { open: isPreviewMode, onClose: returnToEditor, activeTemplate: activeTemplate, fallbackName: "Moonlit Mehfil", previewSrc: previewSrc })));
        return Studio ? React.createElement(Studio.Scope, null, studio) : studio;
    }
    registerTemplateBuilder("moonlit-mehfil", MoonlitMehfilBuilder);
})();
