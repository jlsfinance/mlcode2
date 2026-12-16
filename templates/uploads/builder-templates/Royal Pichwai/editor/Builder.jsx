(function () {
    const TEMPLATE09_CONFIG_KEY = "everafter-template09-config";
    const TEMPLATE09_BUILDER_TEMPLATE_PATH = TemplateCatalog.get("royal-pichwai").builderTemplatePath;
    const TEMPLATE09_BUILDER_ASSET_ROOT = builderAppPath("/wedding-invitations/uploads/builder-templates/Royal Pichwai");
    const TEMPLATE09_DEFAULT_EVENTS = [
        { id: "mehendi", icon: "mehendi", name: "Mehendi Baithak", date: "2026-12-12", time: "4:30 PM", venue: "Neem Garden", desc: "Botanical greens and soft golds", mapsLink: "https://www.google.com/maps/search/?api=1&query=Peacock+Garden+Haveli+Jaipur" },
        { id: "haldi", icon: "haldi", name: "Haldi", date: "2026-12-13", time: "10:30 AM", venue: "Sunlit Aangan", desc: "Turmeric, ivory and marigold tones", mapsLink: "https://www.google.com/maps/search/?api=1&query=Peacock+Garden+Haveli+Jaipur" },
        { id: "sangeet", icon: "sangeet", name: "Sangeet Soiree", date: "2026-12-13", time: "7:45 PM", venue: "Mirror Courtyard", desc: "Music, stories and a little drama", mapsLink: "https://www.google.com/maps/search/?api=1&query=Peacock+Garden+Haveli+Jaipur" },
        { id: "shaadi", icon: "shaadi", name: "Shaadi", date: "2026-12-14", time: "9:45 AM", venue: "Peacock Mandap", desc: "Traditional attire in jewel tones", mapsLink: "https://www.google.com/maps/search/?api=1&query=Peacock+Garden+Haveli+Jaipur" },
        { id: "reception", icon: "reception", name: "Reception", date: "2026-12-14", time: "8:00 PM", venue: "Moonlit Lawn", desc: "Dinner, blessings and dancing", mapsLink: "https://www.google.com/maps/search/?api=1&query=Peacock+Garden+Haveli+Jaipur" },
        { id: "vidaai", icon: "vidaai", name: "Vidaai", date: "2026-12-15", time: "9:00 AM", venue: "Haveli Gate", desc: "A gentle farewell with family", mapsLink: "https://www.google.com/maps/search/?api=1&query=Peacock+Garden+Haveli+Jaipur" },
    ];
    const TEMPLATE09_LEGACY_EVENTS = [
        { id: "mehendi", icon: "mehendi", name: "Mehendi", date: "2026-12-11", time: "4:00 PM", venue: "Lotus Courtyard", desc: "Greens and florals encouraged.", mapsLink: "" },
        { id: "haldi", icon: "haldi", name: "Haldi", date: "2026-12-12", time: "10:00 AM", venue: "Poolside Courtyard", desc: "Yellow and ivory tones.", mapsLink: "" },
        { id: "sangeet", icon: "sangeet", name: "Sangeet", date: "2026-12-12", time: "7:30 PM", venue: "Royal Ballroom", desc: "Music, performances, and dancing.", mapsLink: "" },
        { id: "shaadi", icon: "shaadi", name: "Shaadi", date: "2026-12-14", time: "9:45 AM", venue: "Lake Mandap", desc: "Traditional Indian attire.", mapsLink: "" },
        { id: "reception", icon: "reception", name: "Reception", date: "2026-12-14", time: "7:30 PM", venue: "Palace Lawns", desc: "Candlelit dinner and celebration.", mapsLink: "" },
    ];
    const TEMPLATE09_EVENT_ICON_OPTIONS = [
        { value: "mehendi", label: "Mehendi", src: `${TEMPLATE09_BUILDER_ASSET_ROOT}/assets/event/pn-evt-ico-mehendi-x-v01.webp` },
        { value: "haldi", label: "Haldi", src: `${TEMPLATE09_BUILDER_ASSET_ROOT}/assets/event/pn-evt-ico-haldi-x-v01.webp` },
        { value: "sangeet", label: "Sangeet", src: `${TEMPLATE09_BUILDER_ASSET_ROOT}/assets/event/pn-evt-ico-sangeet-x-v01.webp` },
        { value: "shaadi", label: "Shaadi", src: `${TEMPLATE09_BUILDER_ASSET_ROOT}/assets/event/pn-evt-ico-shaadi-x-v01.webp` },
        { value: "reception", label: "Reception", src: `${TEMPLATE09_BUILDER_ASSET_ROOT}/assets/event/pn-evt-ico-reception-x-v01.webp` },
        { value: "vidaai", label: "Vidaai", src: `${TEMPLATE09_BUILDER_ASSET_ROOT}/assets/event/pn-evt-ico-vidaai-x-v01.webp` },
    ];
    const TEMPLATE09_DEFAULT_PHOTOS = [
        "assets/Demo/Arch_Demo2.png",
        "assets/Demo/Arch_demo.png",
        "assets/Demo/landscape_demo.png",
        "assets/Demo/hero-arch_demo.png",
    ];
    const TEMPLATE09_DEFAULT_THINGS = [
        { id: "dress-code", label: "Dress Code", value: "Festive Indian elegance in emerald, ivory, saffron, peacock blue, and gold." },
        { id: "venue", label: "Venue", value: "All ceremonies are inside the garden wing and courtyard." },
        { id: "stay-options", label: "Stay Options", value: "A small room block is reserved nearby. Please confirm travel plans early." },
        { id: "hashtag", label: "Wedding Hashtag", value: "Share your favourite moments with #AanyaRohanRaag." },
    ];
    const TEMPLATE09_TABS = window.EverafterEditorFlow.tabs("royal-pichwai", [
        { id: "sections", label: "Sections" },
        { id: "essentials", label: "Essentials" },
        { id: "invitation", label: "Invitation" },
        { id: "events", label: "Events" },
        { id: "story", label: "Story" },
        { id: "gallery", label: "Gallery" },
        { id: "info", label: "Info" },
        { id: "rsvp", label: "RSVP" },
        { id: "music", label: "Music" },
    ]);
    function template09BaseDraft(seed = {}, options = {}) {
        const stored = options.ignoreSaved ? null : readTemplate09Config();
        const saved = options.source || (isLegacyGlobalSeedDraft(stored, "royal-pichwai") ? null : stored);
        const source = saved || {};
        const couple = source.couple || {};
        const invite = source.invite || {};
        const story = source.story || {};
        const gallery = source.gallery || {};
        const rsvp = source.rsvp || {};
        const music = source.music || {};
        const closing = source.closing || {};
        return builderNewDraftMusic({
            ...cloneDraft(source),
            couple: {
                bride: couple.bride ?? "Aanya",
                groom: couple.groom ?? "Rohan",
                date: couple.date ?? "2026-12-14",
                venue: couple.venue ?? "Peacock Garden Haveli, Jaipur",
                whatsapp: couple.whatsapp ?? "",
                hashtag: couple.hashtag ?? "#AanyaRohanRaag",
            },
            invite: {
                show: invite.show !== false,
                blessing: invite.blessing ?? "With the blessings of the divine and the love of our families",
                parentsOrder: invite.parentsOrder ?? "bride_first",
                brideFather: invite.brideFather ?? "Mr. Dev Malhotra",
                brideMother: invite.brideMother ?? "Mrs. Naina Malhotra",
                groomFather: invite.groomFather ?? "Mr. Vikram Mehta",
                groomMother: invite.groomMother ?? "Mrs. Leela Mehta",
                showGrandparents: Boolean(invite.showGrandparents),
                brideGF: invite.brideGF ?? "",
                brideGM: invite.brideGM ?? "",
                groomGF: invite.groomGF ?? "",
                groomGM: invite.groomGM ?? "",
            },
            events: Array.isArray(source.events) && !isLegacyTemplate09Events(source.events)
                ? source.events
                : TEMPLATE09_DEFAULT_EVENTS,
            story: {
                show: story.show !== false,
                storyMode: story.storyMode ?? "story",
                storyText: story.storyText ?? "They first met over a shared cup of masala chai after a music rehearsal in Jaipur. One quiet walk through the old city became many, and somewhere between sunrise ragas, family dinners, and an almost-forgotten umbrella, they found home in each other.",
                tags: Array.isArray(story.tags) ? story.tags : ["chai at sunrise", "old city walks", "music always"],
            },
            gallery: {
                show: gallery.show !== false,
                layout: gallery.layout ?? "4",
                photos: Array.isArray(gallery.photos) ? gallery.photos : TEMPLATE09_DEFAULT_PHOTOS,
            },
            thingsToKnow: Array.isArray(source.thingsToKnow) ? source.thingsToKnow : TEMPLATE09_DEFAULT_THINGS,
            rsvp: {
                show: rsvp.show !== false,
                mode: rsvp.mode ?? "whatsapp",
                heading: rsvp.heading ?? "Celebrate with us?",
                subtext: rsvp.subtext ?? "We have kept a place for you beside the lamps, the music, and the people who made this story possible. Come mark the beginning with us.",
                btnText: rsvp.btnText ?? "Confirm your wishes",
                whatsapp: rsvp.whatsapp ?? couple.whatsapp ?? "",
                form_url: rsvp.form_url ?? "",
            },
            music: builderMusicConfig(music, { enabled: false, src: music.source === "template" ? builderAppPath("/wedding-invitations/uploads/builder-templates/Royal%20Pichwai/assets/song/romantic-lofi-vibedepot.mp3") : "assets/song/romantic-lofi-vibedepot.mp3", name: "Romantic Lofi" }),
            closing: {
                show: closing.show !== false,
                line: closing.line ?? "Your blessings make the evening whole.",
            },
        }, saved, 'royal-pichwai');
    }
    function readTemplate09Config() { return readBuilderConfig(TEMPLATE09_CONFIG_KEY); }
    function writeTemplate09Config(config) { writeBuilderConfig(TEMPLATE09_CONFIG_KEY, config); }
    function isLegacyTemplate09Events(events) {
        if (!Array.isArray(events) || events.length !== TEMPLATE09_LEGACY_EVENTS.length)
            return false;
        return TEMPLATE09_LEGACY_EVENTS.every((legacy, index) => {
            const event = events[index] || {};
            return ["id", "name", "date", "time", "venue", "desc"].every((key) => String(event[key] || "") === String(legacy[key] || ""));
        });
    }
    function buildTemplate09Config(draft) {
        const config = cloneDraft(draft);
        config.events = Array.isArray(config.events)
            ? config.events.filter((event) => event.name || event.date || event.time || event.venue)
            : [];
        config.gallery.photos = (config.gallery.photos || []).filter(Boolean);
        config.thingsToKnow = Array.isArray(config.thingsToKnow)
            ? config.thingsToKnow.filter((item) => item.label || item.value)
            : [];
        config.calendarUrls = buildCalendarUrls(config.couple, config.presentation?.nameOrder?.reversed);
        return config;
    }
    function template09DisplayDate(iso) {
        if (!iso)
            return "";
        const [y, m, d] = iso.split("-");
        const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
        return `${Number(d)} ${months[Number(m) - 1] || ""} ${y}`;
    }
    function RoyalPichwaiBuilder({ goTo, t, template, user, openSignIn, projectId, verifiedProject, verifiedOwnerId, recoveredDraft }) {
        const api = useBuilderApi();
        const activeTemplate = template || TemplateCatalog.get("royal-pichwai");
        const [draft, setDraft] = React.useState(() => template09BaseDraft(t));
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
        const photoUploads = useBuilderPhotoUploads({ templateId: 'royal-pichwai', projectId: activeProjectId || projectId, user });
        const mediaUploading = musicUploading || photoUploads.busy;
        const [saveAfterAuth, setSaveAfterAuth] = React.useState(false);
        const [draftMsg, setDraftMsg] = React.useState("");
        const skipNextAutosaveRef = React.useRef(true);
        const projectLoadPendingRef = React.useRef(false);
        const previewSessionRef = React.useRef(`royal-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`);
        const { enterPreview, returnToEditor } = useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode);
        const config = React.useMemo(() => buildTemplate09Config(draft), [draft]);
        const builderTemplatePath = activeTemplate?.builderTemplatePath || TEMPLATE09_BUILDER_TEMPLATE_PATH;
        const builderTemplateUrl = resolveWeddingAssetUrl(builderTemplatePath);
        const previewSrc = buildBuilderPreviewSrc(builderTemplateUrl, "royal-pichwai", previewVersion, previewSessionRef.current, isPreviewMode ? null : tab);
        useBuilderPreviewPolish([previewSrc, isPreviewMode]);
        useLoadedProjectConfig({
            verifiedProject, verifiedOwnerId, recoveredDraft,
            projectId,
            templateId: "royal-pichwai",
            user,
            setActiveProjectId,
            setDraft,
            makeDraft: (source) => template09BaseDraft(t, { source }),
            writeConfig: writeTemplate09Config,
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
            templateId: "royal-pichwai",
            writeConfig: writeTemplate09Config,
            setPreviewVersion,
            setSavedAt,
            skipNextRef: skipNextAutosaveRef,
            loadPendingRef: projectLoadPendingRef,
        });
        const update = (path, value) => setDraft((current) => setDeepDraft(current, path, value));
        const updateEvent = (index, key, value) => {
            setDraft((current) => {
                const next = cloneDraft(current);
                next.events[index][key] = value;
                return next;
            });
        };
        const addEvent = () => {
            setDraft((current) => ({
                ...cloneDraft(current),
                events: [...current.events, { id: `event-${Date.now()}`, icon: "shaadi", name: "New Ceremony", date: current.couple.date, time: "6:00 PM", venue: "", desc: "", mapsLink: "" }],
            }));
        };
        const removeEvent = (index) => {
            setDraft((current) => {
                const next = cloneDraft(current);
                next.events.splice(index, 1);
                return next;
            });
        };
        const updatePhoto = (index, value) => {
            setDraft((current) => {
                const next = cloneDraft(current);
                next.gallery.photos[index] = value;
                return next;
            });
        };
        const updateThing = (index, key, value) => {
            setDraft((current) => {
                const next = cloneDraft(current);
                next.thingsToKnow[index][key] = value;
                return next;
            });
        };
        const addThing = () => {
            setDraft((current) => ({
                ...cloneDraft(current),
                thingsToKnow: [...current.thingsToKnow, { id: `note-${Date.now()}`, label: "Guest Note", value: "" }],
            }));
        };
        const removeThing = (index) => {
            setDraft((current) => {
                const next = cloneDraft(current);
                next.thingsToKnow.splice(index, 1);
                return next;
            });
        };
        const saveNow = () => {
            writeTemplate09Config(config);
            setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
            setPreviewVersion((v) => v + 1);
        };
        const persistDraft = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setSavingDraft(true);
            setDraftMsg("");
            const res = await runSaveDraft({ api, templateId: "royal-pichwai", config, writeConfig: writeTemplate09Config, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
        const showRealtimePreview = (event) => {
            writeTemplate09Config(config);
            setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
            setPreviewVersion((v) => v + 1);
            enterPreview(event);
        };
        const resetDemo = () => {
            if (photoUploads.pending())
                return;
            if (!window.confirm("Reset this design to its sample details? Your current changes will be replaced." + (activeProjectId ? " Your saved invitation will also update." : "")))
                return;
            try {
                window.localStorage.removeItem(builderDraftKey(TEMPLATE09_CONFIG_KEY));
            }
            catch (_) { }
            setDraft({ ...template09BaseDraft(t, { ignoreSaved: true }), presentation: {} });
            setTab("opening");
            setIsPreviewMode(false);
            setPreviewVersion((v) => v + 1);
        };
        const publishNow = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setPublishing(true);
            const res = await runPublish({ api, onProgress: message => setPublishing(message || true), templateId: "royal-pichwai", config, writeConfig: writeTemplate09Config, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
        const templateName = activeTemplate?.name || "Royal Pichwai";
        const changeDesign = () => goTo("builder", { projectId: null });
        const designAction = api.isAdminEditor ? 'Administration' : 'Change design';
        const editorDisabled = savingDraft || publishing || mediaUploading;
        const studio = (React.createElement("div", { className: 'saas-template-builder' + (Studio ? ' ea-wedding-studio' : ''), "data-ea-template": Studio ? 'royal-pichwai' : undefined },
            shareSlug && React.createElement(ShareModal, { slug: shareSlug, projectId: activeProjectId || projectId, onClose: () => setShareSlug(null) }),
            React.createElement("aside", { className: "saas-builder-side" },
                Studio ? React.createElement(React.Fragment, null,
                    React.createElement(Studio.Identity, { title: templateName, templateId: "royal-pichwai", actionLabel: designAction, onAction: changeDesign, disabled: editorDisabled }),
                    React.createElement(Studio.Navigator, { tabs: TEMPLATE09_TABS, value: tab, onChange: setTab, disabled: editorDisabled, label: "Editing section" })) : React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "saas-template-switch" },
                        React.createElement("div", null,
                            React.createElement("span", null, "Template"),
                            React.createElement("strong", null, templateName)),
                        React.createElement("button", { type: "button", onClick: changeDesign }, designAction)),
                    React.createElement("label", { className: "builder-section-picker" },
                        React.createElement("span", null, "Editing section"),
                        React.createElement("select", { disabled: photoUploads.busy, value: tab, onChange: event => setTab(event.target.value) }, TEMPLATE09_TABS.map((item, index) => React.createElement("option", { key: item.id, value: item.id },
                            String(index + 1).padStart(2, "0"),
                            " \u00B7 ",
                            item.label)))),
                    React.createElement("nav", { className: "saas-builder-tabs", "aria-label": "Builder sections" }, TEMPLATE09_TABS.map(item => React.createElement("button", { key: item.id, disabled: photoUploads.busy, "aria-current": tab === item.id ? 'step' : undefined, className: tab === item.id ? 'active' : '', onClick: () => setTab(item.id) }, item.label)))),
                React.createElement(InvitationCustomization, { templateId: "royal-pichwai", tab: tab, tabs: TEMPLATE09_TABS, onSectionChange: setTab, draft: draft, previewConfig: config, setDraft: setDraft, uploadScope: photoUploads, disabled: editorDisabled }),
                React.createElement("fieldset", { className: "saas-builder-form", disabled: mediaUploading || savingDraft || publishing, style: { border: 0, margin: 0, minWidth: 0 } },
                    React.createElement(BuilderOpeningStage, { templateId: "royal-pichwai", tab: tab, draft: draft, onChange: setDraft }),
                    React.createElement(TemplateSectionsPanel, { sections: window.EverafterLegacyOptions.definitions("royal-pichwai", draft), value: draft.sections, onChange: sections => setDraft(current => window.EverafterLegacyOptions.prepare({ ...current, sections }, "royal-pichwai")) }),
                    tab === "essentials" && (React.createElement(BuilderPanel, { icon: "o", title: "The couple", hint: "The opening, invitation and closing use these names." },
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Bride's name", value: draft.couple.bride, onChange: (v) => update(["couple", "bride"], v) }),
                            React.createElement(BuildField, { label: "Groom's name", value: draft.couple.groom, onChange: (v) => update(["couple", "groom"], v) })),
                        React.createElement(BuilderNameOrder, { templateId: "royal-pichwai", draft: draft, setDraft: setDraft, disabled: editorDisabled }),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Wedding date", type: "date", value: draft.couple.date, onChange: (v) => update(["couple", "date"], v) }),
                            React.createElement(BuildField, { label: "Venue", value: draft.couple.venue, onChange: (v) => update(["couple", "venue"], v) })),
                        React.createElement(BuildField, { label: "WhatsApp number", value: draft.couple.whatsapp, onChange: (v) => update(["couple", "whatsapp"], v), placeholder: "+91 98765 43210" }),
                        React.createElement(BuildField, { label: "Wedding hashtag", value: draft.couple.hashtag, onChange: (v) => update(["couple", "hashtag"], v) }))),
                    tab === "invitation" && (React.createElement(BuilderPanel, { icon: "m", title: "Invitation Card", hint: "Controls the formal invitation section inside the generated website." },
                        React.createElement(BuildToggle, { label: "Show invitation section", checked: draft.invite.show, onChange: (v) => update(["invite", "show"], v) }),
                        React.createElement(BuildField, { label: "Opening blessing", value: draft.invite.blessing, onChange: (v) => update(["invite", "blessing"], v), multi: true, rows: 3 }),
                        React.createElement(BuildField, { label: "Bride's father", value: draft.invite.brideFather, onChange: (v) => update(["invite", "brideFather"], v) }),
                        React.createElement(BuildField, { label: "Bride's mother", value: draft.invite.brideMother, onChange: (v) => update(["invite", "brideMother"], v) }),
                        React.createElement(BuildField, { label: "Groom's father", value: draft.invite.groomFather, onChange: (v) => update(["invite", "groomFather"], v) }),
                        React.createElement(BuildField, { label: "Groom's mother", value: draft.invite.groomMother, onChange: (v) => update(["invite", "groomMother"], v) }),
                        React.createElement(BuildSelect, { label: "Parents display order", value: draft.invite.parentsOrder, onChange: (v) => update(["invite", "parentsOrder"], v), options: draft.presentation?.nameOrder?.reversed
                                ? [["bride_first", "Groom's family first"], ["groom_first", "Bride's family first"]]
                                : [["bride_first", "Bride's family first"], ["groom_first", "Groom's family first"]] }),
                        React.createElement(BuildToggle, { label: "Show grandparents blessing", checked: draft.invite.showGrandparents, onChange: (v) => update(["invite", "showGrandparents"], v) }),
                        draft.invite.showGrandparents && (React.createElement(React.Fragment, null,
                            React.createElement(BuildField, { label: "Bride grandfather", value: draft.invite.brideGF, onChange: (v) => update(["invite", "brideGF"], v) }),
                            React.createElement(BuildField, { label: "Bride grandmother", value: draft.invite.brideGM, onChange: (v) => update(["invite", "brideGM"], v) }),
                            React.createElement(BuildField, { label: "Groom grandfather", value: draft.invite.groomGF, onChange: (v) => update(["invite", "groomGF"], v) }),
                            React.createElement(BuildField, { label: "Groom grandmother", value: draft.invite.groomGM, onChange: (v) => update(["invite", "groomGM"], v) }))))),
                    tab === "events" && (React.createElement(BuilderPanel, { icon: "e", title: "Events", hint: "Add every ceremony. Empty events are ignored in the generated invite." },
                        draft.events.map((event, index) => (React.createElement("div", { className: "builder-repeat", key: event.id || index },
                            React.createElement("div", { className: "builder-repeat-head" },
                                React.createElement("strong", null, event.name || `Event ${index + 1}`),
                                React.createElement("button", { onClick: () => removeEvent(index), "aria-label": "Remove event" }, "Remove")),
                            React.createElement(EventIconPicker, { value: event.icon, onChange: (v) => updateEvent(index, "icon", v) }),
                            React.createElement(BuildPhotoField, { label: "Ceremony photograph", value: event.image || "", uploadScope: photoUploads, slotKey: event.id, onChange: value => updateEvent(index, "image", value) }),
                            React.createElement(BuildField, { label: "Event name", value: event.name, onChange: (v) => updateEvent(index, "name", v) }),
                            React.createElement(LegacyCeremonyOrdering, { index: index, count: draft.events.length, disabled: editorDisabled, setDraft: setDraft }),
                            React.createElement("div", { className: "builder-two-col" },
                                React.createElement(BuildField, { label: "Date", type: "date", value: event.date, onChange: (v) => updateEvent(index, "date", v) }),
                                React.createElement(BuildField, { label: "Time", value: event.time, onChange: (v) => updateEvent(index, "time", v) })),
                            React.createElement(BuildField, { label: "Venue", value: event.venue, onChange: (v) => updateEvent(index, "venue", v) }),
                            React.createElement(BuildField, { label: "Description", value: event.desc, onChange: (v) => updateEvent(index, "desc", v), multi: true }),
                            React.createElement(BuildField, { label: "Map link", value: event.mapsLink, onChange: (v) => updateEvent(index, "mapsLink", v), placeholder: "https://maps.google.com/..." })))),
                        React.createElement("button", { className: "builder-add-btn", onClick: addEvent }, "Add ceremony"))),
                    tab === "story" && (React.createElement(BuilderPanel, { icon: "s", title: "Story", hint: "This controls the Meet The Couple garden section." },
                        React.createElement(BuildToggle, { label: "Show story section", checked: draft.story.show, onChange: (v) => update(["story", "show"], v) }),
                        React.createElement(BuildSelect, { label: "Story style", value: draft.story.storyMode, onChange: (v) => update(["story", "storyMode"], v), options: [["story", "Written paragraph"], ["tags", "Memory chips"]] }),
                        draft.story.storyMode === "story" ? (React.createElement(BuildField, { label: "Couple story", value: draft.story.storyText, onChange: (v) => update(["story", "storyText"], v), multi: true, rows: 7 })) : (React.createElement(BuildField, { label: "Tags, comma separated", value: draft.story.tags.join(", "), onChange: (v) => update(["story", "tags"], v.split(",").map((x) => x.trim()).filter(Boolean)) })))),
                    tab === "gallery" && (React.createElement(BuilderPanel, { icon: "g", title: "Gallery", hint: "Upload photos from your device or paste a URL. Empty slots are skipped." },
                        React.createElement(BuildToggle, { label: "Show gallery", checked: draft.gallery.show, onChange: (v) => update(["gallery", "show"], v) }),
                        React.createElement(LegacyPhotoList, { photos: draft.gallery.photos, uploadScope: photoUploads, onChange: photos => setDraft(current => ({ ...current, gallery: { ...current.gallery, photos, layout: "auto" } })) }))),
                    tab === "info" && (React.createElement(BuilderPanel, { icon: "i", title: "Guest Info", hint: "These become the Things To Know cards." },
                        draft.thingsToKnow.map((item, index) => (React.createElement("div", { className: "builder-repeat", key: item.id || index },
                            React.createElement("div", { className: "builder-repeat-head" },
                                React.createElement("strong", null, item.label || `Note ${index + 1}`),
                                React.createElement("button", { onClick: () => removeThing(index) }, "Remove")),
                            React.createElement(BuildField, { label: "Card label", value: item.label, onChange: (v) => updateThing(index, "label", v) }),
                            React.createElement(BuildField, { label: "Card text", value: item.value, onChange: (v) => updateThing(index, "value", v), multi: true })))),
                        React.createElement("button", { className: "builder-add-btn", onClick: addThing }, "Add guest note"))),
                    tab === "rsvp" && (React.createElement(BuilderPanel, { icon: "r", title: "RSVP", hint: "Controls the response section and calendar links." },
                        React.createElement(BuildToggle, { label: "Show RSVP section", checked: draft.rsvp.show, onChange: (v) => update(["rsvp", "show"], v) }),
                        React.createElement(BuildSelect, { label: "RSVP mode", value: draft.rsvp.mode, onChange: (v) => update(["rsvp", "mode"], v), options: [["native", "Built-in guest RSVP"], ["whatsapp", "WhatsApp"], ["form", "External form"]] }),
                        React.createElement(BuildField, { label: "Heading", value: draft.rsvp.heading, onChange: (v) => update(["rsvp", "heading"], v) }),
                        React.createElement(BuildField, { label: "Subtext", value: draft.rsvp.subtext, onChange: (v) => update(["rsvp", "subtext"], v), multi: true, rows: 4 }),
                        React.createElement(BuildField, { label: "Button text", value: draft.rsvp.btnText, onChange: (v) => update(["rsvp", "btnText"], v) }),
                        draft.rsvp.mode === "form" ? (React.createElement(BuildField, { label: "Form URL", value: draft.rsvp.form_url, onChange: (v) => update(["rsvp", "form_url"], v) })) : draft.rsvp.mode === "whatsapp" ? (React.createElement(BuildField, { label: "WhatsApp number", value: draft.rsvp.whatsapp || draft.couple.whatsapp, onChange: (v) => update(["rsvp", "whatsapp"], v) })) : null,
                        React.createElement(BuildToggle, { label: "Show closing blessing", checked: draft.closing.show, onChange: (v) => update(["closing", "show"], v) }),
                        React.createElement(BuildField, { label: "Closing line", value: draft.closing.line, onChange: (v) => update(["closing", "line"], v) }))),
                    React.createElement("div", { hidden: tab !== "music" },
                        React.createElement(BuilderPanel, { icon: "a", title: "Music" },
                            React.createElement(MusicUploadPanel, { value: draft.music, nativeMusic: template09BaseDraft({}, { ignoreSaved: true }).music, templateId: "royal-pichwai", projectId: activeProjectId || projectId, scopeKey: projectId || 'new', user: user, disabled: savingDraft || publishing || photoUploads.busy, onChange: value => update(["music"], value), onBusyChange: setMusicUploading, openSignIn: openSignIn, active: tab === "music" })))),
                React.createElement(BuilderProgressActions, { tabs: TEMPLATE09_TABS, tab: tab, onTabChange: setTab, onPreview: showRealtimePreview, disabled: editorDisabled, hidePreview: Boolean(Studio) })),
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
                React.createElement("div", { className: "saas-preview-workspace" }, !isPreviewMode && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: "Royal Pichwai", previewSrc: previewSrc })),
                React.createElement("div", { className: "saas-publish-bar" },
                    React.createElement("div", { className: "saas-publish-template" },
                        React.createElement("span", { className: "saas-publish-thumb" }),
                        React.createElement("div", null,
                            React.createElement("strong", null, activeTemplate?.name || "Royal Pichwai"),
                            React.createElement("span", null, "Personal dashboard \u00B7 Mobile optimised \u00B7 WhatsApp sharing"))),
                    React.createElement("button", { type: "button", className: "saas-publish-btn", onClick: handlePublish, disabled: publishing || savingDraft || mediaUploading || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                        React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), busy: publishing })))),
            React.createElement(BuilderPreviewWindow, { open: isPreviewMode, onClose: returnToEditor, activeTemplate: activeTemplate, fallbackName: "Royal Pichwai", previewSrc: previewSrc })));
        return Studio ? React.createElement(Studio.Scope, null, studio) : studio;
    }
    function EventIconPicker({ value, onChange }) {
        return (React.createElement("div", { className: "builder-field" },
            React.createElement("span", null, "Icon"),
            React.createElement("div", { className: "builder-icon-picker", role: "group", "aria-label": "Ceremony icon" }, TEMPLATE09_EVENT_ICON_OPTIONS.map((option) => (React.createElement("button", { key: option.value, type: "button", className: "builder-icon-option " + (value === option.value ? "active" : ""), "aria-pressed": value === option.value, onClick: () => onChange(option.value) },
                React.createElement("img", { src: option.src, alt: "" }),
                React.createElement("span", null, option.label)))))));
    }
    registerTemplateBuilder("royal-pichwai", RoyalPichwaiBuilder);
})();
