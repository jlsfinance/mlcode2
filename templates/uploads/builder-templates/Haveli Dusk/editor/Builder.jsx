(function () {
    const HAVELI_CONFIG_KEY = "everafter-haveli-dusk-config";
    const HAVELI_BUILDER_TEMPLATE_PATH = TemplateCatalog.get("haveli-dusk").builderTemplatePath;
    const HAVELI_ASSET_ROOT = builderAppPath("/wedding-invitations/uploads/builder-templates/Haveli Dusk/assets");
    const HAVELI_DEFAULT_EVENTS = [
        { id: "mehendi", name: "Mehendi", date: "2026-12-12", time: "4:00 PM", venue: "Rang Aangan", desc: "Henna, folk songs and marigold shade", mapsLink: "" },
        { id: "haldi", name: "Haldi Ceremony", date: "2026-12-13", time: "11:30 AM", venue: "Aangan Courtyard", desc: "Turmeric, laughter and blessings", mapsLink: "" },
        { id: "sangeet", name: "Sangeet", date: "2026-12-13", time: "7:30 PM", venue: "Moonlit Courtyard", desc: "An evening of music and dance", mapsLink: "" },
        { id: "shaadi", name: "Shaadi", date: "2026-12-14", time: "8:00 PM", venue: "Suvarna Mandap", desc: "The seven vows beneath the lamps", mapsLink: "" },
        { id: "reception", name: "Reception", date: "2026-12-15", time: "7:00 PM", venue: "Sheesh Mahal Lawn", desc: "Dinner, blessings and celebration", mapsLink: "" },
    ];
    const HAVELI_DEFAULT_PHOTOS = [
        `${HAVELI_ASSET_ROOT}/demo-1.webp`,
        `${HAVELI_ASSET_ROOT}/demo-2.webp`,
        `${HAVELI_ASSET_ROOT}/demo-3.webp`,
        `${HAVELI_ASSET_ROOT}/demo-4.webp`,
    ];
    const HAVELI_TABS = window.EverafterEditorFlow.tabs("haveli-dusk", [
        { id: "sections", label: "Sections" },
        { id: "essentials", label: "Essentials" },
        { id: "invitation", label: "Invitation" },
        { id: "events", label: "Events" },
        { id: "story", label: "Story" },
        { id: "gallery", label: "Gallery" },
        { id: "rsvp", label: "RSVP" },
        { id: "music", label: "Music" },
    ]);
    function readHaveliConfig() { return readBuilderConfig(HAVELI_CONFIG_KEY); }
    function writeHaveliConfig(config) { writeBuilderConfig(HAVELI_CONFIG_KEY, config); }
    function haveliBaseDraft(seed = {}, options = {}) {
        const saved = options.source || (options.ignoreSaved ? null : readHaveliConfig());
        const s = saved || {};
        const couple = s.couple || {};
        const invite = s.invite || {};
        const story = s.story || {};
        const gallery = s.gallery || {};
        const rsvp = s.rsvp || {};
        const music = s.music || {};
        const closing = s.closing || {};
        return builderNewDraftMusic({
            ...cloneDraft(s),
            couple: {
                bride: couple.bride ?? seed.coupleA ?? "Aanya",
                groom: couple.groom ?? seed.coupleB ?? "Rohan",
                date: couple.date ?? "2026-12-14",
                venue: couple.venue ?? "Suvarna Haveli, Jaipur",
                whatsapp: couple.whatsapp ?? "",
                hashtag: couple.hashtag ?? "#AanyaWedsRohan",
            },
            invite: {
                show: invite.show !== false,
                blessing: invite.blessing ?? "With the blessings of our families and the light of a hundred diyas",
                brideFather: invite.brideFather ?? "Mr. Dev Malhotra",
                brideMother: invite.brideMother ?? "Mrs. Naina Malhotra",
                groomFather: invite.groomFather ?? "Mr. Vikram Mehta",
                groomMother: invite.groomMother ?? "Mrs. Leela Mehta",
            },
            events: Array.isArray(s.events) ? s.events : HAVELI_DEFAULT_EVENTS,
            story: {
                show: story.show !== false,
                text: story.text ?? "They met on a winter evening much like this one — somewhere between a borrowed umbrella and a shared cup of chai. A hundred small moments later, under these very lamps, they found the one story they wanted to keep telling forever.",
                tags: Array.isArray(story.tags) ? story.tags : ["chai at sunrise", "old city walks", "a borrowed umbrella"],
            },
            gallery: {
                show: gallery.show !== false,
                photos: Array.isArray(gallery.photos) ? gallery.photos : HAVELI_DEFAULT_PHOTOS,
            },
            rsvp: {
                show: rsvp.show !== false,
                heading: rsvp.heading ?? "Come light a diya with us",
                subtext: rsvp.subtext ?? "We have kept a place for you beside the lamps and the music. Tell us you are coming — the haveli is waiting.",
                btnText: rsvp.btnText ?? "Yes, I will be there",
                whatsapp: rsvp.whatsapp ?? couple.whatsapp ?? "",
                form_url: rsvp.form_url ?? "",
                mode: rsvp.mode ?? "whatsapp",
            },
            music: builderMusicConfig(music, { enabled: true, src: `${HAVELI_ASSET_ROOT}/music.mp3`, name: "Haveli Raag" }),
            closing: {
                show: closing.show !== false,
                line: closing.line ?? "May every lamp we light find its way to you.",
            },
        }, saved);
    }
    function buildHaveliConfig(draft) {
        const config = cloneDraft(draft);
        config.events = Array.isArray(config.events)
            ? config.events.filter((event) => event.name || event.date || event.time || event.venue)
            : [];
        config.gallery.photos = (config.gallery.photos || []).filter(Boolean);
        config.calendarUrls = buildCalendarUrls(config.couple, config.presentation?.nameOrder?.reversed);
        return config;
    }
    function HaveliDuskBuilder({ goTo, t, template, user, openSignIn, projectId, verifiedProject, verifiedOwnerId, recoveredDraft }) {
        const api = useBuilderApi();
        const activeTemplate = template || TemplateCatalog.get("haveli-dusk");
        const [draft, setDraft] = React.useState(() => haveliBaseDraft(t));
        const [activeProjectId, setActiveProjectId] = React.useState(projectId || null);
        const [tab, setTab] = React.useState("opening");
        const [previewVersion, setPreviewVersion] = React.useState(1);
        const [savedAt, setSavedAt] = React.useState("");
        const [isPreviewMode, setIsPreviewMode] = React.useState(false);
        const [shareSlug, setShareSlug] = React.useState(null);
        const [publishedProjectId, setPublishedProjectId] = React.useState(verifiedProject?.status === 'published' ? verifiedProject.id : null);
        const live = Boolean(activeProjectId && publishedProjectId === activeProjectId);
        const actionInFlight = React.useRef(false);
        const [publishStage, setPublishing] = React.useState(false);
        const publishing = Boolean(publishStage);
        const [publishAfterAuth, setPublishAfterAuth] = React.useState(false);
        const [savingDraft, setSavingDraft] = React.useState(false);
        const [musicUploading, setMusicUploading] = React.useState(false);
        const photoUploads = useBuilderPhotoUploads({ templateId: 'haveli-dusk', projectId: activeProjectId || projectId, user });
        const mediaUploading = musicUploading || photoUploads.busy;
        const [saveAfterAuth, setSaveAfterAuth] = React.useState(false);
        const [draftMsg, setDraftMsg] = React.useState("");
        const skipNextAutosaveRef = React.useRef(true);
        const projectLoadPendingRef = React.useRef(false);
        const previewSessionRef = React.useRef(`haveli-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`);
        const { enterPreview, returnToEditor } = useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode);
        const config = React.useMemo(() => buildHaveliConfig(draft), [draft]);
        const builderTemplatePath = activeTemplate?.builderTemplatePath || HAVELI_BUILDER_TEMPLATE_PATH;
        const builderTemplateUrl = resolveWeddingAssetUrl(builderTemplatePath);
        const previewSrc = buildBuilderPreviewSrc(builderTemplateUrl, "haveli-dusk", previewVersion, previewSessionRef.current, isPreviewMode ? null : tab);
        useBuilderPreviewPolish([previewSrc, isPreviewMode]);
        useLoadedProjectConfig({
            verifiedProject, verifiedOwnerId, recoveredDraft,
            projectId,
            templateId: "haveli-dusk",
            user,
            setActiveProjectId,
            setDraft,
            makeDraft: (source) => haveliBaseDraft(t, { source }),
            writeConfig: writeHaveliConfig,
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
            templateId: "haveli-dusk",
            writeConfig: writeHaveliConfig,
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
                events: [...current.events, { id: `event-${Date.now()}`, name: "New Ceremony", date: current.couple.date, time: "6:00 PM", venue: "", desc: "", mapsLink: "" }],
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
        const saveNow = () => {
            writeHaveliConfig(config);
            setSavedAt(new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit", second: "2-digit" }));
            setPreviewVersion((v) => v + 1);
        };
        const showRealtimePreview = (event) => { saveNow(); enterPreview(event); };
        const resetDemo = () => {
            if (photoUploads.pending())
                return;
            if (!window.confirm("Reset this design to its sample details? Your current changes will be replaced." + (activeProjectId ? " Your saved invitation will also update." : "")))
                return;
            try {
                window.localStorage.removeItem(builderDraftKey(HAVELI_CONFIG_KEY));
            }
            catch (_) { }
            setDraft({ ...haveliBaseDraft(t, { ignoreSaved: true }), presentation: {} });
            setTab("opening");
            setIsPreviewMode(false);
            setPreviewVersion((v) => v + 1);
        };
        const persistDraft = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setSavingDraft(true);
            setDraftMsg("");
            const res = await runSaveDraft({ api, templateId: "haveli-dusk", config, writeConfig: writeHaveliConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
        const publishNow = React.useCallback(async () => {
            if (mediaUploading || photoUploads.pending() || actionInFlight.current)
                return;
            actionInFlight.current = true;
            setPublishing(true);
            const res = await runPublish({ api, onProgress: message => setPublishing(message || true), templateId: "haveli-dusk", config, writeConfig: writeHaveliConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
        const handlePublish = () => {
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
        const templateName = activeTemplate?.name || "Haveli at Dusk";
        const changeDesign = () => goTo("builder", { projectId: null });
        const designAction = api.isAdminEditor ? 'Administration' : 'Change design';
        const editorDisabled = savingDraft || publishing || mediaUploading;
        const studio = (React.createElement("div", { className: 'saas-template-builder' + (Studio ? ' ea-wedding-studio' : ''), "data-ea-template": Studio ? 'haveli-dusk' : undefined },
            shareSlug && React.createElement(ShareModal, { slug: shareSlug, projectId: activeProjectId || projectId, onClose: () => setShareSlug(null) }),
            React.createElement("aside", { className: "saas-builder-side" },
                Studio ? React.createElement(React.Fragment, null,
                    React.createElement(Studio.Identity, { title: templateName, templateId: "haveli-dusk", actionLabel: designAction, onAction: changeDesign, disabled: editorDisabled }),
                    React.createElement(Studio.Navigator, { tabs: HAVELI_TABS, value: tab, onChange: setTab, disabled: editorDisabled, label: "Editing section" })) : React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "saas-template-switch" },
                        React.createElement("div", null,
                            React.createElement("span", null, "Template"),
                            React.createElement("strong", null, templateName)),
                        React.createElement("button", { type: "button", onClick: changeDesign }, designAction)),
                    React.createElement("label", { className: "builder-section-picker" },
                        React.createElement("span", null, "Editing section"),
                        React.createElement("select", { disabled: photoUploads.busy, value: tab, onChange: event => setTab(event.target.value) }, HAVELI_TABS.map((item, index) => React.createElement("option", { key: item.id, value: item.id },
                            String(index + 1).padStart(2, "0"),
                            " \u00B7 ",
                            item.label)))),
                    React.createElement("nav", { className: "saas-builder-tabs", "aria-label": "Builder sections" }, HAVELI_TABS.map(item => React.createElement("button", { key: item.id, disabled: photoUploads.busy, "aria-current": tab === item.id ? 'step' : undefined, className: tab === item.id ? 'active' : '', onClick: () => setTab(item.id) }, item.label)))),
                React.createElement(InvitationCustomization, { templateId: "haveli-dusk", tab: tab, tabs: HAVELI_TABS, onSectionChange: setTab, draft: draft, previewConfig: config, setDraft: setDraft, uploadScope: photoUploads, disabled: savingDraft || publishing || mediaUploading }),
                React.createElement("fieldset", { className: "saas-builder-form", disabled: mediaUploading || savingDraft || publishing, style: { border: 0, margin: 0, minWidth: 0 } },
                    React.createElement(BuilderOpeningStage, { templateId: "haveli-dusk", tab: tab, draft: draft, onChange: setDraft }),
                    React.createElement(TemplateSectionsPanel, { sections: window.EverafterLegacyOptions.definitions("haveli-dusk", draft), value: draft.sections, onChange: sections => setDraft(current => window.EverafterLegacyOptions.prepare({ ...current, sections }, "haveli-dusk")) }),
                    tab === "essentials" && (React.createElement(BuilderPanel, { icon: "o", title: "The couple", hint: "The opening and invitation use these details. Guests can add the date to their calendars." },
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Bride's name", value: draft.couple.bride, onChange: (v) => update(["couple", "bride"], v) }),
                            React.createElement(BuildField, { label: "Groom's name", value: draft.couple.groom, onChange: (v) => update(["couple", "groom"], v) })),
                        React.createElement(BuilderNameOrder, { templateId: "haveli-dusk", draft: draft, setDraft: setDraft, disabled: savingDraft || publishing || mediaUploading }),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Wedding date", type: "date", value: draft.couple.date, onChange: (v) => update(["couple", "date"], v) }),
                            React.createElement(BuildField, { label: "Venue", value: draft.couple.venue, onChange: (v) => update(["couple", "venue"], v) })),
                        React.createElement(BuildField, { label: "WhatsApp number", value: draft.couple.whatsapp, onChange: (v) => update(["couple", "whatsapp"], v), placeholder: "+91 98765 43210" }),
                        React.createElement(BuildField, { label: "Wedding hashtag", value: draft.couple.hashtag, onChange: (v) => update(["couple", "hashtag"], v) }))),
                    tab === "invitation" && (React.createElement(BuilderPanel, { icon: "m", title: "Invitation", hint: "The formal card on the moonlit balcony scene." },
                        React.createElement(BuildToggle, { label: "Show invitation section", checked: draft.invite.show, onChange: (v) => update(["invite", "show"], v) }),
                        React.createElement(BuildField, { label: "Opening blessing", value: draft.invite.blessing, onChange: (v) => update(["invite", "blessing"], v), multi: true, rows: 3 }),
                        React.createElement(BuildField, { label: "Bride's father", value: draft.invite.brideFather, onChange: (v) => update(["invite", "brideFather"], v) }),
                        React.createElement(BuildField, { label: "Bride's mother", value: draft.invite.brideMother, onChange: (v) => update(["invite", "brideMother"], v) }),
                        React.createElement(BuildField, { label: "Groom's father", value: draft.invite.groomFather, onChange: (v) => update(["invite", "groomFather"], v) }),
                        React.createElement(BuildField, { label: "Groom's mother", value: draft.invite.groomMother, onChange: (v) => update(["invite", "groomMother"], v) }))),
                    tab === "events" && (React.createElement(BuilderPanel, { icon: "e", title: "Events", hint: "Each ceremony becomes a card in the courtyard timeline." },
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
                            React.createElement(BuildPhotoField, { label: "Ceremony photograph", value: event.image || "", uploadScope: photoUploads, slotKey: event.id, onChange: value => updateEvent(index, "image", value) }),
                            React.createElement(BuildField, { label: "Map link", value: event.mapsLink, onChange: (v) => updateEvent(index, "mapsLink", v), placeholder: "https://maps.google.com/..." })))),
                        React.createElement("button", { className: "builder-add-btn", onClick: addEvent }, "Add ceremony"))),
                    tab === "story" && (React.createElement(BuilderPanel, { icon: "s", title: "Story", hint: "The garden scene under the fairy-lit tree." },
                        React.createElement(BuildToggle, { label: "Show story section", checked: draft.story.show, onChange: (v) => update(["story", "show"], v) }),
                        React.createElement(BuildField, { label: "Your story", value: draft.story.text, onChange: (v) => update(["story", "text"], v), multi: true, rows: 6 }),
                        React.createElement(BuildField, { label: "Memory chips, comma separated", value: draft.story.tags.join(", "), onChange: (v) => update(["story", "tags"], v.split(",").map((x) => x.trim()).filter(Boolean)) }))),
                    tab === "gallery" && (React.createElement(BuilderPanel, { icon: "g", title: "Gallery", hint: "Choose the photographs to hang in your haveli, or leave the gallery empty." },
                        React.createElement(BuildToggle, { label: "Show gallery", checked: draft.gallery.show, onChange: (v) => update(["gallery", "show"], v) }),
                        React.createElement(LegacyPhotoList, { photos: draft.gallery.photos, uploadScope: photoUploads, onChange: photos => update(["gallery", "photos"], photos) }))),
                    tab === "rsvp" && (React.createElement(BuilderPanel, { icon: "r", title: "RSVP", hint: "The mandap scene with the golden reply button." },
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
                            React.createElement(MusicUploadPanel, { value: draft.music, nativeMusic: haveliBaseDraft({}, { ignoreSaved: true }).music, templateId: "haveli-dusk", projectId: activeProjectId || projectId, scopeKey: projectId || 'new', user: user, disabled: savingDraft || publishing || photoUploads.busy, onChange: value => update(["music"], value), onBusyChange: setMusicUploading, openSignIn: openSignIn, active: tab === "music" })))),
                React.createElement(BuilderProgressActions, { tabs: HAVELI_TABS, tab: tab, onTabChange: setTab, onPreview: showRealtimePreview, disabled: editorDisabled, hidePreview: Boolean(Studio) })),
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
                React.createElement("div", { className: "saas-preview-workspace" }, !isPreviewMode && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: "Haveli at Dusk", previewSrc: previewSrc })),
                React.createElement("div", { className: "saas-publish-bar" },
                    React.createElement("div", { className: "saas-publish-template" },
                        React.createElement("span", { className: "saas-publish-thumb" }),
                        React.createElement("div", null,
                            React.createElement("strong", null, activeTemplate?.name || "Haveli at Dusk"),
                            React.createElement("span", null, "Cinematic scenes \u00B7 Mobile optimised \u00B7 WhatsApp sharing"))),
                    React.createElement("button", { type: "button", className: "saas-publish-btn", onClick: handlePublish, disabled: publishing || savingDraft || mediaUploading || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                        React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), busy: publishing })))),
            React.createElement(BuilderPreviewWindow, { open: isPreviewMode, onClose: returnToEditor, activeTemplate: activeTemplate, fallbackName: "Haveli at Dusk", previewSrc: previewSrc })));
        return Studio ? React.createElement(Studio.Scope, null, studio) : studio;
    }
    registerTemplateBuilder("haveli-dusk", HaveliDuskBuilder);
})();
