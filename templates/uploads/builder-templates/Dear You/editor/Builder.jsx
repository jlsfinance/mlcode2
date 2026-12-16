(function () {
    const DEARYOU_CONFIG_KEY = "everafter-dear-you-config";
    const DEARYOU_BUILDER_TEMPLATE_PATH = TemplateCatalog.get("dear-you").builderTemplatePath;
    const DEARYOU_DEFAULT_MEMORIES = [
        { src: "assets/memories/01-chai.jpg", caption: "Our first chai.", note: "You burnt the milk. I lied and said it was perfect. I would lie again." },
        { src: "assets/memories/02-her.jpg", caption: "You, that morning.", note: "The portrait you hated. I framed it anyway. It's on the wall behind me right now." },
        { src: "assets/memories/03-us.jpg", caption: "An hour after the worst fight of the year.", note: "Look at us. We had no idea we were already winning." },
        { src: "assets/memories/04-trip.jpg", caption: "Lake of lights.", note: "You said it looked like fireflies got rich." },
        { src: "assets/memories/05-mehendi.jpg", caption: "Henna fading. The morning after.", note: "I read every line on your hands like a map. I keep finding new roads." },
        { src: "assets/memories/06-laugh.jpg", caption: "You laughing at me. Again.", note: "I would say something stupid every day for the rest of my life if it kept that face on yours." },
        { src: "assets/memories/07-home.jpg", caption: "Home, before we knew it was home.", note: "We argued for an hour about which window seat to take." },
        { src: "assets/memories/08-rings.jpg", caption: "Two thin gold things.", note: "I haven't forgotten about these. They're in the second drawer. Waiting." },
    ];
    const DEARYOU_DEFAULT_POLAROIDS = [
        { title: "The dosa fight", front: "Saturday · Anjappar.", back: "You were right. It's better warm. I'm saying it. Out loud." },
        { title: "17 unsent voice notes", front: "2 a.m. · Drafts folder.", back: "Each one is just me, getting it wrong, deleting, starting over." },
        { title: "The umbrella", front: "Monsoon · 5 (or 6) of them.", back: "Maybe it was always trying to leave us. Maybe we kept it together anyway." },
        { title: "Your laugh", front: "Before the joke ends.", back: "Always before the joke ends. It's the loudest sound in any room." },
        { title: "The minute", front: "Every minute, eventually.", back: "When I say I need a minute, you wait. You always wait. Even now, I think." },
        { title: "Tuesday, 9:14 PM", front: "The kitchen.", back: "I will not forget how I sounded. I am sorry I sounded like that." },
    ];
    const DEARYOU_TABS = window.EverafterEditorFlow.tabs("dear-you", [
        { id: "sections", label: "Sections" },
        { id: "essentials", label: "Essentials" },
        { id: "letter", label: "Letter" },
        { id: "memories", label: "Memories" },
        { id: "polaroids", label: "Polaroids" },
        { id: "scratch", label: "Scratch" },
        { id: "doors", label: "Doors" },
        { id: "music", label: "Music" },
    ]);
    function readDearYouConfig() { return readBuilderConfig(DEARYOU_CONFIG_KEY); }
    function writeDearYouConfig(config) { writeBuilderConfig(DEARYOU_CONFIG_KEY, config); }
    function dearYouBaseDraft(seed = {}, options = {}) {
        const saved = options.source || (options.ignoreSaved ? null : readDearYouConfig());
        const s = saved || {};
        const letter = s.letter || {};
        const stats = s.stats || {};
        const contact = s.contact || {};
        const scratch = s.scratch || {};
        return builderNewDraftMusic({
            ...cloneDraft(s),
            from: s.from ?? seed.coupleB ?? "Rohan",
            to: s.to ?? seed.coupleA ?? "Aanya",
            stats: {
                daysTogether: stats.daysTogether != null ? stats.daysTogether : 247,
                daysApart: stats.daysApart != null ? stats.daysApart : 3,
                lastSeen: stats.lastSeen ?? "Tuesday, the kitchen, around 9:14 PM",
            },
            letter: {
                opening: letter.opening ?? "I've been writing this letter for three days.",
                tearLine: letter.tearLine ?? "I'm sorry.",
                reconcile: Array.isArray(letter.reconcile) && letter.reconcile.length === 3 ? letter.reconcile : [
                    "I have replayed Tuesday a hundred times.",
                    "I was wrong. Not about everything. But about the thing.",
                    "I miss you in a way I cannot put down on paper, which is annoying, because I have been trying for three days.",
                ],
                closing: letter.closing ?? "Pick any one. I'm here either way.",
                signoff: letter.signoff ?? "still yours,",
                ps: letter.ps ?? "P.S. — the leftovers are still in the fridge. Untouched. Waiting.",
            },
            memories: Array.isArray(s.memories) ? s.memories : DEARYOU_DEFAULT_MEMORIES,
            polaroids: Array.isArray(s.polaroids) ? s.polaroids : DEARYOU_DEFAULT_POLAROIDS,
            scratch: {
                kicker: scratch.kicker ?? "Use your finger.",
                headline: scratch.headline ?? "Scratch the gold.",
                hidden: scratch.hidden ?? "I love you.",
                subhidden: scratch.subhidden ?? "I always have. Even on Tuesday.",
            },
            contact: {
                whatsapp: contact.whatsapp ?? "919999999999",
                phone: contact.phone ?? "919999999999",
                location: contact.location ?? "I'm at the kitchen table. The light is still on.",
            },
        }, saved);
    }
    function buildDearYouConfig(draft) {
        return cloneDraft(draft);
    }
    function DearYouBuilder({ goTo, t, template, user, openSignIn, projectId, verifiedProject, verifiedOwnerId, recoveredDraft }) {
        const api = useBuilderApi();
        const activeTemplate = template || TemplateCatalog.get("dear-you");
        const [draft, setDraft] = React.useState(() => dearYouBaseDraft(t));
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
        const photoUploads = useBuilderPhotoUploads({ templateId: 'dear-you', projectId: activeProjectId || projectId, user });
        const mediaUploading = musicUploading || photoUploads.busy;
        const [saveAfterAuth, setSaveAfterAuth] = React.useState(false);
        const [draftMsg, setDraftMsg] = React.useState("");
        const skipNextAutosaveRef = React.useRef(true);
        const projectLoadPendingRef = React.useRef(false);
        const previewSessionRef = React.useRef(`dear-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`);
        const { enterPreview, returnToEditor } = useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode);
        const config = React.useMemo(() => buildDearYouConfig(draft), [draft]);
        const builderTemplatePath = activeTemplate?.builderTemplatePath || DEARYOU_BUILDER_TEMPLATE_PATH;
        const builderTemplateUrl = resolveWeddingAssetUrl(builderTemplatePath);
        const previewSrc = buildBuilderPreviewSrc(builderTemplateUrl, "dear-you", previewVersion, previewSessionRef.current, isPreviewMode ? null : tab);
        useBuilderPreviewPolish([previewSrc, isPreviewMode]);
        useLoadedProjectConfig({
            verifiedProject, verifiedOwnerId, recoveredDraft,
            projectId,
            templateId: "dear-you",
            user,
            setActiveProjectId,
            setDraft,
            makeDraft: (source) => dearYouBaseDraft(t, { source }),
            writeConfig: writeDearYouConfig,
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
            templateId: "dear-you",
            writeConfig: writeDearYouConfig,
            setPreviewVersion,
            setSavedAt,
            skipNextRef: skipNextAutosaveRef,
            loadPendingRef: projectLoadPendingRef,
        });
        const update = (path, value) => setDraft((current) => {
            const next = cloneDraft(current);
            let cur = next;
            for (let i = 0; i < path.length - 1; i++)
                cur = cur[path[i]];
            cur[path[path.length - 1]] = value;
            return next;
        });
        const updateMemory = (i, k, v) => setDraft((c) => { const n = cloneDraft(c); n.memories[i] = { ...n.memories[i], [k]: v }; return n; });
        const updatePolaroid = (i, k, v) => setDraft((c) => { const n = cloneDraft(c); n.polaroids[i] = { ...n.polaroids[i], [k]: v }; return n; });
        const updateReconcile = (i, v) => setDraft((c) => { const n = cloneDraft(c); n.letter.reconcile[i] = v; return n; });
        const saveNow = () => {
            writeDearYouConfig(config);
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
                window.localStorage.removeItem(builderDraftKey(DEARYOU_CONFIG_KEY));
            }
            catch (_) { }
            setDraft({ ...dearYouBaseDraft(t, { ignoreSaved: true }), presentation: {} });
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
            const res = await runSaveDraft({ api, templateId: "dear-you", config, writeConfig: writeDearYouConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
            const res = await runPublish({ api, onProgress: message => setPublishing(message || true), templateId: "dear-you", config, writeConfig: writeDearYouConfig, projectId: activeProjectId, setProjectId: setActiveProjectId })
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
        const editorDisabled = savingDraft || publishing || mediaUploading;
        const studio = (React.createElement("div", { className: 'saas-template-builder' + (Studio ? ' ea-wedding-studio' : ''), "data-ea-template": Studio ? 'dear-you' : undefined },
            shareSlug && React.createElement(ShareModal, { slug: shareSlug, projectId: activeProjectId || projectId, onClose: () => setShareSlug(null) }),
            React.createElement("aside", { className: "saas-builder-side" },
                Studio ? React.createElement(React.Fragment, null,
                    React.createElement(Studio.Identity, { title: activeTemplate?.name || 'Dear You', templateId: "dear-you", kind: "Letter builder", actionLabel: api.isAdminEditor ? 'Administration' : 'Change design', onAction: () => goTo('builder', { projectId: null }), disabled: editorDisabled }),
                    React.createElement(Studio.Navigator, { tabs: DEARYOU_TABS, value: tab, onChange: setTab, disabled: editorDisabled, navLabel: "Letter sections" })) : React.createElement(React.Fragment, null,
                    React.createElement("div", { className: "saas-template-switch" },
                        React.createElement("div", null,
                            React.createElement("span", null, "Template"),
                            React.createElement("strong", null, activeTemplate?.name || "Dear You")),
                        React.createElement("button", { type: "button", onClick: () => goTo("builder", { projectId: null }) }, api.isAdminEditor ? 'Administration' : 'Change design')),
                    React.createElement("label", { className: "builder-section-picker" },
                        React.createElement("span", null, "Editing section"),
                        React.createElement("select", { disabled: photoUploads.busy, value: tab, onChange: (e) => setTab(e.target.value) }, DEARYOU_TABS.map((item, index) => React.createElement("option", { key: item.id, value: item.id },
                            String(index + 1).padStart(2, "0"),
                            " \u00B7 ",
                            item.label)))),
                    React.createElement("nav", { className: "saas-builder-tabs", "aria-label": "Builder sections" }, DEARYOU_TABS.map((item) => (React.createElement("button", { key: item.id, disabled: photoUploads.busy, "aria-current": tab === item.id ? "step" : undefined, className: tab === item.id ? "active" : "", onClick: () => setTab(item.id) }, item.label))))),
                React.createElement(InvitationCustomization, { templateId: "dear-you", tab: tab, tabs: DEARYOU_TABS, onSectionChange: setTab, draft: draft, previewConfig: config, setDraft: setDraft, uploadScope: photoUploads, disabled: editorDisabled }),
                React.createElement("fieldset", { className: "saas-builder-form", disabled: mediaUploading || savingDraft || publishing, style: { border: 0, margin: 0, minWidth: 0 } },
                    React.createElement(TemplateSectionsPanel, { sections: window.EverafterLegacyOptions.definitions("dear-you", draft), value: draft.sections, onChange: sections => setDraft(current => window.EverafterLegacyOptions.prepare({ ...current, sections }, "dear-you")) }),
                    React.createElement(BuilderOpeningStage, { templateId: "dear-you", tab: tab, draft: draft, onChange: setDraft }),
                    tab === "essentials" && (React.createElement(BuilderPanel, { icon: "o", title: "The first page", hint: "Choose who the letter is from and who will open it." },
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Your name (the apologizer)", value: draft.from, onChange: (v) => update(["from"], v) }),
                            React.createElement(BuildField, { label: "Their name (the one you miss)", value: draft.to, onChange: (v) => update(["to"], v) })),
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "Days together", type: "number", value: draft.stats.daysTogether, onChange: (v) => update(["stats", "daysTogether"], parseInt(v, 10) || 0) }),
                            React.createElement(BuildField, { label: "Days apart", type: "number", value: draft.stats.daysApart, onChange: (v) => update(["stats", "daysApart"], parseInt(v, 10) || 0) })),
                        React.createElement(BuildField, { label: "Last seen", value: draft.stats.lastSeen, onChange: (v) => update(["stats", "lastSeen"], v), placeholder: "Tuesday, the kitchen, around 9:14 PM" }))),
                    tab === "letter" && (React.createElement(BuilderPanel, { icon: "l", title: "Your letter", hint: "Write the lines that unfold as the letter opens." },
                        React.createElement(BuildField, { label: "Opening line", value: draft.letter.opening, onChange: (v) => update(["letter", "opening"], v), multi: true, rows: 2 }),
                        React.createElement(BuildField, { label: "Tear line (the apology)", value: draft.letter.tearLine, onChange: (v) => update(["letter", "tearLine"], v), placeholder: "I'm sorry." }),
                        React.createElement(BuildField, { label: "Reconcile \u00B7 line 1 (quiet)", value: draft.letter.reconcile[0], onChange: (v) => updateReconcile(0, v), multi: true, rows: 2 }),
                        React.createElement(BuildField, { label: "Reconcile \u00B7 line 2 (honest)", value: draft.letter.reconcile[1], onChange: (v) => updateReconcile(1, v), multi: true, rows: 2 }),
                        React.createElement(BuildField, { label: "Reconcile \u00B7 line 3 (longing)", value: draft.letter.reconcile[2], onChange: (v) => updateReconcile(2, v), multi: true, rows: 3 }),
                        React.createElement(BuildField, { label: "Closing", value: draft.letter.closing, onChange: (v) => update(["letter", "closing"], v), multi: true, rows: 2 }),
                        React.createElement(BuildField, { label: "Signoff", value: draft.letter.signoff, onChange: (v) => update(["letter", "signoff"], v), placeholder: "still yours," }),
                        React.createElement(BuildField, { label: "P.S. (one funny + soft line)", value: draft.letter.ps, onChange: (v) => update(["letter", "ps"], v), multi: true, rows: 2 }))),
                    tab === "memories" && (React.createElement(BuilderPanel, { icon: "m", title: "The Photo Ladder", hint: "Add any photographs you want to share, or leave this section empty." }, draft.memories.map((m, i) => (React.createElement(BuilderPhotoDisclosure, { key: i, label: `Photograph ${i + 1}`, value: m.src, caption: m.caption },
                        React.createElement("div", { className: "builder-repeat-head" },
                            React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                    update(["memories"], draft.memories.filter((_, index) => index !== i)); } }, "Remove photograph")),
                        React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Photo", value: m.src, onChange: (v) => updateMemory(i, "src", v), placeholder: "assets/memories/01-chai.jpg" }),
                        React.createElement(BuildField, { label: "Caption (handwritten)", value: m.caption, onChange: (v) => updateMemory(i, "caption", v) }),
                        React.createElement(BuildField, { label: "Note (the longer line)", value: m.note, onChange: (v) => updateMemory(i, "note", v), multi: true, rows: 2 })))))),
                    tab === "memories" && draft.memories.length < 20 && React.createElement("button", { type: "button", className: "builder-add-btn", onClick: () => update(["memories"], [...draft.memories, { src: "", caption: "", note: "" }]) }, "Add photograph"),
                    tab === "polaroids" && (React.createElement(BuilderPanel, { icon: "p", title: "Polaroid Wall", hint: "Choose how many memory cards to include. Each can have an optional photograph." }, draft.polaroids.map((p, i) => (React.createElement(BuilderPhotoDisclosure, { key: i, label: `Memory card ${i + 1}`, value: p.src || "", caption: p.title, populated: Boolean(p.src || p.title || p.front || p.back), emptyLabel: "Add a memory; photo optional" },
                        React.createElement("div", { className: "builder-repeat-head" },
                            React.createElement("button", { type: "button", onClick: () => { if (!photoUploads.pending())
                                    update(["polaroids"], draft.polaroids.filter((_, index) => index !== i)); } }, "Remove memory card")),
                        React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Memory card photograph (optional)", value: p.src || "", onChange: value => updatePolaroid(i, "src", value) }),
                        React.createElement(BuildField, { label: "Title", value: p.title, onChange: (v) => updatePolaroid(i, "title", v) }),
                        React.createElement(BuildField, { label: "Front \u00B7 date or location", value: p.front, onChange: (v) => updatePolaroid(i, "front", v) }),
                        React.createElement(BuildField, { label: "Back \u00B7 the memory", value: p.back, onChange: (v) => updatePolaroid(i, "back", v), multi: true, rows: 3 })))))),
                    tab === "polaroids" && draft.polaroids.length < 20 && React.createElement("button", { type: "button", className: "builder-add-btn", onClick: () => update(["polaroids"], [...draft.polaroids, { src: "", title: "", front: "", back: "" }]) }, "Add memory card"),
                    tab === "scratch" && (React.createElement(BuilderPanel, { icon: "s", title: "Scratch to reveal", hint: "Set the instructions on the gold foil and the message underneath." },
                        React.createElement(BuildField, { label: "Kicker (instruction)", value: draft.scratch.kicker, onChange: (v) => update(["scratch", "kicker"], v), placeholder: "Use your finger." }),
                        React.createElement(BuildField, { label: "Headline", value: draft.scratch.headline, onChange: (v) => update(["scratch", "headline"], v), placeholder: "Scratch the gold." }),
                        React.createElement(BuildField, { label: "Hidden message (big)", value: draft.scratch.hidden, onChange: (v) => update(["scratch", "hidden"], v), placeholder: "I love you." }),
                        React.createElement(BuildField, { label: "Hidden subtitle", value: draft.scratch.subhidden, onChange: (v) => update(["scratch", "subhidden"], v), multi: true, rows: 2 }))),
                    tab === "doors" && (React.createElement(BuilderPanel, { icon: "d", title: "The three doors", hint: "Choose where each reply leads." },
                        React.createElement("div", { className: "builder-two-col" },
                            React.createElement(BuildField, { label: "WhatsApp number", type: "tel", value: draft.contact.whatsapp, onChange: (v) => update(["contact", "whatsapp"], v), placeholder: "919999999999" }),
                            React.createElement(BuildField, { label: "Phone number", type: "tel", value: draft.contact.phone, onChange: (v) => update(["contact", "phone"], v), placeholder: "919999999999" })),
                        React.createElement(BuildField, { label: "Door 3 location line", value: draft.contact.location, onChange: (v) => update(["contact", "location"], v), multi: true, rows: 2, placeholder: "I'm at the kitchen table." }))),
                    React.createElement("div", { hidden: tab !== "music" },
                        React.createElement(BuilderPanel, { icon: "a", title: "Music" },
                            React.createElement(MusicUploadPanel, { value: draft.music, nativeMusic: undefined, templateId: "dear-you", projectId: activeProjectId || projectId, scopeKey: projectId || 'new', user: user, disabled: savingDraft || publishing || photoUploads.busy, onChange: value => update(["music"], value), onBusyChange: setMusicUploading, openSignIn: openSignIn, active: tab === "music" })))),
                React.createElement(BuilderProgressActions, { tabs: DEARYOU_TABS, tab: tab, onTabChange: setTab, onPreview: showRealtimePreview, disabled: editorDisabled, hidePreview: Boolean(Studio) })),
            React.createElement("main", { className: "saas-builder-preview" },
                React.createElement("div", { className: "saas-builder-topbar" },
                    React.createElement("div", { className: "builder-save-status" },
                        React.createElement("span", { className: "builder-status-dot" }),
                        React.createElement("span", null,
                            React.createElement("strong", null, activeProjectId ? "Your letter" : "New design"),
                            React.createElement("small", { role: "status" }, builderSaveMessage(savedAt === BUILDER_ACCOUNT_SAVING ? savedAt : draftMsg || builderSaveStatus(savedAt))))),
                    window.EA_UI_PREVIEW === true && React.createElement(BuilderPreviewNotice, { compact: true }),
                    React.createElement("div", { className: "saas-builder-actions" },
                        React.createElement(Action, { type: "button", variant: Studio ? 'text' : undefined, className: "mobile-edit-action", onClick: scrollBuilderEditorIntoView },
                            React.createElement(BuilderActionLabel, { full: "Edit details", compact: "Edit" })),
                        React.createElement(Action, { type: "button", variant: Studio ? 'text' : undefined, className: "desktop-reset-action", onClick: resetDemo, disabled: editorDisabled }, "Reset"),
                        React.createElement(Action, { type: "button", variant: Studio ? 'outlined' : undefined, "aria-label": Studio ? (savingDraft ? 'Saving draft' : 'Save draft') : undefined, onClick: handleSaveDraft, disabled: editorDisabled, "aria-busy": savingDraft || undefined },
                            React.createElement(BuilderActionLabel, { full: savingDraft ? "Saving…" : "Save draft", compact: savingDraft ? "Saving" : "Save", busy: savingDraft })),
                        React.createElement(Action, { type: "button", variant: Studio ? 'outlined' : undefined, "aria-label": Studio ? 'Preview full story' : undefined, className: "primary", onClick: showRealtimePreview, disabled: editorDisabled },
                            React.createElement(BuilderActionLabel, { full: "Preview so far", compact: Studio ? 'Preview' : 'Preview so far' })),
                        React.createElement(Action, { type: "button", variant: Studio ? 'contained' : undefined, className: "publish", onClick: handlePublish, disabled: editorDisabled || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                            React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), compact: builderPublishText(api, publishStage, true, live), busy: publishing })))),
                React.createElement("div", { className: "saas-preview-label" }, "Live preview"),
                React.createElement("div", { className: "saas-preview-workspace" }, !isPreviewMode && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: "Dear You", previewSrc: previewSrc })),
                React.createElement("div", { className: "saas-publish-bar" },
                    React.createElement("div", { className: "saas-publish-template" },
                        React.createElement("span", { className: "saas-publish-thumb" }),
                        React.createElement("div", null,
                            React.createElement("strong", null, activeTemplate?.name || "Dear You"),
                            React.createElement("span", null, "Cinematic scroll \u00B7 Mobile optimised \u00B7 WhatsApp sharing"))),
                    React.createElement("button", { type: "button", className: "saas-publish-btn", onClick: handlePublish, disabled: publishing || savingDraft || mediaUploading || window.EA_UI_PREVIEW === true, "aria-busy": publishing || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                        React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage, false, live), busy: publishing })))),
            React.createElement(BuilderPreviewWindow, { open: isPreviewMode, onClose: returnToEditor, activeTemplate: activeTemplate, fallbackName: "Dear You", previewSrc: previewSrc })));
        return Studio ? React.createElement(Studio.Scope, null, studio) : studio;
    }
    registerTemplateBuilder("dear-you", DearYouBuilder);
})();
