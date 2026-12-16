function readFullInviteConfig(model) {
    if (typeof readBuilderConfig === 'function')
        return readBuilderConfig(model.key) || {};
    try {
        return JSON.parse(localStorage.getItem(model.key) || '{}');
    }
    catch (_) {
        return {};
    }
}
function writeFullInviteConfig(model, config) {
    if (typeof writeBuilderConfig === 'function')
        writeBuilderConfig(model.key, config);
    else
        localStorage.setItem(model.key, JSON.stringify(config));
}
function SargamBuilder({ goTo, template, user, openSignIn, projectId }) {
    return React.createElement(FullInvitationBuilder, { key: 'sargam:' + (projectId || 'new'), goTo: goTo, template: template, user: user, openSignIn: openSignIn, projectId: projectId, model: window.SargamModel });
}
function CelebrationWording({ templateId, draft, setDraft }) {
    const slots = window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(templateId).filter(slot => slot.section === 'Celebrations' && slot.editorWording) || [];
    const updateText = (id, text) => setDraft(current => {
        const presentation = { ...current.presentation };
        const entry = { ...presentation[id] };
        const wording = text?.slice(0, window.EA_TEMPLATE_PRESENTATION.maxTextLength);
        rebaseBuilderSourceStyle(entry, wording);
        if (wording !== undefined)
            entry.text = wording;
        if (Object.keys(entry).length)
            presentation[id] = entry;
        else
            delete presentation[id];
        return { ...current, presentation };
    });
    const hasOverride = slots.some(slot => typeof draft.presentation?.[slot.id]?.text === 'string');
    return React.createElement(React.Fragment, null,
        slots.map(slot => React.createElement(BuildField, { key: slot.id, label: slot.label, value: draft.presentation?.[slot.id]?.text ?? slot.defaultText, onChange: text => updateText(slot.id, text) })),
        hasOverride && React.createElement("button", { type: "button", className: "builder-add-btn", onClick: () => slots.forEach(slot => updateText(slot.id, undefined)) }, "Use template wording"));
}
function FullInvitationBuilder({ goTo, template, user, openSignIn, projectId, model: M }) {
    const api = typeof useBuilderApi === 'function' ? useBuilderApi() : window.EA;
    const templateId = M.id || 'sargam';
    const templateName = M.name || 'Sargam';
    const editor = window.EverafterEditorFlow.definition(templateId);
    const copy = editor.classicCopy;
    const writeConfig = React.useCallback(config => writeFullInviteConfig(M, config), [M]);
    const [draft, setDraft] = React.useState(() => { const saved = projectId ? {} : readFullInviteConfig(M); return builderNewDraftMusic(M.create(saved), Boolean(projectId || saved && Object.keys(saved).length)); });
    const [tab, setTab] = React.useState('opening');
    const [activeProjectId, setActiveProjectId] = React.useState(null);
    const [loadedProjectId, setLoadedProjectId] = React.useState(null);
    const [loading, setLoading] = React.useState(Boolean(projectId));
    const [loadError, setLoadError] = React.useState('');
    const [recovery, setRecovery] = React.useState(null);
    const [loadedOwnerId, setLoadedOwnerId] = React.useState(null);
    const [loadVersion, setLoadVersion] = React.useState(0);
    const [previewVersion, setPreviewVersion] = React.useState(1);
    const [isPreviewMode, setIsPreviewMode] = React.useState(false);
    const { enterPreview, returnToEditor } = useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode);
    const [status, setStatus] = React.useState('Changes save on this device as you edit.');
    const [busy, setBusy] = React.useState('');
    const [publishStage, setPublishStage] = React.useState('');
    const actionInFlight = React.useRef(false);
    const [musicUploading, setMusicUploading] = React.useState(false);
    const photoUploads = useBuilderPhotoUploads({ templateId, projectId: activeProjectId || projectId, user });
    const mediaUploading = musicUploading || photoUploads.busy;
    const [pendingAction, setPendingAction] = React.useState('');
    const [shareSlug, setShareSlug] = React.useState(null);
    const [publishedProjectId, setPublishedProjectId] = React.useState(null);
    const live = Boolean(activeProjectId && activeProjectId === publishedProjectId);
    const saveSequence = React.useRef(0);
    const skipAutosave = React.useRef(false);
    const session = React.useRef(templateId + '-' + Date.now().toString(36));
    const config = React.useMemo(() => M.create(draft), [draft]);
    const initialPreview = React.useRef(config);
    const blocked = loading || Boolean(loadError) || Boolean(recovery) || Boolean(projectId && (loadedOwnerId !== (user?.id || null) || (loadedProjectId !== projectId && activeProjectId !== projectId)));
    const activeTemplate = template || TemplateCatalog.get(templateId);
    const previewSrc = buildBuilderPreviewSrc(resolveWeddingAssetUrl(activeTemplate.builderTemplatePath), templateId, previewVersion, session.current, isPreviewMode ? null : tab);
    const acceptLoadedProject = React.useCallback((project, source, recovered = false) => {
        const loaded = M.create(source);
        writeConfig(loaded);
        skipAutosave.current = true;
        if (!recovered)
            markBuilderDraftSaved(templateId, project.id, loaded);
        setPublishedProjectId(project.status === 'published' ? project.id : null);
        setDraft(loaded);
        setActiveProjectId(project.id);
        setLoadedProjectId(project.id);
        setLoadedOwnerId(user?.id || null);
        setRecovery(null);
        setPreviewVersion(v => v + 1);
        setStatus(recovered ? 'Restored on this device. Save draft to update your account.' : project.has_unpublished_changes ? builderDraftMessage(project, api) : 'Your saved invitation is ready.');
        setLoading(false);
    }, [M, writeConfig, templateId, user?.id]);
    React.useEffect(() => {
        if (!projectId || (projectId === activeProjectId && loadedOwnerId === (user?.id || null)))
            return;
        let cancelled = false;
        setLoading(true);
        setLoadError('');
        setRecovery(null);
        if (!api?.isLoggedIn()) {
            setLoading(false);
            setLoadError('Sign in to load this saved invitation.');
            return;
        }
        api.getProject(projectId).then(({ project }) => {
            if (cancelled)
                return;
            if (!project || project.template_id !== templateId)
                throw new Error('This project does not use ' + templateName + '.');
            const local = readBuilderRecovery(templateId, project);
            if (local) {
                setRecovery({ project, local, ownerId: user?.id || null });
                setLoading(false);
                return;
            }
            acceptLoadedProject(project, project.config);
        }).catch(err => { if (!cancelled) {
            setLoading(false);
            setLoadError(err.message || 'Could not load this invitation.');
        } });
        return () => { cancelled = true; };
    }, [projectId, user?.id, user?.email, loadVersion, templateId, M, writeConfig, acceptLoadedProject]);
    React.useEffect(() => {
        if (blocked || mediaUploading)
            return;
        if (skipAutosave.current) {
            skipAutosave.current = false;
            return;
        }
        const sequence = ++saveSequence.current;
        let cancelled = false;
        try {
            writeConfig(config);
            markBuilderDraftPending(templateId, activeProjectId);
            setStatus('Saved on this device.');
        }
        catch (err) {
            setStatus('Could not save: ' + err.message + '. Try saving again.');
            return;
        }
        if (!activeProjectId && initialPreview.current === config)
            return;
        initialPreview.current = null;
        const timer = setTimeout(async () => {
            try {
                setPreviewVersion(v => v + 1);
                if (!photoUploads.pending() && activeProjectId && api?.isLoggedIn() && window.EA_UI_PREVIEW !== true) {
                    if (typeof validateBuilderMedia === 'function')
                        validateBuilderMedia(config);
                    setStatus(BUILDER_ACCOUNT_SAVING);
                    const saved = await api.saveProject(activeProjectId, config, builderProjectName(config, templateId));
                    markBuilderDraftSaved(templateId, activeProjectId, config);
                    if (!cancelled && sequence === saveSequence.current)
                        setStatus(builderDraftMessage(saved?.project, api));
                }
            }
            catch (err) {
                if (!cancelled && sequence === saveSequence.current)
                    setStatus('Could not save: ' + err.message + '. Try saving again.');
            }
        }, 900);
        return () => { cancelled = true; clearTimeout(timer); };
    }, [config, activeProjectId, blocked, mediaUploading, templateId, writeConfig, user?.id, user?.email]);
    const update = (path, value) => setDraft(current => setBuilderDetailValue(current, templateId, path, value));
    const removePhoto = index => {
        if (photoUploads.pending())
            return;
        setDraft(current => {
            const order = current.gallery.photos.map((_, i) => i).filter(i => i !== index);
            return { ...current, gallery: { ...current.gallery, photos: order.map(i => current.gallery.photos[i]) },
                presentation: reindexBuilderCollectionLayers(templateId, current.presentation, ['gallery', 'photos'], order) };
        });
    };
    const field = (group, key, label, extra = {}) => React.createElement(BuildField, { key: key, label: label, value: draft[group][key], onChange: v => update([group, key], v), ...extra });
    const toggle = (group, label) => React.createElement(BuildToggle, { label: label, checked: draft[group].show, onChange: v => update([group, 'show'], v) });
    const moveEvent = (index, direction) => {
        const events = [...draft.events];
        const [event] = events.splice(index, 1);
        events.splice(index + direction, 0, event);
        update(['events'], events);
    };
    const rows = (group, items, fields) => items.map((item, index) => (React.createElement("div", { className: "builder-repeat", key: item.id || index },
        React.createElement("div", { className: "builder-repeat-head" },
            React.createElement("strong", null, item.name || item.label || `Item ${index + 1}`),
            React.createElement("div", { style: { display: 'flex', flexWrap: 'wrap', justifyContent: 'flex-end', gap: 4 } },
                group[0] === 'events' && items.length > 1 && React.createElement(React.Fragment, null,
                    React.createElement(RowAction, { type: "button", disabled: index === 0, "aria-label": 'Move ceremony ' + (index + 1) + ' earlier', onClick: () => moveEvent(index, -1) }, "Move up"),
                    React.createElement(RowAction, { type: "button", disabled: index === items.length - 1, "aria-label": 'Move ceremony ' + (index + 1) + ' later', onClick: () => moveEvent(index, 1) }, "Move down")),
                React.createElement(RowAction, { type: "button", onClick: () => update(group, items.filter((_, i) => i !== index)) }, "Remove"))),
        fields.map(([key, label, type]) => React.createElement(BuildField, { key: key, label: label, type: type === 'date' ? 'date' : 'text', multi: type === 'multi', value: item[key], onChange: v => update([...group, index, key], v) })),
        group[0] === 'events' && React.createElement(React.Fragment, null,
            React.createElement(BuildSelect, { label: "Ceremony artwork", value: editor.legacyCeremonyArtwork?.[item.scene] || item.scene || 'vows', options: copy.scenes, onChange: v => update(['events', index, 'scene'], v) }),
            React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Custom event photograph (optional)", value: item.image || '', onChange: v => update(['events', index, 'image'], v) })))));
    const act = React.useCallback(async (action) => {
        if (blocked || actionInFlight.current || mediaUploading || photoUploads.pending())
            return;
        if (window.EA_UI_PREVIEW === true) {
            if (action === 'publish') {
                setStatus('Publishing is unavailable in this UI preview.');
                return;
            }
            try {
                writeConfig(config);
                setPreviewVersion(v => v + 1);
                setStatus('Draft saved on this device for this UI preview.');
            }
            catch (err) {
                setStatus('Could not save on this device: ' + err.message);
            }
            return;
        }
        if (!api?.isLoggedIn()) {
            setPendingAction(action);
            setStatus('Sign in to save this invitation to your dashboard.');
            openSignIn?.('builder', () => {
                setPendingAction('');
                setStatus('Sign-in cancelled. You can keep editing.');
            });
            return;
        }
        actionInFlight.current = true;
        setBusy(action);
        try {
            const args = { api, templateId, config, writeConfig, projectId: activeProjectId, setProjectId: setActiveProjectId };
            const result = action === 'publish' ? await runPublish({ ...args, onProgress: setPublishStage }) : await runSaveDraft(args);
            if (result.cancelled)
                return;
            if (!result.ok)
                throw new Error(result.reason || 'Save failed');
            if (result.projectId) {
                setLoadedProjectId(result.projectId);
                setLoadedOwnerId(user?.id || null);
            }
            if (result.slug) {
                setPublishedProjectId(result.projectId);
                setShareSlug(result.slug);
            }
            setStatus(action === 'publish' ? 'Your invitation is published.' : result.message);
        }
        catch (err) {
            setStatus('Could not ' + action + ': ' + err.message);
        }
        finally {
            actionInFlight.current = false;
            setBusy('');
        }
    }, [config, activeProjectId, blocked, mediaUploading, openSignIn, templateId, writeConfig, user?.id]);
    React.useEffect(() => { if (pendingAction && api?.isLoggedIn() && !blocked) {
        const action = pendingAction;
        setPendingAction('');
        act(action);
    } }, [pendingAction, user, blocked, act]);
    const preview = (event) => { try {
        writeConfig(config);
        setPreviewVersion(v => v + 1);
        enterPreview(event);
    }
    catch (err) {
        setStatus('Preview could not save: ' + err.message);
    } };
    const reset = () => {
        if (photoUploads.pending())
            return;
        if (!window.confirm('Reset your ' + templateName + ' invitation to its sample details? Your current changes will be replaced.' + (activeProjectId ? ' Your saved invitation will also update.' : '')))
            return;
        setDraft({ ...builderNewDraftMusic(M.create(), false), presentation: {} });
        setTab('opening');
    };
    const tabs = window.EverafterEditorFlow.tabs(templateId, [['sections', 'Sections'], ['essentials', 'The couple'], ['invitation', 'Invitation'], ['events', 'Events'], ['story', 'Our story'], ['gallery', 'Photographs'], ['travel', 'Guest details'], ['rsvp', 'RSVP & closing'], ['music', 'Music']]).map(s => [s.id, s.label]);
    const Studio = window.EverafterWeddingStudio;
    const RowAction = Studio?.Button || 'button';
    const Action = Studio?.Button || 'button';
    const changeDesign = () => goTo('builder', { projectId: null });
    const designAction = api.isAdminEditor ? 'Administration' : 'Change design';
    const editorDisabled = blocked || mediaUploading || Boolean(busy);
    const studio = (React.createElement("div", { className: 'saas-template-builder' + (Studio ? ' ea-wedding-studio' : ''), "data-ea-template": Studio ? templateId : undefined },
        shareSlug && React.createElement(ShareModal, { slug: shareSlug, projectId: activeProjectId || projectId, onClose: () => setShareSlug(null) }),
        React.createElement("aside", { className: "saas-builder-side" },
            Studio ? React.createElement(React.Fragment, null,
                React.createElement(Studio.Identity, { title: templateName, templateId: templateId, actionLabel: designAction, onAction: changeDesign, disabled: mediaUploading || Boolean(busy) }),
                React.createElement(Studio.Navigator, { tabs: tabs, value: tab, onChange: setTab, disabled: editorDisabled, label: "Editing section" })) : React.createElement(React.Fragment, null,
                React.createElement("div", { className: "saas-template-switch" },
                    React.createElement("div", null,
                        React.createElement("span", null, "Editing your invitation"),
                        React.createElement("strong", null, templateName)),
                    React.createElement("button", { type: "button", onClick: changeDesign, disabled: Boolean(busy) }, designAction)),
                React.createElement("label", { className: "builder-section-picker" },
                    React.createElement("span", null, "Editing section"),
                    React.createElement("select", { disabled: photoUploads.busy, value: tab, onChange: e => setTab(e.target.value) }, tabs.map(([id, label], index) => React.createElement("option", { key: id, value: id },
                        String(index + 1).padStart(2, "0"),
                        " \u00B7 ",
                        label)))),
                React.createElement("nav", { className: "saas-builder-tabs", "aria-label": "Builder sections" }, tabs.map(([id, label]) => React.createElement("button", { key: id, disabled: photoUploads.busy, "aria-current": tab === id ? 'step' : undefined, className: tab === id ? 'active' : '', onClick: () => setTab(id) }, label)))),
            React.createElement(InvitationCustomization, { templateId: templateId, tab: tab, tabs: tabs, onSectionChange: setTab, draft: draft, previewConfig: config, setDraft: setDraft, uploadScope: photoUploads, disabled: editorDisabled }),
            React.createElement("div", { className: "saas-builder-form" },
                loading && React.createElement(BuilderLoadingStatus, { message: "Loading your saved invitation\u2026", compact: true }),
                recovery?.ownerId === (user?.id || null) && React.createElement(BuilderRecoveryNotice, { onRestore: () => acceptLoadedProject(recovery.project, recovery.local, true), onUseSaved: () => acceptLoadedProject(recovery.project, recovery.project.config) }),
                loadError && React.createElement("div", { role: "alert" },
                    React.createElement("p", null, loadError),
                    React.createElement("button", { type: "button", onClick: () => api?.isLoggedIn() ? setLoadVersion(v => v + 1) : openSignIn?.('builder') }, api?.isLoggedIn() ? 'Try again' : 'Sign in')),
                React.createElement("fieldset", { disabled: blocked || mediaUploading || Boolean(busy), style: { border: 0, padding: 0, margin: 0, minWidth: 0 } },
                    React.createElement(BuilderOpeningStage, { templateId: templateId, tab: tab, draft: draft, onChange: setDraft }),
                    React.createElement(TemplateSectionsPanel, { sections: window.EverafterLegacyOptions.definitions(templateId, draft), value: draft.sections, onChange: sections => setDraft(current => window.EverafterLegacyOptions.prepare({ ...current, sections }, templateId)) }),
                    tab === 'essentials' && React.createElement(BuilderPanel, { title: "The couple", hint: "Your names and wedding details appear throughout the invitation." },
                        React.createElement("div", { className: "builder-two-col" },
                            field('couple', 'bride', "Bride's name"),
                            field('couple', 'groom', "Groom's name")),
                        React.createElement(BuilderNameOrder, { templateId: templateId, draft: draft, setDraft: setDraft, disabled: editorDisabled }),
                        React.createElement("div", { className: "builder-two-col" },
                            field('couple', 'date', 'Wedding date', { type: 'date' }),
                            field('couple', 'venue', 'Wedding venue')),
                        field('couple', 'hashtag', 'Wedding hashtag'),
                        field('couple', 'whatsapp', 'Family WhatsApp number', { placeholder: '+91 98765 43210' })),
                    tab === 'invitation' && React.createElement(BuilderPanel, { title: copy.invitationTitle, hint: copy.invitationHint },
                        toggle('invite', 'Show formal invitation'),
                        field('invite', 'blessing', 'Opening blessing', { multi: true }),
                        field('invite', 'brideFather', "Bride's father"),
                        field('invite', 'brideMother', "Bride's mother"),
                        field('invite', 'groomFather', "Groom's father"),
                        field('invite', 'groomMother', "Groom's mother"),
                        editor.moreFamilyNames && React.createElement(React.Fragment, null,
                            React.createElement(BuildField, { label: "More family names", multi: true, rows: 5, value: (draft.invite.familyMembers || []).filter(name => typeof name === 'string').join('\n'), onChange: value => update(['invite', 'familyMembers'], value === '' ? [] : value.split(/\r?\n/)), placeholder: "One family name per line" }),
                            React.createElement("p", { style: { margin: 0, fontSize: 13, lineHeight: 1.55, color: '#6e5d4c' } }, "The parents named above appear automatically. Add other family members here, one name per line. Each name appears on its own leaf during the opening."))),
                    tab === 'events' && React.createElement(BuilderPanel, { title: "Your celebrations", hint: copy.eventsHint },
                        React.createElement(CelebrationWording, { templateId: templateId, draft: draft, setDraft: setDraft }),
                        rows(['events'], draft.events, [['name', 'Event name'], ['date', 'Date', 'date'], ['time', 'Time'], ['venue', 'Venue'], ['desc', 'Description', 'multi'], ['dress', 'Dress notes'], ['mapsLink', 'Map link']]),
                        React.createElement("button", { className: "builder-add-btn", onClick: () => update(['events'], [...draft.events, { id: 'event-' + Date.now(), name: 'New celebration', date: draft.couple.date, time: '', venue: '', desc: '', dress: '', scene: 'vows', mapsLink: '' }]) }, "Add celebration")),
                    tab === 'story' && React.createElement(BuilderPanel, { title: "Our story", hint: "Tell your story in your own words and add a portrait if you like." },
                        toggle('story', 'Show your story'),
                        field('story', 'title', 'Story heading'),
                        field('story', 'text', 'Your story', { multi: true, rows: 8 }),
                        React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: "Your portrait", value: draft.story.photo, onChange: v => update(['story', 'photo'], v) }),
                        React.createElement(BuildField, { label: "Little memories (comma separated)", value: draft.story.tags.join(', '), onChange: v => update(['story', 'tags'], v.split(',').map(x => x.trim()).filter(Boolean)) })),
                    tab === 'gallery' && React.createElement(BuilderPanel, { title: "Photographs", hint: "Add up to 20 photographs. Open a photograph below to upload, add a caption or remove it." },
                        toggle('gallery', 'Show photographs'),
                        draft.gallery.photos.map((photo, index) => {
                            const objectPhoto = photo !== null && typeof photo === 'object' && !Array.isArray(photo);
                            return React.createElement(BuilderPhotoDisclosure, { key: index, label: `Photograph ${index + 1}`, value: typeof photo === 'string' ? photo : photo?.src || '', caption: objectPhoto ? photo.caption : '' },
                                React.createElement(BuildPhotoField, { uploadScope: photoUploads, label: `Photograph ${index + 1}`, value: typeof photo === 'string' ? photo : typeof photo?.src === 'string' ? photo.src : '', onChange: v => {
                                        const next = objectPhoto ? { ...photo, src: v } : v;
                                        if (objectPhoto)
                                            delete next.alt;
                                        update(['gallery', 'photos', index], next);
                                    } }),
                                React.createElement(BuildField, { label: `Photograph ${index + 1} caption`, value: objectPhoto ? photo.caption || '' : '', onChange: caption => update(['gallery', 'photos', index, 'caption'], caption) }),
                                React.createElement("button", { type: "button", onClick: () => removePhoto(index) }, "Remove photograph"));
                        }),
                        draft.gallery.photos.length < 20 && React.createElement("button", { className: "builder-add-btn", onClick: () => { if (!photoUploads.pending())
                                update(['gallery', 'photos'], [...draft.gallery.photos, '']); } }, "Add photograph")),
                    tab === 'travel' && React.createElement(BuilderPanel, { title: "Guest details", hint: "Help your guests plan their visit. Add practical details for your actual venue." },
                        toggle('travel', 'Show guest details'),
                        field('travel', 'title', 'Heading'),
                        field('travel', 'intro', 'Welcome note', { multi: true }),
                        field('travel', 'address', 'Full venue address'),
                        field('travel', 'mapsLink', 'Google Maps link'),
                        rows(['travel', 'items'], draft.travel.items, [['label', 'Detail heading'], ['value', 'Details', 'multi']]),
                        React.createElement("button", { className: "builder-add-btn", onClick: () => update(['travel', 'items'], [...draft.travel.items, { label: 'Guest information', value: '' }]) }, "Add guest detail")),
                    tab === 'rsvp' && React.createElement(BuilderPanel, { title: "Your guest replies", hint: "The built-in form sends replies to your dashboard when the invitation is published." },
                        toggle('rsvp', 'Show RSVP'),
                        React.createElement(BuildSelect, { label: "Reply method", value: draft.rsvp.mode, options: [["native", "Built-in guest RSVP"], ["whatsapp", "WhatsApp"], ["form", "External form"]], onChange: v => update(['rsvp', 'mode'], v) }),
                        field('rsvp', 'heading', 'Heading'),
                        field('rsvp', 'subtext', 'Message', { multi: true }),
                        field('rsvp', 'btnText', 'Button label'),
                        draft.rsvp.mode === 'whatsapp' && field('rsvp', 'whatsapp', 'WhatsApp number with country code'),
                        draft.rsvp.mode === 'form' && field('rsvp', 'form_url', 'RSVP form URL', { type: 'url' }),
                        toggle('closing', 'Show closing message'),
                        field('closing', 'line', 'Closing message', { multi: true })),
                    React.createElement("div", { hidden: tab !== 'music' },
                        React.createElement(BuilderPanel, { title: "Music" },
                            React.createElement(MusicUploadPanel, { value: draft.music, nativeMusic: M.defaults.music, templateId: templateId, projectId: activeProjectId || projectId, scopeKey: projectId || 'new', user: user, disabled: blocked || Boolean(busy) || mediaUploading, onChange: value => update(['music'], value), onBusyChange: setMusicUploading, openSignIn: openSignIn, active: tab === 'music' }))))),
            React.createElement(BuilderProgressActions, { tabs: tabs, tab: tab, onTabChange: setTab, onPreview: preview, disabled: editorDisabled, hidePreview: Boolean(Studio) })),
        React.createElement("main", { className: "saas-builder-preview" },
            React.createElement("div", { className: "saas-builder-topbar" },
                React.createElement("div", { className: "builder-save-status" },
                    React.createElement("span", { className: "builder-status-dot" }),
                    React.createElement("span", null,
                        React.createElement("strong", null, activeProjectId ? templateName + ' invitation' : 'New ' + templateName + ' design'),
                        React.createElement("small", { role: "status" }, builderSaveMessage(status)))),
                window.EA_UI_PREVIEW === true && React.createElement(BuilderPreviewNotice, { compact: true }),
                React.createElement("div", { className: "saas-builder-actions" },
                    React.createElement(Action, { type: "button", variant: Studio ? 'text' : undefined, className: "desktop-reset-action", onClick: reset, disabled: editorDisabled }, "Reset"),
                    React.createElement(Action, { type: "button", variant: Studio ? 'outlined' : undefined, "aria-label": Studio ? (busy === 'save' ? 'Saving draft' : 'Save draft') : undefined, onClick: () => act('save'), disabled: editorDisabled, "aria-busy": busy === 'save' || undefined },
                        React.createElement(BuilderActionLabel, { full: busy === 'save' ? 'Saving…' : 'Save draft', compact: busy === 'save' ? 'Saving' : 'Save', busy: busy === 'save' })),
                    React.createElement(Action, { type: "button", variant: Studio ? 'outlined' : undefined, "aria-label": Studio ? "Preview so far" : undefined, className: "primary", onClick: preview, disabled: editorDisabled },
                        React.createElement(BuilderActionLabel, { full: "Preview so far", compact: Studio ? "Preview" : "Preview so far" })),
                    React.createElement(Action, { type: "button", variant: Studio ? 'contained' : undefined, className: "publish", onClick: () => act('publish'), disabled: editorDisabled || window.EA_UI_PREVIEW === true, "aria-busy": busy === 'publish' || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                        React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage || busy === 'publish', false, live), compact: builderPublishText(api, publishStage || busy === 'publish', true, live), busy: busy === 'publish' })))),
            React.createElement("div", { className: "saas-preview-label" }, "Live preview"),
            React.createElement("div", { className: "saas-preview-workspace" }, !blocked && !isPreviewMode && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: templateName, previewSrc: previewSrc })),
            React.createElement("div", { className: "saas-publish-bar" },
                React.createElement("div", { className: "saas-publish-template" },
                    React.createElement("div", null,
                        React.createElement("strong", null, templateName),
                        React.createElement("span", null, copy.footer))),
                React.createElement("button", { className: "saas-publish-btn", onClick: () => act('publish'), disabled: blocked || mediaUploading || Boolean(busy) || window.EA_UI_PREVIEW === true, "aria-busy": busy === 'publish' || undefined, title: window.EA_UI_PREVIEW === true ? "Publishing is unavailable in this UI preview." : undefined },
                    React.createElement(BuilderActionLabel, { full: builderPublishText(api, publishStage || busy === 'publish', false, live), busy: busy === 'publish' })))),
        React.createElement(BuilderPreviewWindow, { open: isPreviewMode && !blocked, onClose: returnToEditor, activeTemplate: activeTemplate, fallbackName: templateName, previewSrc: previewSrc })));
    return Studio ? React.createElement(Studio.Scope, null, studio) : studio;
}
