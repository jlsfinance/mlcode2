function useBuilderApi() {
    const context = window.EA_BUILDER_API_CONTEXT;
    return (context && typeof React.useContext === 'function' ? React.useContext(context) : null) || window.EA;
}
function builderAppPath(path) { return window.EA_APP?.path ? window.EA_APP.path(path) : path; }
function builderPhotoUrl(value) {
    return /^\/uploads\/(?:builder-templates|demo-templates|apology-assets)\//i.test(value) ? builderAppPath(value) : value;
}
function builderDraftKey(key, projectId) {
    const user = typeof loadUser === 'function' ? loadUser() : null;
    const project = projectId || new URLSearchParams(window.location.search || '').get('project') || 'new';
    return key + ':draft:' + encodeURIComponent(user?.id || user?.email || 'anonymous') + ':' + encodeURIComponent(project);
}
function readBuilderConfig(key) { try {
    return JSON.parse(window.localStorage.getItem(builderDraftKey(key)) || 'null');
}
catch (_) {
    return null;
} }
function readActiveBuilderConfig(key) {
    try {
        const scoped = window.sessionStorage.getItem(builderDraftKey(key));
        if (scoped)
            return JSON.parse(scoped);
    }
    catch (_) { }
    return readBuilderConfig(key);
}
function writeBuilderConfig(key, config) {
    const json = JSON.stringify(config);
    window.localStorage.setItem(builderDraftKey(key), json);
    try {
        window.sessionStorage.setItem(builderDraftKey(key), json);
        window.sessionStorage.setItem(key, json);
    }
    catch (_) { }
}
function builderPendingKey(templateId, projectId) {
    const template = TemplateCatalog.get(templateId);
    return template?.configKey && projectId ? builderDraftKey(template.configKey, projectId) + ':pending' : null;
}
function markBuilderDraftPending(templateId, projectId) {
    const key = builderPendingKey(templateId, projectId);
    if (!key)
        return;
    window.localStorage.setItem(key, '1');
    try {
        window.sessionStorage.setItem(key, '1');
    }
    catch (_) { }
}
function markBuilderDraftSaved(templateId, projectId, config) {
    const template = TemplateCatalog.get(templateId), key = builderPendingKey(templateId, projectId);
    if (!key)
        return;
    const scoped = builderDraftKey(template.configKey, projectId), json = JSON.stringify(config);
    if (window.localStorage.getItem(scoped) === json)
        window.localStorage.removeItem(key);
    try {
        if (window.sessionStorage.getItem(scoped) === json)
            window.sessionStorage.removeItem(key);
    }
    catch (_) { }
}
function readBuilderRecovery(templateId, project) {
    const template = TemplateCatalog.get(templateId), key = builderPendingKey(templateId, project?.id);
    if (!key)
        return null;
    for (const storage of ['sessionStorage', 'localStorage']) {
        try {
            const store = window[storage];
            if (!store?.getItem(key))
                continue;
            const config = JSON.parse(store.getItem(builderDraftKey(template.configKey, project.id)) || 'null');
            if (config && JSON.stringify(config) !== JSON.stringify(project.config || {}))
                return config;
            store.removeItem(key);
        }
        catch (_) { }
    }
    return null;
}
function BuilderRecoveryNotice({ onRestore, onUseSaved }) {
    return React.createElement("div", { className: "builder-recovery-notice", role: "status" },
        React.createElement("h2", null, "Keep your latest edits?"),
        React.createElement("p", null, "This device has changes that were not saved to your account. Choose which version to continue editing."),
        React.createElement("div", { style: { display: 'flex', flexWrap: 'wrap', gap: 12 } },
            React.createElement("button", { type: "button", className: "btn btn-primary", onClick: onRestore }, "Restore local edits"),
            React.createElement("button", { type: "button", className: "btn btn-secondary", onClick: onUseSaved }, "Use saved version")));
}
function validateBuilderMedia(config) {
    const visit = value => { if (typeof value === 'string' && /^data:image\//i.test(value))
        throw new Error('Replace embedded photographs using Upload from device before saving.'); if (value && typeof value === 'object')
        Object.values(value).forEach(visit); };
    visit(config);
}
function VerifiedLegacyBuilder({ editor: Editor, ...props }) {
    const api = useBuilderApi();
    const { projectId, template, user, openSignIn } = props;
    const [verified, setVerified] = React.useState(null), [recovery, setRecovery] = React.useState(null), [error, setError] = React.useState(''), [retry, setRetry] = React.useState(0);
    const ownerId = user?.id || null;
    React.useEffect(() => {
        if (!projectId)
            return;
        let cancelled = false;
        setVerified(null);
        setRecovery(null);
        setError('');
        if (!api?.isLoggedIn()) {
            setError('Sign in to open this saved invitation.');
            return;
        }
        api.getProject(projectId).then(({ project }) => {
            if (cancelled)
                return;
            if (!project || TemplateCatalog.normalizeId(project.template_id) !== template.id)
                throw new Error('This project does not belong to the selected design.');
            const local = readBuilderRecovery(template.id, project);
            if (local) {
                setRecovery({ project, local, ownerId });
                return;
            }
            writeBuilderConfig(template.configKey, project.config || {});
            setVerified({ project, ownerId });
        }).catch(err => { if (!cancelled)
            setError(err.message || 'Unable to load this invitation.'); });
        return () => { cancelled = true; };
    }, [projectId, template.id, user?.id, user?.email, retry]);
    const chooseVersion = restore => {
        if (!recovery || recovery.ownerId !== ownerId)
            return;
        const project = { ...recovery.project, config: restore ? recovery.local : recovery.project.config };
        writeBuilderConfig(template.configKey, project.config || {});
        if (!restore)
            markBuilderDraftSaved(template.id, project.id, project.config || {});
        setVerified({ project, ownerId, recovered: restore });
        setRecovery(null);
    };
    if (projectId && (verified?.project.id !== projectId || verified?.ownerId !== ownerId))
        return React.createElement("main", { className: "section builder-load-state" },
            React.createElement("div", { className: "wrap" },
                React.createElement("h1", null, "Your invitation"),
                recovery?.project.id === projectId && recovery.ownerId === ownerId ? React.createElement(BuilderRecoveryNotice, { onRestore: () => chooseVersion(true), onUseSaved: () => chooseVersion(false) }) : error ? React.createElement(React.Fragment, null,
                    React.createElement("p", { role: "alert" }, error),
                    React.createElement("button", { className: "btn btn-primary", onClick: () => api?.isLoggedIn() ? setRetry(v => v + 1) : openSignIn?.('builder') }, api?.isLoggedIn() ? 'Try again' : 'Sign in')) : React.createElement(BuilderLoadingStatus, { message: "Loading your saved invitation\u2026" })));
    return React.createElement(Editor, { ...props, key: projectId ? (projectId + ':' + ownerId) : 'new', verifiedProject: verified?.project, verifiedOwnerId: verified?.ownerId, recoveredDraft: verified?.recovered });
}
const BUILDER_AUTOSAVE_DELAY = 900;
function builderMusicConfig(value, nativeMusic) {
    const input = { ...(nativeMusic || {}), ...(value || {}) };
    return window.EverafterMusicConfig ? window.EverafterMusicConfig.normalize(input, nativeMusic) : input;
}
function builderNewDraftMusic(config, existing, templateId) {
    if (existing)
        return config;
    config = JSON.parse(JSON.stringify(config));
    if (config.gallery)
        config.gallery.photos = [];
    if (Array.isArray(config.story))
        config.story = config.story.map(row => ({ ...row, image: '' }));
    else if (config.story) {
        if ('photo' in config.story)
            config.story.photo = '';
        if (config.story.photoStrip)
            config.story.photoStrip.frames = [];
    }
    if (config.coupleSection?.moments)
        config.coupleSection.moments = config.coupleSection.moments.map(row => ({ ...row, image: '' }));
    if (Array.isArray(config.memories))
        config.memories = [];
    if (Array.isArray(config.events))
        config.events = config.events.map(row => ({ ...row, ...(Array.isArray(row.photos) ? { photos: [] } : {}), ...('image' in row ? { image: '' } : {}) }));
    const music = { ...(config.music || {}), source: 'template', enabled: true };
    const defaultMusic = window.EverafterEditorFlow?.definition(templateId)?.legacyBehavior?.defaultMusic;
    if (defaultMusic)
        music.src = builderAppPath(defaultMusic);
    return { ...config, music };
}
function useBuilderPhotoUploads({ templateId, projectId, user }) {
    const owner = user?.id || user?.email || 'anonymous';
    const key = JSON.stringify([templateId, projectId || 'new', owner]);
    const current = React.useRef(null);
    const [, refresh] = React.useState(0);
    if (!current.current || current.current.key !== key) {
        if (current.current)
            current.current.active = false;
        current.current = { key, active: true, tickets: new Set(), projectId: projectId || undefined };
    }
    const scope = current.current;
    React.useEffect(() => {
        scope.active = true;
        return () => { scope.active = false; scope.tickets.clear(); };
    }, [scope]);
    return React.useMemo(() => ({
        projectId: scope.projectId,
        get busy() { return scope.tickets.size > 0; },
        pending: () => scope.active && scope.tickets.size > 0,
        begin(fieldId) {
            if (!scope.active || scope.tickets.size)
                return null;
            const ticket = { fieldId, route: (window.location?.pathname || '') + (window.location?.search || '') };
            scope.tickets.add(ticket);
            refresh(value => value + 1);
            return ticket;
        },
        isCurrent(ticket) {
            const liveUser = typeof loadUser === 'function' ? loadUser() : user;
            return scope.active && current.current === scope && scope.tickets.has(ticket) &&
                (liveUser?.id || liveUser?.email || 'anonymous') === owner &&
                ticket.route === (window.location?.pathname || '') + (window.location?.search || '');
        },
        finish(ticket) {
            if (scope.tickets.delete(ticket) && scope.active && current.current === scope)
                refresh(value => value + 1);
        },
    }), [scope]);
}
function isLegacyGlobalSeedDraft(config, templateId) {
    const seed = window.EverafterEditorFlow.definition(templateId)?.legacyBehavior?.oldSeed;
    if (!seed || !config || typeof config !== "object")
        return false;
    const couple = config.couple || {};
    const bride = String(couple.bride || "").trim();
    const groom = String(couple.groom || "").trim();
    const venue = String(couple.venue || "").trim();
    const date = String(couple.date || "").trim();
    return bride === seed.bride && groom === seed.groom && (venue === seed.venue || date === seed.date);
}
function cloneDraft(value) {
    return JSON.parse(JSON.stringify(value));
}
function setDeepDraft(draft, path, value) {
    const next = cloneDraft(draft);
    if (path[0] === 'gallery' && path[1] === 'photos' && path[3] === 'caption') {
        const photo = next.gallery.photos[path[2]];
        if (typeof photo === 'string')
            next.gallery.photos[path[2]] = { src: photo };
    }
    let target = next;
    path.slice(0, -1).forEach((key) => { target = target[key]; });
    target[path[path.length - 1]] = value;
    if (typeof value === 'boolean' && path.length === 2 && (path[0] === 'visibility' || path[1] === 'show')) {
        const section = path[0] === 'visibility' ? path[1] : ({ invite: 'invitation', coupleSection: 'couple' }[path[0]] || path[0]);
        next.sections = { ...(next.sections || {}), [section]: value };
    }
    return next;
}
function builderTextSlotsForSource(templateId, path) {
    return (window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(templateId) || []).filter(slot => slot.kind === 'text' &&
        slot.sourcePath?.length === path.length && slot.sourcePath.every((key, index) => key === path[index]));
}
function rebaseBuilderSourceStyle(style, wording, slot) {
    delete style.text;
    if (style.richText) {
        const marks = window.EA_TEMPLATE_PRESENTATION.rebaseTextMarks(style.richText, wording, slot);
        if (marks)
            style.richText = marks;
        else
            delete style.richText;
    }
    return Object.keys(style).length > 0;
}
function setBuilderLayerSourceText(draft, slots, path, wording) {
    const next = setDeepDraft(draft, path, wording);
    for (const slot of slots) {
        const style = next.presentation?.[slot.id];
        if (style && !rebaseBuilderSourceStyle(style, wording, slot))
            delete next.presentation[slot.id];
    }
    return next;
}
function rebaseBuilderEventStyles(templateId, styles, key, wording) {
    for (const field of window.EA_TEMPLATE_PRESENTATION_SLOTS?.getEventFields(templateId) || []) {
        if (field.kind !== 'text' || field.sourceKey !== key || !styles?.[field.id]?.richText)
            continue;
        const style = { ...styles[field.id] };
        if (rebaseBuilderSourceStyle(style, wording, field))
            styles[field.id] = style;
        else
            delete styles[field.id];
    }
}
function reindexBuilderCollectionLayers(templateId, presentation, path, order) {
    if (!presentation)
        return presentation;
    const groups = new Map();
    for (const slot of window.EA_TEMPLATE_PRESENTATION_SLOTS?.getSlots(templateId) || []) {
        const source = slot.sourcePath || slot.presencePath;
        const row = source?.[path.length];
        if (!Number.isInteger(row) || !path.every((key, i) => source[i] === key))
            continue;
        const field = slot.id.replace(/\d+/, '#');
        if (!groups.has(field))
            groups.set(field, []);
        groups.get(field)[row] = slot.id;
    }
    const next = { ...presentation };
    for (const ids of groups.values()) {
        ids.forEach((id, index) => {
            const from = ids[order[index]];
            if (from && presentation[from])
                next[id] = presentation[from];
            else
                delete next[id];
        });
    }
    return next;
}
function setBuilderDetailValue(draft, templateId, path, value, linked = false) {
    const next = setDeepDraft(draft, path, value);
    if (Array.isArray(value) && draft.presentation && path[0] !== 'events') {
        const before = path.reduce((node, key) => node?.[key], draft);
        if (Array.isArray(before) && value.length <= before.length) {
            const order = value.map(row => before.indexOf(row));
            if (!order.includes(-1) && new Set(order).size === order.length) {
                next.presentation = reindexBuilderCollectionLayers(templateId, draft.presentation, path, order);
            }
        }
    }
    if (typeof value !== 'string')
        return next;
    if (path[0] === 'events' && path.length === 3) {
        const event = next.events[path[1]];
        rebaseBuilderEventStyles(templateId, event.fieldStyles, path[2], value);
        if (event.fieldStyles && !Object.keys(event.fieldStyles).length)
            delete event.fieldStyles;
        return next;
    }
    if (path[0] === 'presentation' && path[2] === 'text') {
        const style = next.presentation[path[1]];
        rebaseBuilderSourceStyle(style, value);
        style.text = value;
        return next;
    }
    for (const slot of builderTextSlotsForSource(templateId, path)) {
        const style = next.presentation?.[slot.id];
        if (!style || (!linked && Object.hasOwn(style, 'text')))
            continue;
        if (!rebaseBuilderSourceStyle(style, value, slot))
            delete next.presentation[slot.id];
    }
    return next;
}
function addDaysIso(iso, days) {
    if (!iso)
        return "";
    const [y, m, d] = iso.split("-").map(Number);
    const date = new Date(Date.UTC(y, (m || 1) - 1, d || 1));
    date.setUTCDate(date.getUTCDate() + days);
    return date.toISOString().slice(0, 10);
}
function buildCalendarUrls(couple, reversed = false) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(couple.date || ""))
        return { google: "", apple: "" };
    const parsedDate = new Date(couple.date + "T00:00:00Z");
    if (!Number.isFinite(parsedDate.getTime()) || parsedDate.toISOString().slice(0, 10) !== couple.date)
        return { google: "", apple: "" };
    const bride = couple.bride || "Bride";
    const groom = couple.groom || "Groom";
    const start = (couple.date || "2026-12-14").replace(/-/g, "");
    const end = addDaysIso(couple.date || "2026-12-14", 1).replace(/-/g, "");
    const title = reversed ? `${groom} weds ${bride}` : `${bride} weds ${groom}`;
    const location = couple.venue || "";
    const google = "https://calendar.google.com/calendar/render?" + new URLSearchParams({
        action: "TEMPLATE",
        text: title,
        dates: `${start}/${end}`,
        location,
    }).toString();
    const apple = "data:text/calendar;charset=utf8," + encodeURIComponent([
        "BEGIN:VCALENDAR",
        "VERSION:2.0",
        "BEGIN:VEVENT",
        `DTSTART:${start}`,
        `DTEND:${end}`,
        `SUMMARY:${title}`,
        `LOCATION:${location}`,
        "END:VEVENT",
        "END:VCALENDAR",
    ].join("\n"));
    return { google, apple };
}
function resolveWeddingAssetUrl(assetPath) {
    try {
        return new URL(assetPath.startsWith("/") ? builderAppPath(assetPath) : assetPath, window.location.origin + "/").href;
    }
    catch (_) {
        return assetPath;
    }
}
function BuilderOpeningStage({ templateId, tab, draft, onChange }) {
    if (!['opening', 'transition'].includes(tab))
        return null;
    const enabled = window.EverafterLegacyOptions.enabled(draft, 'opening');
    return React.createElement(BuilderPanel, { title: tab === 'opening' ? 'Opening' : 'Opening transition', hint: tab === 'opening' ? 'The first thing your guest sees. Continue through the editor in the same order as the invitation.' : window.EverafterEditorFlow.transitionHint(templateId) },
        tab === 'opening' && React.createElement(BuildToggle, { label: "Include the opening", checked: enabled, onChange: value => onChange(current => window.EverafterLegacyOptions.prepare({ ...current, sections: { ...current.sections, opening: value } }, templateId)) }),
        tab === 'opening' && typeof draft.gate?.hint === 'string' && React.createElement(BuildField, { label: "Opening gesture hint", value: draft.gate.hint, onChange: value => onChange(current => ({ ...current, gate: { ...current.gate, hint: value } })) }),
        !enabled && React.createElement("p", null, "The opening is switched off. Guests will start at the first page."));
}
const presentationSectionIds = Object.freeze({
    'Opening': 'opening', 'First page': 'hero', 'Formal invitation': 'invitation',
    'Celebrations': 'events', 'Story': 'story', 'Photographs': 'gallery',
    'Guest details': 'travel', 'Guest replies': 'rsvp', 'Closing': 'closing',
    'Countdown': 'countdown', 'Our moments': 'couple', 'Groom portrait': 'boy',
    'Bride portrait': 'girl', 'Scratch the date': 'scratch', 'Fireworks': 'pullRope'
});
function builderPresentationSection(templateId, slot, draft) {
    const story = window.EverafterApologyModel?.models?.[templateId];
    if (story) {
        const scene = slot.section === 'transition' ? 'opening' : slot.section;
        return { opening: scene === 'opening', previewId: scene, enabled: story.isSectionEnabled(draft, scene) };
    }
    const model = window.WeddingKeepsakeModel?.models?.[templateId]
        || window.RoyalGatewayModel?.models?.[templateId] || window.SaveTheDateModel?.models?.[templateId];
    if (model) {
        const section = model.sections.find(item => item.id === slot.section);
        const visibilityId = section?.visibilityId || section?.id;
        const optional = model.sectionOptions.some(item => item.id === visibilityId);
        return { opening: visibilityId === 'opening', previewId: section?.previewSection || section?.id,
            enabled: !optional || model.isSectionEnabled(draft, visibilityId) };
    }
    const special = window.EverafterEditorFlow.definition(templateId)?.presentationSections || {};
    const id = special[slot.section] || presentationSectionIds[slot.section] || slot.section;
    const section = window.EverafterLegacyOptions?.definitions(templateId, draft).find(item => item.id === id);
    return { opening: id === 'opening', enabled: !section ||
            window.EverafterLegacyOptions.enabled(draft, id, section.defaultEnabled) };
}
function BuilderNameOrder({ templateId, draft, setDraft, disabled }) {
    if (!draft?.couple)
        return null;
    const announcement = templateId === 'save-the-date';
    const groomLeads = window.EverafterTemplateOptions.groomFirst(templateId, draft);
    const bride = draft.couple.bride?.trim() || (announcement ? 'Partner B' : 'Bride');
    const groom = draft.couple.groom?.trim() || (announcement ? 'Partner A' : 'Groom');
    const [first, second] = groomLeads ? [groom, bride] : [bride, groom];
    const swap = () => setDraft(current => {
        const presentation = { ...current.presentation };
        presentation.nameOrder = { reversed: !presentation.nameOrder?.reversed };
        return { ...current, presentation };
    });
    return React.createElement("div", { className: "ea-name-order", role: "group", "aria-label": "Name order" },
        React.createElement("div", null,
            React.createElement("span", null, "Name order"),
            React.createElement("strong", { "aria-live": "polite", "aria-atomic": "true" },
                React.createElement("bdi", null, first),
                " ",
                announcement ? draft.separator : '&',
                " ",
                React.createElement("bdi", null, second))),
        React.createElement("button", { type: "button", disabled: disabled, onClick: swap },
            React.createElement("svg", { width: "18", height: "18", viewBox: "0 0 24 24", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.8", strokeLinecap: "round", strokeLinejoin: "round" },
                React.createElement("path", { d: "M3 8h17l-4-4m5 12H4l4 4" })),
            "Swap order"));
}
function InvitationCustomization({ templateId, tab, tabs, onSectionChange, draft, previewConfig, setDraft, uploadScope, disabled }) {
    useBuilderFieldVisibility();
    const Panel = window.BuilderCustomization;
    const template = TemplateCatalog.get(templateId);
    const keepsakeModel = window.WeddingKeepsakeModel?.models?.[templateId];
    const coverNameAnchors = keepsakeModel?.coverNameAnchors;
    const sectionForLayer = slot => builderPresentationSection(templateId, slot.eventField && !keepsakeModel?.eventSections ? { ...slot, section: 'events' } : slot, draft);
    const scope = template?.configKey && builderDraftKey(template.configKey, uploadScope?.projectId);
    const [preview, setPreview] = React.useState(null);
    const [previewOpen, setPreviewOpen] = React.useState(false);
    const open = previewOpen && preview?.scope === scope;
    const { enterPreview, returnToEditor: closePreview } = useBuilderPreviewNavigation(open, next => {
        setPreviewOpen(next);
        if (!next)
            setPreview(null);
    });
    React.useEffect(() => {
        if (!preview)
            return;
        if (preview.scope !== scope) {
            setPreviewOpen(false);
            setPreview(null);
        }
        return () => { try {
            window.sessionStorage.removeItem(preview.key);
        }
        catch (_) { } };
    }, [preview, scope]);
    if (!Panel)
        return null;
    const change = (id, patch) => setDraft(current => {
        const presentation = { ...current.presentation };
        const next = { ...presentation[id], ...patch };
        for (const key of Object.keys(next))
            if (next[key] === undefined)
                delete next[key];
        if (patch && Object.keys(next).length)
            presentation[id] = next;
        else
            delete presentation[id];
        return { ...current, presentation };
    });
    const changeCoverPosition = (id, patch) => setDraft(current => {
        if (!coverNameAnchors?.[id])
            return current;
        const positions = { ...current.coverNamePositions };
        if (patch)
            positions[id] = { ...coverNameAnchors[id], ...positions[id], ...patch };
        else
            delete positions[id];
        const next = { ...current };
        if (Object.keys(positions).length)
            next.coverNamePositions = positions;
        else
            delete next.coverNamePositions;
        return next;
    });
    const changeSlotText = (slot, text) => setDraft(current => {
        const presentation = { ...current.presentation };
        const entry = presentation[slot.id] || {};
        if (slot.singlePhotoSource) {
            if (text) {
                const { image, ...framing } = entry;
                if (Object.keys(framing).length)
                    presentation[slot.id] = framing;
                else
                    delete presentation[slot.id];
            }
            else
                delete presentation[slot.id];
            const photos = text ? [{ ...current.photos?.[0], src: text }] : [];
            return { ...current, photos, presentation };
        }
        const path = window.builderLayerSourcePath?.(current, slot);
        const customFields = window.EverafterEditorFlow?.definition(templateId)?.ui?.customWeddingFields;
        if (path && slot.kind === 'text' && (customFields || keepsakeModel?.linkedLayerWording || slot.inputType === 'time' || path.at(-1) === 'time')) {
            const slots = keepsakeModel?.linkedLayerWording ? builderTextSlotsForSource(templateId, path) : [slot];
            return setBuilderLayerSourceText(current, slots, path, text);
        }
        const changed = path && (!Object.hasOwn(entry, 'text') || slot.kind === 'image')
            ? setDeepDraft(current, path, text)
            : current;
        const next = { ...entry };
        if (slot.kind === 'image')
            delete next.image;
        else if (changed === current)
            next.text = text;
        if (next.richText) {
            const marks = window.EA_TEMPLATE_PRESENTATION.rebaseTextMarks?.(next.richText, text, slot);
            if (marks)
                next.richText = marks;
            else
                delete next.richText;
        }
        if (Object.keys(next).length)
            presentation[slot.id] = next;
        else
            delete presentation[slot.id];
        return { ...changed, presentation };
    });
    const selectLayerSection = slot => {
        const section = sectionForLayer(slot);
        if (!section.enabled || !onSectionChange || !window.matchMedia('(min-width: 821px)').matches)
            return;
        const ids = (tabs || []).map(item => Array.isArray(item) ? item[0] : item.id);
        const semantic = presentationSectionIds[slot.section] || slot.section;
        const alternatives = {
            hero: ['essentials', 'couple'], couple: ['essentials'], gallery: ['photos'], galleryPhotos: ['gallery', 'photos'],
            rsvp: ['closing'], travel: ['info', 'venue'], closing: ['rsvp'], countdown: ['essentials'],
            'First page': ['essentials'], 'Guest details': ['info', 'rsvp']
        };
        const next = [section.previewId, semantic, ...(alternatives[semantic] || []), ...(alternatives[slot.section] || [])]
            .find(id => ids.includes(id));
        if (next && next !== tab)
            onSectionChange(next);
    };
    const previewElement = (event, selected, onPick) => {
        if (disabled || uploadScope?.pending() || !template?.builderTemplatePath || !scope || previewOpen)
            return false;
        const isEvent = Number.isInteger(selected?.eventIndex);
        const slot = isEvent ? selected : window.EA_TEMPLATE_PRESENTATION.orderedSlots(window.EA_TEMPLATE_PRESENTATION_SLOTS.getSlots(templateId), templateId, draft.presentation?.nameOrder?.reversed).find(item => item.id === selected?.id);
        if (!slot)
            return false;
        const section = sectionForLayer(slot);
        if (!section.enabled)
            return 'hidden';
        try {
            const url = new URL(resolveWeddingAssetUrl(template.builderTemplatePath), window.location.origin);
            if (url.origin !== window.location.origin)
                return false;
            const key = scope + ':element:' + (window.crypto?.randomUUID?.() || Date.now().toString(36));
            const params = url.searchParams;
            params.set('draftKey', key);
            params.set('builder', '1');
            if (uploadScope?.projectId)
                params.set('project', uploadScope.projectId);
            params.set('frame', 'builder');
            params.set('silentPreview', '1');
            params.set('editorTemplate', templateId);
            params.set('editorSection', section.opening ? 'opening' : 'selected-element');
            params.set(section.opening ? 'intro' : 'skipIntro', '1');
            if (section.previewId)
                params.set('previewSection', section.previewId);
            window.sessionStorage.setItem(key, JSON.stringify(previewConfig || draft));
            setPreview({ key, scope, source: url.href, slot, onPick });
            enterPreview(event);
            return true;
        }
        catch (_) {
            return false;
        }
    };
    const changeEventAppearance = (slot, patch, text) => setDraft(current => {
        const index = slot.eventIndex;
        const field = slot.eventField;
        const row = current.events?.[index];
        if (!row || row.id !== slot.eventId)
            return current;
        const events = current.events.slice();
        const event = { ...row };
        const fieldStyles = { ...row.fieldStyles };
        const legacySlot = field === 'name' && window.EA_TEMPLATE_PRESENTATION_SLOTS?.getLegacyEventTitleSlot(templateId, row.id);
        const legacy = legacySlot && current.presentation?.[legacySlot.id];
        const contract = window.EA_TEMPLATE_PRESENTATION;
        const migratedNameStyle = field === 'name' && contract.normalizeTextStyle({ ...legacy, ...row.nameStyle });
        const sourceText = typeof text === 'string' && slot.sourceKey;
        const entry = { ...migratedNameStyle, ...(legacy?.richText && { richText: legacy.richText }), ...fieldStyles[field], ...patch };
        if (typeof text === 'string') {
            if (sourceText) {
                event[slot.sourceKey] = text;
                rebaseBuilderEventStyles(templateId, fieldStyles, slot.sourceKey, text);
            }
            else
                entry.text = text;
            if (entry.richText)
                entry.richText = contract.rebaseTextMarks?.(entry.richText, text, slot);
        }
        const style = patch !== null && contract.normalizeEventFieldStyle?.(templateId, field, entry);
        if (style)
            fieldStyles[field] = style;
        else
            delete fieldStyles[field];
        if (Object.keys(fieldStyles).length)
            event.fieldStyles = fieldStyles;
        else
            delete event.fieldStyles;
        if (field === 'name')
            delete event.nameStyle;
        events[index] = event;
        if (!legacy)
            return { ...current, events };
        const presentation = { ...current.presentation };
        const resetWording = patch && Object.hasOwn(patch, 'text') && patch.text === undefined;
        if (sourceText && Object.hasOwn(legacy, 'text'))
            presentation[legacySlot.id] = { text };
        else if (!resetWording && Object.hasOwn(legacy, 'text'))
            presentation[legacySlot.id] = { text: legacy.text };
        else
            delete presentation[legacySlot.id];
        return { ...current, events, presentation };
    });
    return React.createElement("div", { className: "ea-builder-design-tools" },
        React.createElement(Panel, { templateId: templateId, editorStep: tab, value: draft.presentation, draft: draft, renderedEvents: previewConfig?.events, onSlotChange: change, onSlotText: changeSlotText, onEventAppearance: changeEventAppearance, onTimeWording: (path, value, slot) => setDraft(current => setBuilderLayerSourceText(current, slot.sourcePath ? builderTextSlotsForSource(templateId, slot.sourcePath) : [], path, value)), coverNameAnchors: coverNameAnchors, onCoverPositionChange: changeCoverPosition, onSelectLayerSection: selectLayerSection, isSectionVisible: slot => sectionForLayer(slot).enabled, onPreviewElement: previewElement, photoField: BuildPhotoField, uploadScope: uploadScope, disabled: disabled }),
        open && React.createElement(BuilderPreviewWindow, { open: open, onClose: closePreview, activeTemplate: template, previewSrc: preview.source, selectedElement: preview.slot, onElementPick: preview.onPick && (slot => { preview.onPick(slot); closePreview(); }) }));
}
function buildBuilderPreviewSrc(builderTemplateUrl, templateId, previewVersion, previewSession, editorSection) {
    try {
        const url = new URL(builderTemplateUrl, window.location.origin + "/");
        const configKey = TemplateCatalog.get(templateId)?.configKey;
        if (configKey) {
            const draftKey = builderDraftKey(configKey);
            try {
                window.sessionStorage.setItem(draftKey, JSON.stringify(readBuilderConfig(configKey) || {}));
            }
            catch (_) { }
            url.searchParams.set('draftKey', draftKey);
        }
        url.searchParams.set("builder", "1");
        const projectId = new URLSearchParams(window.location.search).get('project') || window.EA_ACTIVE_PROJECT_ID;
        if (projectId)
            url.searchParams.set('project', projectId);
        url.searchParams.set("frame", "builder");
        url.searchParams.set("v", String(previewVersion));
        if (previewSession)
            url.searchParams.set("session", previewSession);
        if (editorSection) {
            url.searchParams.set('editorSection', editorSection);
            url.searchParams.set('editorTemplate', templateId);
            url.searchParams.set('silentPreview', '1');
            if (['opening', 'transition'].includes(editorSection))
                url.searchParams.set('intro', '1');
            else
                url.searchParams.set('skipIntro', '1');
        }
        return url.href;
    }
    catch (_) {
        const sep = String(builderTemplateUrl || "").includes("?") ? "&" : "?";
        const session = previewSession ? `&session=${encodeURIComponent(previewSession)}` : "";
        return `${builderTemplateUrl}${sep}builder=1&frame=builder&v=${previewVersion}${session}`;
    }
}
function prepareBuilderPreviewDocument(frame, doc) {
    try {
        const body = doc?.body;
        const html = doc?.documentElement;
        if (!doc || !html || !body)
            return;
        const params = new URL(frame.src, location.origin).searchParams;
        const step = params.get('editorSection');
        const templateId = params.get('editorTemplate');
        if (step) {
            html.dataset.editorPreviewSection = step;
            if (!['opening', 'transition'].includes(step) && frame.dataset.everafterPreviewInteracted !== '1') {
                const skip = window.EverafterEditorFlow?.definition(templateId)?.legacyBehavior?.skipPreview;
                if (skip && !doc.getElementById(skip.scene)?.classList.contains(skip.complete))
                    doc.getElementById(skip.trigger)?.click();
                if (templateId === 'dear-you' && !doc.getElementById('entryGate')?.classList.contains('gate-opened'))
                    doc.getElementById('entryGate')?.dispatchEvent(new frame.contentWindow.MouseEvent('dblclick', { bubbles: true }));
                const target = window.EverafterEditorFlow.target(templateId, step);
                const node = target && doc.querySelector(target);
                if (node && !node.hidden)
                    node.scrollIntoView({ behavior: 'instant', block: 'start' });
            }
            return;
        }
        html.dataset.everafterBuilderPreview = "1";
        body.dataset.everafterBuilderPreview = "1";
        try {
            frame.contentWindow.history.scrollRestoration = "manual";
        }
        catch (_) { }
        const resumeTop = Number(frame?.dataset?.everafterPreviewScrollY || 0);
        const shouldResumeEnteredPreview = Number.isFinite(resumeTop) && resumeTop > 8;
        const royalIntro = doc.getElementById("intro");
        if (royalIntro && royalIntro.classList?.contains("intro") && shouldResumeEnteredPreview) {
            royalIntro.classList.add("is-complete");
            body.classList.remove("intro-active");
        }
        if (shouldResumeEnteredPreview) {
            const moonlitIntro = doc.querySelector(".opening-film");
            const moonlitSkip = doc.querySelector(".op-skip");
            if (moonlitIntro && moonlitSkip && typeof moonlitSkip.click === "function") {
                moonlitSkip.click();
            }
        }
    }
    catch (_) { }
}
function resetBuilderPreviewScroll(frame, doc) {
    try {
        const win = frame?.contentWindow;
        if (!win || !doc)
            return;
        const src = frame.getAttribute("src") || "";
        if (frame.dataset.everafterResetSrc === src)
            return;
        frame.dataset.everafterResetSrc = src;
        let memoryKey = src;
        try {
            const url = new URL(src, window.location.href);
            url.searchParams.delete("v");
            memoryKey = `${url.pathname}?${url.searchParams.toString()}`;
        }
        catch (_) { }
        const previousMemoryKey = frame.dataset.everafterPreviewMemoryKey || "";
        if (previousMemoryKey && previousMemoryKey !== memoryKey) {
            frame.dataset.everafterPreviewScrollY = "0";
        }
        frame.dataset.everafterPreviewMemoryKey = memoryKey;
        const savedTop = previousMemoryKey === memoryKey ? Number(frame.dataset.everafterPreviewScrollY || 0) : 0;
        const targetTop = Number.isFinite(savedTop) && savedTop > 8 ? savedTop : 0;
        frame.dataset.everafterPreviewInteracted = "0";
        const reset = () => {
            try {
                if (frame.dataset.everafterPreviewInteracted === "1" || doc.documentElement?.dataset?.apologyPreviewSection || doc.documentElement?.dataset?.editorPreviewSection)
                    return;
                win.scrollTo({ top: targetTop, left: 0, behavior: "auto" });
                if (doc.documentElement)
                    doc.documentElement.scrollTop = targetTop;
                if (doc.body)
                    doc.body.scrollTop = targetTop;
                win.dispatchEvent(new Event("scroll"));
            }
            catch (_) { }
        };
        [0, 80, 260, 700, 1400, 2400, 3600].forEach((delay) => window.setTimeout(reset, delay));
    }
    catch (_) { }
}
function hideBuilderPreviewScrollbars(eventOrFrame) {
    const frame = eventOrFrame?.currentTarget || eventOrFrame;
    const apply = () => {
        try {
            const doc = frame?.contentDocument;
            const head = doc?.head || doc?.getElementsByTagName?.("head")?.[0];
            if (!doc || !head)
                return false;
            let style = doc.getElementById("builder-preview-scrollbar-hide");
            if (!style) {
                style = doc.createElement("style");
                style.id = "builder-preview-scrollbar-hide";
                head.appendChild(style);
            }
            style.textContent = `
        html, body {
          overflow-x: visible !important;
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        html, body, * {
          scrollbar-width: none !important;
          -ms-overflow-style: none !important;
        }
        html::-webkit-scrollbar,
        body::-webkit-scrollbar,
        *::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
          background: transparent !important;
        }
        html[data-everafter-builder-preview="1"],
        body[data-everafter-builder-preview="1"] {
          overscroll-behavior: contain !important;
          scroll-behavior: auto !important;
          touch-action: pan-y !important;
        }
        html[data-everafter-builder-preview="1"] .film-site,
        body[data-everafter-builder-preview="1"] .film-site,
        html[data-everafter-builder-preview="1"] .scene-tunnel,
        body[data-everafter-builder-preview="1"] .scene-tunnel {
          overflow: visible !important;
        }
        html[data-everafter-builder-preview="1"] .tunnel-sticky,
        body[data-everafter-builder-preview="1"] .tunnel-sticky {
          position: sticky !important;
          top: 0 !important;
        }
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-bg-lit {
          opacity: 1 !important;
          animation: none !important;
        }
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-dark-vignette {
          opacity: 0 !important;
        }
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-warm-glow,
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-jhoomer-glow,
        html[data-everafter-builder-preview="1"] .intro.is-lit .diya-floor-glow,
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-rose-scatter,
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-dust,
        html[data-everafter-builder-preview="1"] .intro.is-lit .intro-petals {
          opacity: 1 !important;
        }
        html[data-everafter-builder-preview="1"] .intro.show-names .intro-reveal::before,
        html[data-everafter-builder-preview="1"] .intro.show-names .intro-reveal::after {
          opacity: 1 !important;
          transform: translateX(-50%) scale(1) !important;
        }
        html[data-everafter-builder-preview="1"] .intro.show-names .intro-reveal::before {
          transform: translate(-50%, -50%) scale(1) !important;
        }
        html[data-everafter-builder-preview="1"] .intro.show-names .names,
        html[data-everafter-builder-preview="1"] .intro.show-date .ornament,
        html[data-everafter-builder-preview="1"] .intro.show-date .date,
        html[data-everafter-builder-preview="1"] .intro.show-venue .venue,
        html[data-everafter-builder-preview="1"] .intro.show-lotus .lotus-cta-group,
        html[data-everafter-builder-preview="1"] .intro.show-names .names .word {
          opacity: 1 !important;
          transform: translateX(-50%) translateY(0) scale(1) !important;
          transition-delay: 0ms !important;
        }
        html[data-everafter-builder-preview="1"] .intro.show-names .names .word {
          transform: translateY(0) scale(1) !important;
        }
        html[data-everafter-builder-preview="1"] .intro.show-lotus .lotus-cta-group {
          transform: translate(-50%, 0) scale(1) !important;
        }
      `;
            if (doc.documentElement) {
                doc.documentElement.dataset.everafterBuilderPreview = "1";
                doc.documentElement.style.scrollbarWidth = "none";
                doc.documentElement.style.overflowX = "visible";
                doc.documentElement.style.touchAction = "pan-y";
            }
            if (doc.body) {
                doc.body.dataset.everafterBuilderPreview = "1";
                doc.body.style.scrollbarWidth = "none";
                doc.body.style.overflowX = "visible";
                doc.body.style.touchAction = "pan-y";
            }
            prepareBuilderPreviewDocument(frame, doc);
            resetBuilderPreviewScroll(frame, doc);
            installBuilderPreviewScrollControl(frame, doc);
            return true;
        }
        catch (_) {
            return false;
        }
    };
    apply();
    window.setTimeout(apply, 80);
    window.setTimeout(apply, 350);
    window.setTimeout(apply, 1000);
    window.setTimeout(apply, 3000);
    window.setTimeout(apply, 4800);
}
function installBuilderPreviewScrollControl(frame, doc) {
    if (!frame || !doc || !frame.contentWindow || doc.__everafterBuilderScrollControl)
        return;
    doc.__everafterBuilderScrollControl = true;
    let lastTouchY = null;
    let lastUnlockAt = 0;
    const markInteracted = () => {
        try {
            frame.dataset.everafterPreviewInteracted = "1";
        }
        catch (_) { }
    };
    const currentScroll = () => (frame.contentWindow?.scrollY ||
        doc.documentElement?.scrollTop ||
        doc.body?.scrollTop ||
        0);
    const rememberScroll = () => {
        try {
            frame.dataset.everafterPreviewScrollY = String(Math.max(0, Math.round(currentScroll())));
        }
        catch (_) { }
    };
    const maxScroll = () => {
        const html = doc.documentElement;
        const body = doc.body;
        const height = Math.max(html?.scrollHeight || 0, body?.scrollHeight || 0);
        const viewport = frame.contentWindow?.innerHeight || html?.clientHeight || 0;
        return Math.max(0, height - viewport);
    };
    const applyScrollBy = (deltaY) => {
        const win = frame.contentWindow;
        if (!win || !deltaY || maxScroll() < 24)
            return;
        const before = currentScroll();
        try {
            win.scrollBy({ top: deltaY, left: 0, behavior: "auto" });
        }
        catch (_) {
            try {
                win.scrollBy(0, deltaY);
            }
            catch (__) { }
        }
        window.setTimeout(() => {
            if (Math.abs(currentScroll() - before) <= 2) {
                const top = Math.max(0, Math.min(maxScroll(), before + deltaY));
                if (doc.documentElement)
                    doc.documentElement.scrollTop = top;
                if (doc.body)
                    doc.body.scrollTop = top;
            }
            rememberScroll();
            try {
                win.dispatchEvent(new Event("scroll"));
            }
            catch (_) { }
        }, 20);
    };
    const nudgeNativeScroll = (deltaY, delay = 80) => {
        window.setTimeout(() => applyScrollBy(deltaY), delay);
    };
    const fallbackScrollIfNeeded = (before, deltaY, delay = 70) => {
        if (!deltaY || maxScroll() < 24)
            return;
        window.setTimeout(() => {
            if (Math.abs(currentScroll() - before) <= 2)
                applyScrollBy(deltaY);
        }, delay);
    };
    const unlockIntroIfNeeded = () => {
        let unlocked = false;
        const now = Date.now();
        if (now - lastUnlockAt < 260)
            return false;
        const skipIntro = doc.getElementById("skipIntro") || doc.querySelector(".skip-intro");
        if (doc.body?.classList?.contains("intro-active")) {
            if (skipIntro && typeof skipIntro.click === "function") {
                skipIntro.click();
                unlocked = true;
            }
            else {
                doc.body.classList.remove("intro-active");
                const intro = doc.getElementById("intro");
                if (intro)
                    intro.classList.add("is-complete");
                unlocked = true;
            }
        }
        const moonlitIntro = doc.querySelector(".opening-film");
        const moonlitSkip = doc.querySelector(".op-skip");
        if (moonlitIntro && moonlitSkip && typeof moonlitSkip.click === "function") {
            moonlitSkip.click();
            unlocked = true;
        }
        if (unlocked)
            lastUnlockAt = now;
        return unlocked;
    };
    doc.addEventListener("wheel", (event) => {
        markInteracted();
        const deltaY = event.deltaY || 0;
        const before = currentScroll();
        if (unlockIntroIfNeeded()) {
            if (event.cancelable)
                event.preventDefault();
            nudgeNativeScroll(deltaY || 280);
        }
        else {
            fallbackScrollIfNeeded(before, deltaY, 160);
        }
        window.setTimeout(rememberScroll, 80);
        window.setTimeout(rememberScroll, 260);
    }, { capture: true, passive: false });
    doc.addEventListener("pointerdown", markInteracted, { capture: true, passive: true });
    doc.addEventListener("touchstart", (event) => {
        markInteracted();
        lastTouchY = event.touches?.[0]?.clientY ?? null;
        unlockIntroIfNeeded();
        window.setTimeout(rememberScroll, 160);
    }, { capture: true, passive: true });
    doc.addEventListener("touchmove", (event) => {
        markInteracted();
        const currentY = event.touches?.[0]?.clientY ?? null;
        const deltaY = currentY == null || lastTouchY == null ? 240 : lastTouchY - currentY;
        lastTouchY = currentY;
        const before = currentScroll();
        if (unlockIntroIfNeeded()) {
            if (event.cancelable)
                event.preventDefault();
            nudgeNativeScroll(deltaY || 280);
        }
        else {
            fallbackScrollIfNeeded(before, deltaY || 240, 160);
        }
        window.setTimeout(rememberScroll, 120);
    }, { capture: true, passive: false });
    doc.addEventListener("keydown", markInteracted, { capture: true, passive: true });
    frame.contentWindow.addEventListener("scroll", rememberScroll, { passive: true });
}
function focusBuilderPreviewFrame(event) {
    try {
        const frame = event.currentTarget?.querySelector?.("iframe") || event.currentTarget;
        if (frame && typeof frame.focus === "function") {
            frame.focus({ preventScroll: true });
        }
    }
    catch (_) { }
}
function scrollBuilderEditorIntoView(event) {
    try {
        const root = event?.currentTarget?.closest?.(".saas-template-builder") || document;
        const editor = root.querySelector?.(".saas-builder-side");
        editor?.scrollIntoView?.({ behavior: "smooth", block: "start" });
    }
    catch (_) { }
}
function unlockBuilderPreviewIntro(frame, doc) {
    try {
        const royalSkip = doc.getElementById("skipIntro") || doc.querySelector(".skip-intro");
        if (doc.body?.classList?.contains("intro-active") && royalSkip && typeof royalSkip.click === "function") {
            royalSkip.click();
        }
        const moonlitSkip = doc.querySelector(".op-skip");
        if (moonlitSkip && typeof moonlitSkip.click === "function")
            moonlitSkip.click();
        prepareBuilderPreviewDocument(frame, doc);
        if (frame?.contentWindow)
            frame.contentWindow.dispatchEvent(new Event("scroll"));
    }
    catch (_) { }
}
function scrollBuilderPreviewToTab(templateId, tab, options = {}) {
    const delay = options.delay ?? 120;
    const attempts = options.attempts || [delay, delay + 520, delay + 1350];
    attempts.forEach((attemptDelay, index) => window.setTimeout(() => {
        try {
            const frame = document.querySelector(".saas-preview-workspace iframe") || document.querySelector(".saas-phone-preview iframe");
            const doc = frame?.contentDocument;
            const win = frame?.contentWindow;
            if (!frame || !doc || !win)
                return;
            unlockBuilderPreviewIntro(frame, doc);
            const selector = window.EverafterEditorFlow.definition(templateId)?.previewTabs?.[tab];
            if (!selector)
                return;
            const target = doc.querySelector(selector);
            if (!target)
                return;
            const top = Math.max(0, target.getBoundingClientRect().top + (win.scrollY || doc.documentElement?.scrollTop || 0) - 8);
            win.scrollTo({ top, left: 0, behavior: options.instant || index > 0 ? "auto" : "smooth" });
            window.setTimeout(() => {
                try {
                    win.dispatchEvent(new Event("scroll"));
                }
                catch (_) { }
            }, 220);
        }
        catch (_) { }
    }, attemptDelay));
}
function BuilderLoadingStatus({ message, compact = false }) {
    const Status = window.EverafterLoading?.Status;
    return Status ? React.createElement(Status, { message: message, compact: compact }) : React.createElement("div", { role: "status" }, message);
}
function BuilderActionLabel({ full, compact, busy = false }) {
    const BusyLabel = window.EverafterLoading?.BusyLabel;
    const labels = (React.createElement(React.Fragment, null,
        React.createElement("span", { className: "builder-label-full" }, full),
        React.createElement("span", { className: "builder-label-compact" }, compact || full)));
    return busy && BusyLabel ? React.createElement(BusyLabel, { busy: true }, labels) : labels;
}
const BUILDER_MOBILE_VIEWPORT = { width: 390, height: 844 };
function currentBuilderPreviewDocument(frame, source, allowInteractive = false) {
    try {
        const doc = frame?.contentDocument;
        if (!doc?.documentElement || !doc.body || (doc.readyState !== "complete" && !(allowInteractive && doc.readyState === 'interactive')))
            return null;
        const expected = new URL(source, window.location.href);
        const actual = new URL(doc.URL);
        expected.hash = "";
        actual.hash = "";
        if (expected.origin !== window.location.origin || actual.href !== expected.href)
            return null;
        return doc;
    }
    catch (_) {
        return null;
    }
}
function builderLayerPreviewTarget(doc, slot) {
    const node = doc.querySelector(slot.selector);
    if (node?.closest('[data-ea-section-hidden]'))
        return null;
    if (!node && slot.eventField && Number.isInteger(slot.previewIndex)) {
        doc.querySelector('.event-pill:not(.is-active) [data-ea-event-name="' + slot.previewIndex + '"]')
            ?.closest('.event-pill')?.click();
    }
    const panel = node?.closest('[role=tabpanel][hidden]');
    const panelTab = panel && doc.getElementById(panel.getAttribute('aria-labelledby'));
    if (panelTab?.getAttribute('role') === 'tab')
        panelTab.click();
    const details = node?.closest('details:not([open])');
    if (details && !node.closest('summary'))
        details.open = true;
    if (node)
        doc.defaultView?.EverafterRevealLayer?.(node);
    return node;
}
window.builderLayerPreviewTarget = builderLayerPreviewTarget;
function locateBuilderPreviewElement(frame, doc, slot) {
    if (!slot?.selector)
        return undefined;
    let timer, attempts = 0;
    const stop = () => {
        window.clearTimeout(timer);
        doc.removeEventListener('pointerdown', stop);
        doc.removeEventListener('wheel', stop);
        doc.removeEventListener('keydown', stop);
    };
    const find = () => {
        const layer = builderLayerPreviewTarget(doc, slot);
        const target = layer && (doc.defaultView?.EverafterLayerPreviewSurface?.(layer) || layer);
        if (target?.getClientRects().length && !target.closest('[hidden], [data-ea-section-hidden], [inert]')) {
            frame.dataset.everafterPreviewInteracted = "1";
            target.scrollIntoView({ block: 'center', behavior: 'instant' });
            target.setAttribute('data-ea-presentation-in-focus', '');
            if (!frame.contentWindow?.matchMedia('(prefers-reduced-motion: reduce)').matches) {
                target.animate?.([{ outline: '3px solid #63a488' }, { outline: '3px solid transparent' }], { duration: 1300 });
            }
            stop();
        }
        else if (attempts++ < 25)
            timer = window.setTimeout(find, 120);
        else
            stop();
    };
    doc.addEventListener('pointerdown', stop);
    doc.addEventListener('wheel', stop, { passive: true });
    doc.addEventListener('keydown', stop);
    timer = window.setTimeout(find, 180);
    return stop;
}
function enableBuilderElementPicking(doc, templateId, onPick) {
    const registry = window.EA_TEMPLATE_PRESENTATION_SLOTS;
    const source = registry.getSlots(templateId).filter(slot => !slot.eventTitleScene);
    const slots = window.EA_TEMPLATE_PRESENTATION.orderedSlots(source, templateId, doc.documentElement.hasAttribute('data-ea-names-reversed'));
    const eventNames = registry.supportsEventNameStyle?.(templateId);
    const selectors = slots.map(slot => ':is(' + slot.selector + '):hover');
    if (eventNames)
        selectors.push('[data-ea-event-name]:hover', '[data-ea-event-field][data-ea-event-index]:hover');
    const style = doc.createElement('style');
    style.textContent = selectors.join(',') +
        '{outline:2px dashed #19786a!important;outline-offset:2px;cursor:crosshair!important}' +
        slots.filter(slot => slot.pickPointerEvents).map(slot => slot.selector + '{pointer-events:auto!important}').join('');
    doc.head.appendChild(style);
    const pick = event => {
        for (const node of event.composedPath()) {
            if (!node.matches)
                continue;
            const eventField = eventNames ? node.getAttribute?.('data-ea-event-field') : null;
            const eventIndex = eventNames ? node.getAttribute?.(eventField ? 'data-ea-event-index' : 'data-ea-event-name') : null;
            const slot = /^\d+$/.test(eventIndex ?? '') ? { eventIndex: Number(eventIndex), eventField: eventField || 'name' } : slots.find(item => node.matches(item.selector) &&
                (item.match === 'all' || doc.querySelector(item.selector) === node));
            if (!slot)
                continue;
            event.preventDefault();
            event.stopImmediatePropagation();
            onPick({ ...slot, snapshot: window.builderLayerSnapshot?.(node) });
            return;
        }
    };
    doc.addEventListener('click', pick, true);
    return () => { doc.removeEventListener('click', pick, true); style.remove(); };
}
function BuilderPhonePreview({ activeTemplate, fallbackName, previewSrc, onRequestClose, freezeSource = false, selectedElement, onElementPick }) {
    const screenRef = React.useRef(null);
    const frameRef = React.useRef(null);
    const readinessCheck = React.useRef(null);
    const initialSource = React.useRef(previewSrc);
    const frameKeyCleanup = React.useRef(null);
    const closePreview = React.useRef(onRequestClose);
    const iframeSrc = freezeSource ? initialSource.current : previewSrc;
    const [visible, setVisible] = React.useState(false);
    const [loaded, setLoaded] = React.useState(false);
    const [loadFailed, setLoadFailed] = React.useState(false);
    const [retry, setRetry] = React.useState(0);
    const [viewportBox, setViewportBox] = React.useState({ width: BUILDER_MOBILE_VIEWPORT.width, height: BUILDER_MOBILE_VIEWPORT.height });
    React.useEffect(() => { closePreview.current = onRequestClose; }, [onRequestClose]);
    React.useEffect(() => () => frameKeyCleanup.current?.(), []);
    React.useLayoutEffect(() => {
        const screen = screenRef.current;
        if (!screen)
            return undefined;
        const measure = () => {
            const rect = screen.getBoundingClientRect();
            setVisible(rect.width > 0 && rect.height > 0);
            if (rect.width <= 0 || rect.height <= 0)
                return;
            setViewportBox({
                width: Math.max(1, Math.round(rect.width)),
                height: Math.max(1, Math.round(rect.height)),
            });
        };
        measure();
        let resizeObserver = null;
        if (typeof ResizeObserver !== "undefined") {
            resizeObserver = new ResizeObserver(measure);
            resizeObserver.observe(screen);
        }
        window.addEventListener("resize", measure);
        return () => {
            if (resizeObserver)
                resizeObserver.disconnect();
            window.removeEventListener("resize", measure);
        };
    }, []);
    const title = (activeTemplate?.name || fallbackName || "Invitation") + " preview";
    const onFrameReady = (frame, doc) => {
        hideBuilderPreviewScrollbars(frame);
        setLoaded(true);
        setLoadFailed(false);
        frameKeyCleanup.current?.();
        frameKeyCleanup.current = null;
        if (!closePreview.current)
            return;
        try {
            const escape = (keyEvent) => {
                if (keyEvent.key !== 'Escape')
                    return;
                keyEvent.preventDefault();
                keyEvent.stopPropagation();
                closePreview.current?.();
            };
            doc?.addEventListener('keydown', escape, true);
            const stopLocating = locateBuilderPreviewElement(frame, doc, selectedElement);
            const stopPicking = onElementPick && enableBuilderElementPicking(doc, activeTemplate.id, onElementPick);
            frameKeyCleanup.current = () => { doc?.removeEventListener('keydown', escape, true); stopLocating?.(); stopPicking?.(); };
        }
        catch (_) { }
    };
    React.useLayoutEffect(() => {
        const frame = frameRef.current;
        let stopped = false, timer = null, readyDoc = null, attempts = 0;
        setLoaded(false);
        setLoadFailed(false);
        frameKeyCleanup.current?.();
        frameKeyCleanup.current = null;
        const check = (eventFrame = frame) => {
            if (stopped || !visible || !frame || eventFrame !== frame || frameRef.current !== frame)
                return false;
            const doc = currentBuilderPreviewDocument(frame, iframeSrc, Boolean(onElementPick));
            if (!doc)
                return false;
            if (timer !== null)
                window.clearTimeout(timer);
            timer = null;
            if (readyDoc !== doc) {
                readyDoc = doc;
                onFrameReady(frame, doc);
            }
            return true;
        };
        readinessCheck.current = check;
        const poll = () => {
            if (stopped || check())
                return;
            if (++attempts >= 150) {
                setLoadFailed(true);
                return;
            }
            timer = window.setTimeout(poll, 200);
        };
        if (visible && frame)
            poll();
        return () => {
            stopped = true;
            if (timer !== null)
                window.clearTimeout(timer);
            if (readinessCheck.current === check)
                readinessCheck.current = null;
            frameKeyCleanup.current?.();
            frameKeyCleanup.current = null;
        };
    }, [iframeSrc, visible, retry]);
    const onFrameLoad = (event) => readinessCheck.current?.(event.currentTarget);
    return (React.createElement("div", { className: "builder-phone-emu phone-emu-wrap" },
        React.createElement("div", { className: "phone-emu-frame", onClick: focusBuilderPreviewFrame },
            React.createElement("div", { className: "phone-emu-bezel" },
                React.createElement("div", { className: "phone-emu-screen", ref: screenRef },
                    React.createElement("div", { className: "phone-emu-mobile-viewport", style: {
                            width: viewportBox.width,
                            height: viewportBox.height,
                            transform: "none",
                        } },
                        visible && React.createElement("iframe", { key: iframeSrc + ':' + retry, ref: frameRef, title: title, src: iframeSrc, allow: "autoplay 'none'", onLoad: onFrameLoad, tabIndex: 0, style: onElementPick && !loaded ? { visibility: 'hidden' } : undefined, "data-ea-element-preview": selectedElement ? '' : undefined }),
                        visible && !loaded && (loadFailed
                            ? React.createElement("div", { className: "builder-preview-loading builder-preview-load-error", role: "alert" },
                                React.createElement("p", null, "The preview is taking longer than expected. Your edits are safe."),
                                React.createElement("button", { type: "button", className: "btn btn-secondary", onClick: (event) => { event.stopPropagation(); setRetry(value => value + 1); } }, "Retry preview"))
                            : React.createElement("div", { className: "builder-preview-loading" },
                                React.createElement(BuilderLoadingStatus, { message: "Loading preview\u2026" }))))),
                React.createElement("div", { className: "phone-emu-island" },
                    React.createElement("span", { className: "phone-emu-island-dot" }),
                    React.createElement("span", { className: "phone-emu-island-bar" })),
                React.createElement("span", { className: "phone-emu-btn phone-emu-btn-mute" }),
                React.createElement("span", { className: "phone-emu-btn phone-emu-btn-vup" }),
                React.createElement("span", { className: "phone-emu-btn phone-emu-btn-vdown" }),
                React.createElement("span", { className: "phone-emu-btn phone-emu-btn-power" })))));
}
function BuilderPreviewWindow({ open, onClose, activeTemplate, fallbackName, previewSrc, selectedElement, onElementPick }) {
    const dialogRef = React.useRef(null);
    const backdropStart = React.useRef(false);
    const titleId = React.useRef('builder-preview-title-' + Math.random().toString(36).slice(2, 9));
    const templateName = activeTemplate?.name || fallbackName || 'Invitation';
    React.useLayoutEffect(() => {
        const dialog = dialogRef.current;
        if (!dialog || !open)
            return undefined;
        const body = document.body;
        const page = document.documentElement;
        const oldBodyOverflow = body.style.overflow;
        const oldPageOverflow = page.style.overflow;
        const oldOverscroll = page.style.overscrollBehavior;
        body.style.overflow = 'hidden';
        page.style.overflow = 'hidden';
        page.style.overscrollBehavior = 'none';
        if (!dialog.open)
            dialog.showModal();
        dialog.querySelector('.builder-return-action')?.focus({ preventScroll: true });
        return () => {
            if (dialog.open)
                dialog.close();
            body.style.overflow = oldBodyOverflow;
            page.style.overflow = oldPageOverflow;
            page.style.overscrollBehavior = oldOverscroll;
            backdropStart.current = false;
        };
    }, [open]);
    const isOutsideSheet = (event) => {
        if (event.target !== event.currentTarget)
            return false;
        const rect = event.currentTarget.getBoundingClientRect();
        return event.clientX < rect.left || event.clientX > rect.right || event.clientY < rect.top || event.clientY > rect.bottom;
    };
    return (React.createElement("dialog", { ref: dialogRef, className: "builder-preview-sheet", "aria-labelledby": titleId.current, onCancel: (event) => { event.preventDefault(); onClose(); }, onClose: () => { if (open)
            onClose(); }, onPointerDown: (event) => { backdropStart.current = isOutsideSheet(event); }, onClick: (event) => { if (backdropStart.current && isOutsideSheet(event))
            onClose(); backdropStart.current = false; } },
        React.createElement("header", { className: "builder-preview-sheet-header" },
            React.createElement("span", { className: "builder-preview-sheet-handle", "aria-hidden": "true" }),
            React.createElement("div", { className: "builder-preview-sheet-toolbar" },
                React.createElement("button", { type: "button", className: "builder-return-action", onClick: onClose },
                    React.createElement("span", { "aria-hidden": "true" }, "\u2190"),
                    " Back to editing"),
                React.createElement("div", { className: "builder-preview-sheet-heading" },
                    React.createElement("span", null, onElementPick ? 'Tap text or a photo to edit' : 'Preview so far'),
                    React.createElement("h2", { className: "builder-preview-sheet-title", id: titleId.current }, templateName)),
                React.createElement("button", { type: "button", className: "builder-preview-sheet-close", "aria-label": "Close", onClick: onClose },
                    React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" },
                        React.createElement("path", { d: "m6 6 12 12M18 6 6 18" })),
                    React.createElement("span", null, "Close")))),
        React.createElement("div", { className: "builder-preview-sheet-body" }, open && React.createElement(BuilderPhonePreview, { activeTemplate: activeTemplate, fallbackName: fallbackName, previewSrc: previewSrc, onRequestClose: onClose, freezeSource: true, selectedElement: selectedElement, onElementPick: onElementPick }))));
}
function useBuilderPreviewPolish(deps) {
    React.useEffect(() => {
        const run = () => {
            document.querySelectorAll(".saas-preview-workspace iframe, .builder-preview-sheet iframe").forEach((frame) => {
                hideBuilderPreviewScrollbars(frame);
            });
        };
        const timers = [0, 120, 420, 1100, 2200].map((delay) => window.setTimeout(run, delay));
        return () => timers.forEach((timer) => window.clearTimeout(timer));
    }, deps);
}
function syncBuilderProjectUrl(templateId, projectId, api = window.EA) {
    if (api?.isAdminEditor)
        return api.syncProjectUrl(templateId, projectId);
    if (!templateId || !projectId)
        return;
    window.EA_ACTIVE_PROJECT_ID = projectId;
    try {
        window.localStorage.setItem("ea-project-id-" + templateId, projectId);
    }
    catch (_) { }
    const path = builderAppPath(`/builder/${templateId}?project=${encodeURIComponent(projectId)}`);
    if (window.location.pathname + window.location.search === path)
        return;
    window.history.replaceState({ ...window.history.state, view: "builder", templateId, projectId }, "", path);
}
function useLoadedProjectConfig({ projectId, templateId, user, verifiedProject, verifiedOwnerId, recoveredDraft, setActiveProjectId, setDraft, makeDraft, writeConfig, setPreviewVersion, setSavedAt, onConfigLoaded, loadPendingRef }) {
    const api = useBuilderApi();
    const makeDraftRef = React.useRef(makeDraft);
    React.useEffect(() => { makeDraftRef.current = makeDraft; });
    React.useEffect(() => {
        setActiveProjectId(projectId || null);
        if (!projectId || !api?.isLoggedIn())
            return;
        if (verifiedProject?.id === projectId && verifiedOwnerId === user?.id && TemplateCatalog.normalizeId(verifiedProject.template_id) === templateId) {
            if (loadPendingRef)
                loadPendingRef.current = false;
            setSavedAt(recoveredDraft ? 'Restored on this device. Save draft to update your account.' : verifiedProject.has_unpublished_changes ? builderDraftMessage(verifiedProject, api) : 'Loaded');
            return;
        }
        let cancelled = false;
        if (loadPendingRef)
            loadPendingRef.current = true;
        api.getProject(projectId)
            .then((res) => {
            if (cancelled)
                return;
            const project = res.project;
            if (!project || TemplateCatalog.normalizeId(project.template_id) !== templateId) {
                setActiveProjectId(null);
                window.history.replaceState({ view: "builder", templateId, projectId: null }, "", builderAppPath(`/builder/${templateId}`));
                return;
            }
            const loadedConfig = project.config || {};
            writeConfig(loadedConfig);
            if (typeof onConfigLoaded === "function")
                onConfigLoaded(loadedConfig);
            setDraft(makeDraftRef.current(loadedConfig));
            setSavedAt(project.has_unpublished_changes ? builderDraftMessage(project, api) : "Loaded");
            setPreviewVersion((v) => v + 1);
        })
            .catch(() => { })
            .finally(() => { if (loadPendingRef)
            loadPendingRef.current = false; });
        return () => {
            cancelled = true;
            if (loadPendingRef)
                loadPendingRef.current = false;
        };
    }, [projectId, templateId, user?.id, user?.email, verifiedProject, verifiedOwnerId, recoveredDraft]);
}
const BUILDER_ACCOUNT_SAVING = 'Saving to your account…';
function useBuilderAutosave({ config, activeProjectId, templateId, user, writeConfig, setPreviewVersion, setSavedAt, skipNextRef, loadPendingRef, uploading = false, photoUploads }) {
    const api = useBuilderApi();
    React.useEffect(() => {
        if (uploading)
            return;
        if (skipNextRef?.current) {
            skipNextRef.current = false;
            return;
        }
        if (loadPendingRef?.current)
            return;
        let cancelled = false;
        try {
            writeConfig(config);
            markBuilderDraftPending(templateId, activeProjectId);
            setSavedAt('Saved on this device');
        }
        catch (err) {
            setSavedAt('Save failed: ' + err.message);
            return;
        }
        const id = window.setTimeout(async () => {
            if (cancelled || loadPendingRef?.current || photoUploads?.pending())
                return;
            try {
                setPreviewVersion(v => v + 1);
                if (activeProjectId && api?.isLoggedIn() && window.EA_UI_PREVIEW !== true) {
                    validateBuilderMedia(config);
                    setSavedAt(BUILDER_ACCOUNT_SAVING);
                    const saved = await api.saveProject(activeProjectId, config, builderProjectName(config, templateId));
                    markBuilderDraftSaved(templateId, activeProjectId, config);
                    if (!cancelled)
                        setSavedAt(builderDraftMessage(saved?.project, api));
                }
            }
            catch (err) {
                if (!cancelled)
                    setSavedAt('Save failed: ' + err.message);
            }
        }, BUILDER_AUTOSAVE_DELAY);
        return () => { cancelled = true; window.clearTimeout(id); };
    }, [config, activeProjectId, templateId, user?.id, user?.email, uploading]);
}
function keepBuilderFieldVisible(root, view = window, doc = document) {
    const field = doc.activeElement;
    if (!root?.contains(field) || !field?.matches('input:not([type="file"]),textarea,select'))
        return;
    const viewport = view.visualViewport;
    const viewportTop = viewport?.offsetTop || 0;
    const viewportBottom = viewportTop + (viewport?.height || view.innerHeight);
    const top = Math.max(viewportTop, doc.querySelector('.nav')?.getBoundingClientRect().bottom || 0) + 12;
    const bottom = Math.min(viewportBottom, root.querySelector('.ap-builder-savebar, .saas-builder-topbar')?.getBoundingClientRect().top ?? viewportBottom) - 12;
    const available = bottom - top;
    if (available <= 0)
        return;
    const rect = field.getBoundingClientRect();
    if (rect.top >= top && (rect.bottom <= bottom || (rect.height > available && rect.top <= top + 1)))
        return;
    const targetTop = rect.height > available ? top : top + (available - rect.height) / 2;
    view.scrollBy({ top: rect.top - targetTop, left: 0, behavior: 'instant' });
}
function useBuilderFieldVisibility() {
    React.useEffect(() => {
        const editor = document.querySelector('.saas-template-builder');
        if (!editor)
            return;
        let frame;
        const keepVisible = () => {
            if (window.matchMedia?.('(min-width: 821px)').matches)
                return;
            if (frame)
                window.cancelAnimationFrame(frame);
            frame = window.requestAnimationFrame(() => keepBuilderFieldVisible(editor));
        };
        editor.addEventListener('focusin', keepVisible);
        window.addEventListener('resize', keepVisible);
        window.visualViewport?.addEventListener('resize', keepVisible);
        return () => {
            if (frame)
                window.cancelAnimationFrame(frame);
            editor.removeEventListener('focusin', keepVisible);
            window.removeEventListener('resize', keepVisible);
            window.visualViewport?.removeEventListener('resize', keepVisible);
        };
    }, []);
}
function useBuilderPreviewNavigation(isPreviewMode, setIsPreviewMode) {
    const editorPosition = React.useRef(null);
    const previousMode = React.useRef(isPreviewMode);
    const previewHistory = React.useRef(null);
    React.useLayoutEffect(() => () => previewHistory.current?.dispose(), []);
    React.useLayoutEffect(() => {
        if (previousMode.current === isPreviewMode)
            return;
        previousMode.current = isPreviewMode;
        const root = document.querySelector('.saas-template-builder');
        if (!isPreviewMode && editorPosition.current) {
            const position = editorPosition.current;
            editorPosition.current = null;
            window.requestAnimationFrame(() => {
                const form = root?.querySelector('.saas-builder-form');
                if (form)
                    form.scrollTop = position.formTop;
                window.scrollTo({ top: position.pageTop, left: position.pageLeft, behavior: 'instant' });
                if (position.trigger?.isConnected)
                    position.trigger.focus({ preventScroll: true });
            });
        }
    }, [isPreviewMode]);
    return {
        enterPreview(event) {
            if (!isPreviewMode) {
                const form = document.querySelector('.saas-template-builder .saas-builder-form');
                editorPosition.current = { pageTop: window.scrollY || 0, pageLeft: window.scrollX || 0, formTop: form?.scrollTop || 0, trigger: event?.currentTarget || document.activeElement };
                previewHistory.current = window.EA_DIALOG_HISTORY?.open('builder-preview', () => {
                    previewHistory.current = null;
                    setIsPreviewMode(false);
                });
            }
            setIsPreviewMode(true);
        },
        returnToEditor() {
            previewHistory.current?.close();
            previewHistory.current = null;
            setIsPreviewMode(false);
        },
    };
}
function BuilderProgressActions({ tabs, tab, onTabChange, onPreview, disabled = false, hidePreview = false }) {
    const Studio = window.EverafterWeddingStudio;
    const Action = Studio?.useActive() ? Studio.Button : 'button';
    const sections = tabs.map(item => Array.isArray(item) ? { id: item[0], label: item[1] } : item);
    const index = sections.findIndex(item => item.id === tab);
    const next = sections[index + 1];
    const advance = () => {
        if (!next || disabled)
            return;
        onTabChange(next.id);
        window.requestAnimationFrame(() => {
            const form = document.querySelector('.saas-template-builder .saas-builder-form');
            if (!form)
                return;
            form.scrollTop = 0;
            if (window.matchMedia('(max-width: 820px)').matches)
                form.scrollIntoView({ block: 'start', behavior: 'instant' });
            form.querySelector('.builder-panel-title h3')?.focus({ preventScroll: true });
        });
    };
    if (!next && hidePreview)
        return null;
    return (React.createElement("div", { className: 'builder-progress-actions' + (next ? '' : ' is-last-section'), "aria-label": "Invitation editing actions" },
        React.createElement("p", null,
            index + 1,
            " of ",
            sections.length,
            React.createElement("span", { "aria-hidden": "true" }, " \u00B7 "),
            sections[index]?.label),
        React.createElement("div", { className: "builder-progress-buttons" },
            !hidePreview && React.createElement(Action, { type: "button", className: "builder-preview-so-far", onClick: onPreview, disabled: disabled },
                React.createElement("svg", { viewBox: "0 0 24 24", width: "18", height: "18", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" },
                    React.createElement("path", { d: "M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" }),
                    React.createElement("circle", { cx: "12", cy: "12", r: "3" })),
                "Preview so far"),
            next && React.createElement(Action, { type: "button", className: "builder-next-section", onClick: advance, disabled: disabled, "aria-label": 'Next section: ' + next.label },
                "Next section ",
                React.createElement("span", { "aria-hidden": "true" }, "\u2192")))));
}
function builderSaveStatus(savedAt) {
    if (!savedAt)
        return "Changes save on this device. Save a draft to keep it in your dashboard.";
    if (savedAt === "Loaded")
        return "Your saved invitation is ready.";
    return /^\d/.test(savedAt) ? "Saved at " + savedAt : savedAt;
}
function builderSaveMessage(message) {
    const BusyLabel = window.EverafterLoading?.BusyLabel;
    return message === BUILDER_ACCOUNT_SAVING && BusyLabel ? React.createElement(BusyLabel, { busy: true }, message) : message;
}
function BuilderPreviewNotice({ compact = false }) {
    return React.createElement("p", { className: 'builder-ui-preview-note' + (compact ? ' is-compact' : ''), role: "note" }, "UI preview: edits save on this device. Publishing and photo uploads are unavailable.");
}
function BuilderTemplateChooser({ goTo, unavailable = false }) {
    const templates = TemplateCatalog.list("builder");
    const [category, setCategory] = React.useState("all");
    const [community, setCommunity] = React.useState('all');
    const visible = templates.filter(template => templateMatchesCategory(template, category) && templateMatchesCommunity(template, community));
    const demoHref = (template) => {
        const path = window.EA_APP?.path ? window.EA_APP.path(template.demoPath) : template.demoPath;
        const url = new URL(path, window.location.origin);
        url.searchParams.set('demo', '1');
        return url.href;
    };
    return (React.createElement("main", { className: "section gallery-page builder-chooser" },
        React.createElement("div", { className: "wrap" },
            React.createElement("div", { className: "builder-chooser-heading" },
                React.createElement("h1", { className: "display" }, "Choose your design"),
                React.createElement("p", { className: "muted" }, unavailable ? "This design is unavailable for new invitations. Choose another design to get started." : "Choose a design, then make the names, photographs and celebrations your own."),
                window.EA_UI_PREVIEW === true ? React.createElement(BuilderPreviewNotice, null) : React.createElement("p", { className: "builder-chooser-note" }, "Edit and preview before publishing. Sign in to keep a draft in your dashboard.")),
            React.createElement(TemplateCategoryTabs, { active: category, onChange: next => { setCategory(next); if (next !== 'shaadi')
                    setCommunity('all'); }, templates: templates }),
            category === 'shaadi' && React.createElement(TemplateCommunityFilter, { value: community, onChange: setCommunity }),
            React.createElement("p", { className: "builder-chooser-count", role: "status" },
                visible.length,
                " ",
                visible.length === 1 ? 'design' : 'designs',
                " to make your own"),
            visible.length ? (React.createElement("div", { className: "showcase-grid" }, visible.map((template) => (React.createElement("article", { className: "showcase-card", key: template.id },
                React.createElement("div", { className: "sc-phone-stage" },
                    React.createElement(TemplateShowcasePhone, { template: template, previewMode: "builder" })),
                React.createElement("div", { className: "builder-chooser-card-copy" },
                    React.createElement("h2", { className: "sc-title" }, template.name),
                    React.createElement("p", { className: "sc-desc" }, template.tagline || template.style),
                    React.createElement("div", { className: "sc-price" },
                        React.createElement("span", { className: "sc-price-now" }, TemplateCatalog.pricingReady === false ? 'Price unavailable' : '₹' + template.price.toLocaleString("en-IN")),
                        React.createElement("span", { className: "builder-chooser-price-note" }, "to publish")),
                    React.createElement("button", { className: "sc-cta-btn", type: "button", onClick: () => goTo("builder", { template, projectId: null }), "aria-label": 'Customize ' + template.name }, "Customize"),
                    React.createElement("a", { className: "builder-chooser-demo", href: demoHref(template), target: "_blank", rel: "noopener noreferrer", "aria-label": 'View ' + template.name + ' demo in a new tab' }, "View demo"))))))) : React.createElement(TemplateCategoryEmpty, { category: getTemplateCategory(category) }))));
}
function CustomerBuilderSession({ children }) {
    const [conflict, setConflict] = React.useState(false);
    const [api] = React.useState(() => window.EA.createCustomerEditor(() => setConflict(true)));
    const Provider = window.EA_BUILDER_API_CONTEXT.Provider;
    return React.createElement(Provider, { value: api },
        conflict && React.createElement("div", { className: "wrap builder-recovery-notice", role: "alert" },
            React.createElement("h2", null, "This invitation has newer edits"),
            React.createElement("p", null, "Your edits are on this device. Reopen the invitation to choose between your edits and the latest saved draft."),
            React.createElement("button", { type: "button", className: "btn btn-primary", onClick: () => window.location.reload() }, "Review latest draft")),
        children);
}
function Builder(props) {
    const editor = builderDesign(props);
    if (!props.template || props.user?.isAdmin || !window.EA?.createCustomerEditor)
        return editor;
    return React.createElement(CustomerBuilderSession, null, editor);
}
const templateBuilderComponents = new Map();
const templateBuilderRequests = new Map();
function registerTemplateBuilder(id, component, controls = {}) {
    templateBuilderComponents.set(id, { component, controls });
}
function templateBuilderControls(id) {
    return templateBuilderComponents.get(id)?.controls || {};
}
function loadTemplateBuilder(id) {
    const loaded = templateBuilderComponents.get(id)?.component;
    if (loaded)
        return Promise.resolve(loaded);
    const pending = templateBuilderRequests.get(id);
    if (pending)
        return pending;
    const asset = window.EverafterTemplateBuilderAssets?.[id];
    if (!asset)
        return Promise.reject(new Error('This editor is unavailable.'));
    const script = document.createElement('script');
    const request = new Promise((resolve, reject) => {
        const timeout = window.setTimeout(() => failed(), 25000);
        const failed = () => {
            window.clearTimeout(timeout);
            script.remove();
            reject(new Error('The invitation editor could not load.'));
        };
        script.src = builderAppPath(asset);
        script.onerror = failed;
        script.onload = () => {
            const component = templateBuilderComponents.get(id)?.component;
            if (!component)
                return failed();
            window.clearTimeout(timeout);
            resolve(component);
        };
        document.head.appendChild(script);
    }).finally(() => templateBuilderRequests.delete(id));
    templateBuilderRequests.set(id, request);
    return request;
}
function TemplateBuilderModule({ definition, ...props }) {
    const [result, setResult] = React.useState(null);
    const [attempt, setAttempt] = React.useState(0);
    React.useEffect(() => {
        let active = true;
        loadTemplateBuilder(definition.id).then(component => {
            if (active)
                setResult({ component });
        }, error => {
            if (active)
                setResult({ error });
        });
        return () => { active = false; };
    }, [definition.id, attempt]);
    const Editor = templateBuilderComponents.get(definition.id)?.component || result?.component;
    if (Editor)
        return definition.family === 'legacy' ? React.createElement(VerifiedLegacyBuilder, { editor: Editor, ...props }) : React.createElement(Editor, { ...props });
    return React.createElement("main", { className: "section builder-load-state" },
        React.createElement("div", { className: "wrap" }, result?.error ? React.createElement(React.Fragment, null,
            React.createElement("p", { role: "alert" }, result.error.message),
            React.createElement("button", { type: "button", className: "btn btn-primary", onClick: () => {
                    setResult(null);
                    setAttempt(value => value + 1);
                } }, "Try again")) : React.createElement(BuilderLoadingStatus, { message: "Opening your editor\u2026" })));
}
function builderDesign({ goTo, t, template, user, openSignIn, projectId }) {
    if (!template || (!projectId && !TemplateCatalog.canCreate(template.id)))
        return React.createElement(BuilderTemplateChooser, { goTo: goTo, unavailable: Boolean(template || parseRoute(window.location.pathname).templateId) });
    const definition = window.EverafterEditorFlow.definition(template.id);
    const key = template.id + ':' + (projectId || 'new');
    const props = { goTo, template, user, openSignIn, projectId };
    if (definition?.componentModule)
        return React.createElement(TemplateBuilderModule, { key: key, definition: definition, t: t, ...props });
    if (definition?.family === 'keepsake')
        return React.createElement(WeddingKeepsakeBuilder, { key: key, ...props });
    if (definition?.family === 'apology')
        return React.createElement(ApologyBuilder, { key: key, ...props });
    const model = definition?.classicModel && window[definition.classicModel];
    if (model)
        return React.createElement(FullInvitationBuilder, { key: key, model: model, ...props });
    return React.createElement(BuilderTemplateChooser, { goTo: goTo, unavailable: true });
}
function builderPublishText(api, busy = false, compact = false, live = false) {
    if (typeof busy === 'string')
        return busy;
    if (api?.isAdminEditor)
        return busy ? 'Preparing link…' : api.hasSharedLink ? 'Update shared link' : 'Create shareable link';
    return busy ? 'Publishing…' : live ? 'Publish changes' : compact ? 'Publish' : 'Publish invitation';
}
function builderDraftMessage(project, api) {
    if (project?.has_unpublished_changes)
        return 'Draft saved. Publish changes to update the guest link.';
    return api?.isAdminEditor ? 'Draft saved for the customer.' : 'Draft saved to your dashboard.';
}
function builderProjectName(config, templateId) {
    const pair = [config?.couple?.bride, config?.couple?.groom].filter(Boolean);
    if (window.EverafterTemplateOptions?.groomFirst?.(templateId, config))
        pair.reverse();
    const names = pair.length ? pair : [config?.from, config?.to].filter(Boolean);
    const title = names.join(" & ");
    if (!title)
        return templateId || "Wedding invitation";
    if (title.length <= 160)
        return title;
    const segmenter = typeof Intl.Segmenter === "function" && new Intl.Segmenter();
    return names.map(name => {
        const first = String(name).trim().split(/\s+/, 1)[0];
        const units = segmenter ? segmenter.segment(first) : first;
        let label = "";
        for (const unit of units) {
            const part = unit.segment || unit;
            if (label.length + part.length > 78)
                break;
            label += part;
        }
        return label;
    }).filter(Boolean).join(" & ") || templateId || "Wedding invitation";
}
async function runSaveDraft({ templateId, config, writeConfig, projectId, setProjectId, api = window.EA }) {
    if (window.EA_UI_PREVIEW === true) {
        try {
            writeConfig(config);
            return { ok: true, local: true };
        }
        catch (err) {
            return { ok: false, reason: err.message || "Could not save on this device." };
        }
    }
    if (!api?.isLoggedIn())
        return { ok: false, reason: "login" };
    try {
        validateBuilderMedia(config);
        writeConfig(config);
        markBuilderDraftPending(templateId, projectId);
        let activeProjectId = projectId || null;
        const projectName = builderProjectName(config, templateId);
        const saved = activeProjectId
            ? await api.saveProject(activeProjectId, config, projectName)
            : await api.createProject(templateId, projectName, config);
        activeProjectId = saved.project?.id || activeProjectId;
        if (!activeProjectId)
            return { ok: false, reason: "no_project" };
        if (setProjectId)
            setProjectId(activeProjectId);
        const latestConfig = readActiveBuilderConfig(TemplateCatalog.get(templateId)?.configKey) || config;
        syncBuilderProjectUrl(templateId, activeProjectId, api);
        writeConfig(latestConfig);
        if (JSON.stringify(latestConfig) !== JSON.stringify(config))
            markBuilderDraftPending(templateId, activeProjectId);
        markBuilderDraftSaved(templateId, activeProjectId, config);
        return { ok: true, projectId: activeProjectId, message: builderDraftMessage(saved.project, api) };
    }
    catch (err) {
        if (!api.isAdminEditor && (err.status === 403 || err.status === 404))
            return { ok: false, reason: "project_not_found" };
        return { ok: false, reason: err.message || "save_failed" };
    }
}
async function runPublish({ templateId, config, writeConfig, projectId, setProjectId, onProgress, api = window.EA }) {
    if (window.EA_UI_PREVIEW === true)
        return { ok: false, reason: "Publishing is unavailable in this UI preview." };
    if (!api?.isLoggedIn())
        return { ok: false, reason: "login" };
    let activeProjectId = projectId || null;
    try {
        validateBuilderMedia(config);
        writeConfig(config);
        markBuilderDraftPending(templateId, projectId);
        const coupleName = builderProjectName(config, templateId);
        let savedProject;
        if (activeProjectId) {
            try {
                const saved = await api.saveProject(activeProjectId, config, coupleName);
                savedProject = saved.project;
            }
            catch (err) {
                if (!api.isAdminEditor && (err.status === 403 || err.status === 404))
                    return { ok: false, reason: "project_not_found" };
                throw err;
            }
        }
        if (!activeProjectId) {
            const r = await api.createProject(templateId, coupleName, config);
            activeProjectId = r.project?.id;
            savedProject = r.project;
        }
        if (!activeProjectId)
            return { ok: false, reason: "no_project" };
        if (setProjectId)
            setProjectId(activeProjectId);
        const latestConfig = readActiveBuilderConfig(TemplateCatalog.get(templateId)?.configKey) || config;
        syncBuilderProjectUrl(templateId, activeProjectId, api);
        writeConfig(latestConfig);
        if (JSON.stringify(latestConfig) !== JSON.stringify(config))
            markBuilderDraftPending(templateId, activeProjectId);
        markBuilderDraftSaved(templateId, activeProjectId, config);
        if (!api.isAdminEditor && !savedProject?.can_publish) {
            if (typeof window.checkoutProject !== "function")
                throw new Error("Payment checkout is unavailable. Please refresh and try again.");
            await window.checkoutProject({ templateId, projectId: activeProjectId, onProgress });
        }
        const publication = {};
        if (!api.isAdminEditor)
            publication.expected_draft_revision = savedProject?.draft_revision;
        const pub = await api.publishProject(activeProjectId, publication);
        const slug = pub.project?.id === activeProjectId && pub.project?.slug;
        return slug ? { ok: true, slug, projectId: activeProjectId } : { ok: false, reason: "missing_slug" };
    }
    catch (err) {
        if (err.code === 'PUBLISH_CANCELLED')
            return { ok: false, cancelled: true };
        if (err.code === 'PROJECT_CHANGED')
            markBuilderDraftPending(templateId, activeProjectId);
        return { ok: false, reason: err.message };
    }
}
function ShareModal({ slug, projectId, onClose }) {
    const api = typeof useBuilderApi === 'function' ? useBuilderApi() : window.EA;
    const publicPath = `/p/${encodeURIComponent(slug)}`;
    const url = window.EA_APP?.publicUrl
        ? window.EA_APP.publicUrl(publicPath, api?.shareDomain, api?.shareFormat, api?.shareName) || window.EA_APP.publicUrl(publicPath)
        : window.location.origin + builderAppPath(publicPath);
    const [copied, setCopied] = React.useState(false);
    const [copying, setCopying] = React.useState(false);
    const [copyError, setCopyError] = React.useState("");
    const copyRequest = React.useRef(false);
    const BusyLabel = window.EverafterLoading?.BusyLabel;
    const dialogRef = React.useRef(null);
    const closeRef = React.useRef(null);
    const qr = `https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(url)}&bgcolor=fffdf9&color=292329&margin=12&qzone=1`;
    const [qrResult, setQrResult] = React.useState(null);
    const qrStatus = qrResult?.url === url ? qrResult.status : "loading";
    React.useEffect(() => {
        if (qrStatus !== "loading")
            return;
        const timer = window.setTimeout(() => setQrResult({ url, status: "failed" }), 10000);
        return () => window.clearTimeout(timer);
    }, [url, qrStatus]);
    React.useEffect(() => {
        const previousFocus = document.activeElement;
        const previousOverflow = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        closeRef.current?.focus();
        return () => {
            document.body.style.overflow = previousOverflow;
            previousFocus?.focus?.({ preventScroll: true });
        };
    }, []);
    const onDialogKeyDown = (event) => {
        if (event.key === "Escape") {
            event.preventDefault();
            onClose();
            return;
        }
        if (event.key !== "Tab")
            return;
        const controls = Array.from(dialogRef.current?.querySelectorAll('button:not(:disabled), a[href], input:not(:disabled)') || []);
        const first = controls[0], last = controls[controls.length - 1];
        if (event.shiftKey && document.activeElement === first) {
            event.preventDefault();
            last?.focus();
        }
        else if (!event.shiftKey && document.activeElement === last) {
            event.preventDefault();
            first?.focus();
        }
    };
    const copy = async () => {
        if (copyRequest.current)
            return;
        copyRequest.current = true;
        setCopying(true);
        try {
            await navigator.clipboard.writeText(url);
            setCopyError("");
            setCopied(true);
        }
        catch (_) {
            setCopied(false);
            setCopyError("Select and copy the invitation link above.");
        }
        finally {
            copyRequest.current = false;
            setCopying(false);
        }
    };
    const whatsapp = () => {
        const msg = `Made for you. Open this invitation:\n${url}`;
        window.open(`https://wa.me/?text=${encodeURIComponent(msg)}`, "_blank", "noopener,noreferrer");
    };
    return (React.createElement("div", { className: "builder-share-overlay", style: { position: "fixed", inset: 0, zIndex: 9900, background: "var(--builder-overlay,rgba(20,37,29,.5))", display: "flex", alignItems: "center", justifyContent: "center", padding: 16 }, onClick: (e) => e.target === e.currentTarget && onClose() },
        React.createElement("div", { ref: dialogRef, className: "builder-share-dialog", role: "dialog", "aria-modal": "true", "aria-labelledby": "builder-share-title", "aria-describedby": "builder-share-description", onKeyDown: onDialogKeyDown, style: { background: "var(--builder-white,#fff)", borderRadius: 16, padding: "56px 28px 28px", width: "100%", maxWidth: 440, position: "relative", boxShadow: "var(--builder-dialog-shadow,0 20px 60px rgba(20,37,29,.18))" } },
            React.createElement("button", { ref: closeRef, className: "builder-share-close", type: "button", "aria-label": "Close sharing dialog", onClick: onClose, style: { position: "absolute", top: 14, right: 14, background: "var(--builder-tint,#eaf1ed)", border: "none", borderRadius: 9, width: 44, height: 44, cursor: "pointer", fontSize: 14, fontFamily: "var(--builder-font,'Inter Tight',sans-serif)", color: "var(--builder-muted,#59675f)", display: "flex", alignItems: "center", justifyContent: "center" } }, "\u2715"),
            React.createElement("div", { style: { textAlign: "center", marginBottom: 28 } },
                React.createElement("h2", { id: "builder-share-title", style: { fontFamily: "var(--builder-font,'Inter Tight',sans-serif)", fontSize: 24, color: "var(--builder-ink,#243c33)", margin: 0, fontWeight: 600 } }, "Your invitation is live"),
                React.createElement("p", { id: "builder-share-description", style: { color: "var(--builder-muted,#59675f)", fontSize: 14, marginTop: 8, lineHeight: 1.6 } },
                    "Copy your link or send it on WhatsApp. ",
                    api?.isAdminEditor ? 'This invitation is saved in the customer account. You can manage it from administration.' : 'You can return to your dashboard to edit the invitation.')),
            React.createElement("div", { className: "builder-share-link", style: { display: "flex", gap: 8, marginBottom: 16 } },
                React.createElement("input", { "aria-label": "Invitation link", readOnly: true, value: url, onFocus: (event) => event.target.select(), style: { flex: 1, background: "var(--builder-surface,#f4f6f3)", border: 0, borderRadius: 9, padding: "10px 14px", fontSize: 14, fontFamily: "var(--builder-font,'Inter Tight',sans-serif)", color: "var(--builder-ink,#243c33)", minHeight: 44 } }),
                React.createElement("button", { type: "button", onClick: copy, disabled: copying, "aria-busy": copying || undefined, style: { padding: "10px 16px", borderRadius: 9, border: "none", cursor: "pointer", background: copied ? "var(--builder-success,#286144)" : "var(--builder-accent,#294e45)", color: "var(--builder-white,#fff)", fontSize: 14, fontFamily: "var(--builder-font,'Inter Tight',sans-serif)", fontWeight: 600, whiteSpace: "nowrap" } }, copying ? (BusyLabel ? React.createElement(BusyLabel, { busy: true }, "Copying\u2026") : 'Copying…') : copied ? "Copied!" : "Copy link")),
            React.createElement("p", { role: "status", style: { fontSize: 13, color: "var(--builder-muted,#59675f)", margin: copyError || copied ? "-6px 0 16px" : 0 } }, copyError || (copied ? "Invitation link copied." : "")),
            React.createElement("button", { type: "button", onClick: whatsapp, style: { width: "100%", background: "var(--builder-accent,#294e45)", color: "var(--builder-white,#fff)", border: "none", borderRadius: 9, padding: "14px", fontSize: 14, fontFamily: "var(--builder-font,'Inter Tight',sans-serif)", fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: 10, marginBottom: 24 } },
                React.createElement("svg", { viewBox: "0 0 24 24", width: "20", height: "20", fill: "currentColor" },
                    React.createElement("path", { d: "M20.52 3.48A11.93 11.93 0 0012 0C5.37 0 0 5.37 0 12c0 2.11.55 4.16 1.6 5.97L0 24l6.22-1.57A12.06 12.06 0 0012 24c6.63 0 12-5.37 12-12 0-3.2-1.25-6.21-3.48-8.52zM12 22a9.94 9.94 0 01-5.08-1.39l-.36-.22-3.69.93.99-3.58-.24-.38A9.93 9.93 0 012 12C2 6.48 6.48 2 12 2s10 4.48 10 10-4.48 10-10 10zm5.44-7.44c-.3-.15-1.75-.86-2.02-.96-.27-.1-.47-.15-.67.15s-.77.96-.94 1.16c-.17.2-.35.22-.65.07a8.15 8.15 0 01-2.39-1.47 8.93 8.93 0 01-1.66-2.06c-.17-.3-.02-.46.13-.61.13-.13.3-.35.45-.52.15-.17.2-.3.3-.5.1-.2.05-.37-.02-.52-.07-.15-.67-1.6-.91-2.19-.24-.57-.48-.49-.67-.5H6.7c-.2 0-.52.07-.79.37s-1.04 1.02-1.04 2.48 1.07 2.88 1.22 3.08c.15.2 2.1 3.2 5.08 4.49.71.31 1.27.49 1.7.63.72.23 1.37.2 1.88.12.57-.09 1.75-.72 2-1.41.25-.7.25-1.29.17-1.41-.08-.12-.27-.2-.57-.34z" })),
                "Share on WhatsApp"),
            React.createElement("div", { style: { textAlign: "center", color: "var(--builder-muted,#59675f)", fontSize: 13 } },
                qrStatus !== "failed" && React.createElement("div", { style: { display: "inline-grid", placeItems: "center", padding: 8, background: "var(--builder-white,#fff)", borderRadius: 12, boxShadow: "var(--builder-qr-shadow,0 4px 16px -6px rgba(20,37,29,.18))" } },
                    React.createElement("img", { key: qr, src: qr, alt: "QR code for your invitation link", width: "180", height: "180", onLoad: () => setQrResult({ url, status: "ready" }), onError: () => setQrResult({ url, status: "failed" }), style: { gridArea: "1/1", visibility: qrStatus === "ready" ? "visible" : "hidden", borderRadius: 6 } }),
                    qrStatus === "loading" && React.createElement("div", { style: { gridArea: "1/1" } }, window.EverafterLoading?.Status
                        ? React.createElement(window.EverafterLoading.Status, { compact: true, message: "Loading QR code\u2026" })
                        : React.createElement("span", { role: "status" }, "Loading QR code\u2026"))),
                qrStatus === "ready" && React.createElement("p", { style: { marginTop: 8 } }, "Scan to open your invitation"),
                qrStatus === "failed" && React.createElement(React.Fragment, null,
                    React.createElement("p", { role: "status", style: { margin: 0 } }, "QR code unavailable. You can still share the link above."),
                    React.createElement("button", { type: "button", onClick: () => setQrResult(null), style: { marginTop: 6, minHeight: 44, padding: "8px 14px", border: "1px solid currentColor", borderRadius: 9, background: "transparent", color: "var(--builder-accent,#294e45)", fontSize: 14, fontWeight: 600, cursor: "pointer" } }, "Retry QR code"))),
            React.createElement("div", { style: { textAlign: "center", marginTop: 16 } },
                React.createElement("a", { className: "builder-share-dashboard", href: builderAppPath(api?.isAdminEditor ? '/admin' : projectId ? '/dashboard?project=' + encodeURIComponent(projectId) + '&section=share' : '/dashboard'), style: { fontSize: 14, color: "var(--builder-ink,#243c33)", textDecoration: "underline", fontFamily: "var(--builder-font,'Inter Tight',sans-serif)" } }, api?.isAdminEditor ? 'Back to administration' : 'Manage your invitation')))));
}
function LegacyCeremonyOrdering({ index, count, disabled, setDraft }) {
    const Action = window.EverafterWeddingStudio?.Button || 'button';
    const move = delta => setDraft(current => {
        const events = current.events.slice();
        const destination = index + delta;
        if (destination < 0 || destination >= events.length)
            return current;
        [events[index], events[destination]] = [events[destination], events[index]];
        return { ...current, events };
    });
    return count > 1 && React.createElement("div", { className: "builder-repeat-head" },
        React.createElement(Action, { type: "button", disabled: disabled || index === 0, "aria-label": 'Move ceremony ' + (index + 1) + ' earlier', onClick: () => move(-1) }, "Move up"),
        React.createElement(Action, { type: "button", disabled: disabled || index === count - 1, "aria-label": 'Move ceremony ' + (index + 1) + ' later', onClick: () => move(1) }, "Move down"));
}
function BuilderPanel({ icon, title, hint, children }) {
    return (React.createElement("section", { className: "builder-panel" },
        React.createElement("div", { className: "builder-panel-title" },
            React.createElement("h3", { tabIndex: -1 }, title)),
        hint && React.createElement("p", null, hint),
        React.createElement("div", { className: "builder-fields" }, children)));
}
function BuildField({ label, value, onChange, multi, type = "text", placeholder = "", rows = 3 }) {
    const Studio = window.EverafterWeddingStudio;
    if (Studio?.useActive())
        return React.createElement(Studio.Field, { label: label, value: value, onChange: onChange, multi: multi, type: type, placeholder: placeholder, rows: rows });
    return (React.createElement("label", { className: "builder-field" },
        React.createElement("span", null, label),
        multi ? (React.createElement("textarea", { value: value ?? "", rows: rows, placeholder: placeholder, onChange: (e) => onChange(e.target.value) })) : (React.createElement("input", { type: type, value: value ?? "", placeholder: placeholder, onChange: (e) => onChange(e.target.value) }))));
}
function BuildSelect({ label, value, onChange, options }) {
    const Studio = window.EverafterWeddingStudio;
    if (Studio?.useActive())
        return React.createElement(Studio.SelectField, { label: label, value: value, onChange: onChange, options: options });
    return (React.createElement("label", { className: "builder-field" },
        React.createElement("span", null, label),
        React.createElement("select", { value: value || "", onChange: (e) => onChange(e.target.value) }, options.map(([optionValue, optionLabel]) => (React.createElement("option", { key: optionValue, value: optionValue }, optionLabel))))));
}
function BuildToggle({ label, checked, onChange }) {
    const Studio = window.EverafterWeddingStudio;
    if (Studio?.useActive())
        return React.createElement(Studio.Toggle, { label: label, checked: checked, onChange: onChange });
    return (React.createElement("label", { className: "builder-field builder-visibility-select" },
        React.createElement("span", null, label),
        React.createElement("select", { value: checked ? "show" : "hide", onChange: (event) => onChange(event.target.value === "show") },
            React.createElement("option", { value: "show" }, "Show"),
            React.createElement("option", { value: "hide" }, "Hide"))));
}
function BuilderPhotoDisclosure({ label, value, caption, children, populated = Boolean(value), emptyLabel = "Add a photograph" }) {
    const [open, setOpen] = React.useState(() => !populated);
    return (React.createElement("details", { className: "builder-photo-disclosure", open: open, onToggle: (event) => {
            if (event.target === event.currentTarget)
                setOpen(event.currentTarget.open);
        } },
        React.createElement("summary", null,
            React.createElement("span", { className: "builder-photo-summary-thumb", "aria-hidden": "true" }, value ? React.createElement("img", { key: value, src: builderPhotoUrl(value), alt: "", loading: "lazy", onError: (event) => { event.currentTarget.style.visibility = "hidden"; } }) : React.createElement("span", null, "+")),
            React.createElement("span", { className: "builder-photo-summary-text" },
                React.createElement("strong", null, label),
                React.createElement("span", { className: "builder-photo-summary-meta" }, caption || (value ? "Photo selected" : populated ? "Text added; photo optional" : emptyLabel)))),
        React.createElement("div", { className: "builder-photo-disclosure-body" }, children)));
}
async function uploadBuilderImage(file, capturedProjectId, api = window.EA, options) {
    if (window.EA_UI_PREVIEW === true)
        throw new Error('Photo uploads are unavailable in this UI preview.');
    if (!api?.isLoggedIn()) {
        window.everafterOpenSignIn?.('builder');
        throw new Error('Sign in, then select your photograph again to upload it securely.');
    }
    if (!api.uploadImage)
        throw new Error('Image uploads are unavailable. Please try again later.');
    const projectId = arguments.length > 1 ? capturedProjectId : new URLSearchParams(window.location.search || '').get('project') || undefined;
    const result = await api.uploadImage(file, projectId, options), url = result?.url || result?.upload?.url;
    if (typeof url !== 'string' || !/^https:\/\//i.test(url))
        throw new Error('The image service did not return a secure photo URL.');
    return url;
}
function BuildPhotoField({ label, value, onChange, uploadScope, slotKey, placeholder = "", previewSize = 56, allowImageLink = true, preserveTransparency = false }) {
    const api = useBuilderApi();
    const Studio = window.EverafterWeddingStudio;
    const Action = Studio?.useActive() ? Studio.Button : 'button';
    const BusyLabel = window.EverafterLoading?.BusyLabel;
    const fileRef = React.useRef(null);
    const inputId = React.useId();
    const [busy, setBusy] = React.useState(false);
    const [err, setErr] = React.useState("");
    const request = React.useRef(null);
    const latest = React.useRef(null);
    const mounted = React.useRef(true);
    const identity = JSON.stringify([slotKey || inputId, label, value || '']);
    latest.current = { identity, onChange, uploadScope };
    React.useEffect(() => {
        mounted.current = true;
        setBusy(false);
        setErr('');
        return () => {
            mounted.current = false;
            const pending = request.current;
            if (pending)
                pending.scope?.finish(pending.ticket);
            request.current = null;
        };
    }, [uploadScope]);
    const hasImage = Boolean(value);
    const isData = typeof value === "string" && value.startsWith("data:");
    const onPick = async (event) => {
        const file = event.target.files && event.target.files[0];
        event.target.value = "";
        if (!file || request.current || uploadScope?.pending())
            return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setErr("Please choose a JPEG, PNG or WebP photograph.");
            return;
        }
        const ticket = uploadScope?.begin(inputId);
        if (uploadScope && !ticket)
            return;
        const pending = { ticket, scope: uploadScope, identity };
        request.current = pending;
        const current = () => mounted.current && request.current === pending && latest.current.identity === pending.identity && latest.current.uploadScope === pending.scope && (!pending.scope || pending.scope.isCurrent(ticket));
        setBusy(true);
        setErr("");
        try {
            const options = preserveTransparency ? { preserveTransparency: true } : undefined;
            const url = await uploadBuilderImage(file, uploadScope?.projectId, api, options);
            if (current())
                latest.current.onChange(url);
        }
        catch (e) {
            if (current())
                setErr(e?.message || "Upload failed.");
        }
        finally {
            pending.scope?.finish(ticket);
            if (request.current === pending) {
                request.current = null;
                if (mounted.current)
                    setBusy(false);
            }
        }
    };
    return (React.createElement("div", { className: "builder-field builder-photo-field" },
        React.createElement("span", null, label),
        React.createElement("div", { style: { display: "flex", gap: 8, alignItems: "center" } },
            React.createElement("div", { "aria-hidden": "true", style: {
                    width: previewSize, height: previewSize, borderRadius: 8, flex: "0 0 auto",
                    background: hasImage ? `#efe6d8 center/cover no-repeat url("${builderPhotoUrl(value)}")` : "#fffaf1",
                    border: "1px solid rgba(44,33,24,0.16)",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    color: "rgba(44,33,24,0.45)", fontSize: 18,
                } }, hasImage ? null : "+"),
            React.createElement("div", { className: "builder-photo-controls", style: { flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 6 } },
                React.createElement("div", { style: { display: "flex", gap: 6, flexWrap: "wrap" } },
                    React.createElement(Action, { type: "button", onClick: () => fileRef.current?.click(), disabled: busy || window.EA_UI_PREVIEW === true, "aria-busy": busy || undefined, "aria-label": (hasImage ? 'Replace ' : 'Upload ') + label.toLowerCase(), title: window.EA_UI_PREVIEW === true ? 'Photo uploads are unavailable in this UI preview.' : undefined }, busy ? (BusyLabel ? React.createElement(BusyLabel, { busy: true }, "Uploading\u2026") : "Uploading…") : (hasImage ? "Replace" : "Upload from device")),
                    hasImage && (React.createElement(Action, { type: "button", onClick: () => { setErr(""); onChange(""); }, disabled: busy, "aria-label": 'Clear ' + label.toLowerCase() }, "Clear photo"))),
                React.createElement("input", { ref: fileRef, type: "file", "aria-label": label + " upload", accept: "image/jpeg,image/png,image/webp", disabled: busy || window.EA_UI_PREVIEW === true, style: { display: "none" }, onChange: onPick }),
                window.EA_UI_PREVIEW === true && React.createElement("span", { className: "builder-ui-preview-upload-note" },
                    "Uploads are unavailable in this UI preview.",
                    allowImageLink ? ' You can try a photo URL.' : ''),
                err && React.createElement("span", { id: inputId + '-error', role: "alert", style: { color: "#8f2746", fontSize: 13 } }, err))),
        allowImageLink && React.createElement("details", { className: "builder-photo-link" },
            React.createElement("summary", null, "Use an image link"),
            React.createElement("label", { htmlFor: inputId },
                label,
                " image link"),
            React.createElement("input", { id: inputId, type: "text", value: isData ? "" : (value || ""), placeholder: "https://...", inputMode: "url", autoCapitalize: "none", autoCorrect: "off", spellCheck: false, "aria-invalid": Boolean(err), "aria-describedby": err ? inputId + '-error' : undefined, onChange: (e) => onChange(e.target.value), disabled: isData || busy }))));
}
function LegacyPhotoList({ photos = [], uploadScope, onChange }) {
    return React.createElement("div", null,
        photos.map((photo, index) => {
            const value = typeof photo === "string" ? photo : photo?.src || "";
            return React.createElement(BuilderPhotoDisclosure, { key: index, label: `Photograph ${index + 1}`, value: value, caption: typeof photo === "object" ? photo?.caption : "" },
                React.createElement(BuildPhotoField, { uploadScope: uploadScope, label: `Photograph ${index + 1}`, value: value, onChange: value => onChange(photos.map((item, i) => i === index ? (typeof item === "object" && item ? { ...item, src: value } : value) : item)) }),
                React.createElement("button", { type: "button", onClick: () => { if (!uploadScope?.pending())
                        onChange(photos.filter((_, i) => i !== index)); } }, "Remove photograph"));
        }),
        photos.length < 20 && React.createElement("button", { type: "button", className: "builder-add-btn", onClick: () => { if (!uploadScope?.pending())
                onChange([...photos, ""]); } }, "Add photograph"),
        !photos.length && React.createElement("p", null, "No photographs selected. Add one if you want to include this gallery."));
}
Object.assign(window, { Builder, ShareModal });
