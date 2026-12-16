window.EA_BUILDER_API_CONTEXT = typeof React.createContext === 'function' ? React.createContext(null) : null;
function AdminWorkspaceUnavailable() { return React.createElement("main", { className: "ea-editor-access" },
    React.createElement("h1", null, "Customer workspace could not load"),
    React.createElement("p", null, "Reload the page to open administration."),
    React.createElement("button", { className: "btn btn-primary", onClick: () => window.location.reload() }, "Reload administration")); }
window.Admin || (window.Admin = AdminWorkspaceUnavailable);
function AdminBuilder({ projectId, template, user, goTo, openSignIn, t, initialReason = '' }) {
    const ui = window.EAAdminUI;
    const [record, setRecord] = React.useState(null), [retry, setRetry] = React.useState(0);
    const editingReason = initialReason.trim() || (projectId ? 'Customer invitation work' : 'Create a test invitation');
    const [reason, setReason] = React.useState(editingReason);
    const [watermarkPending, setWatermarkPending] = React.useState(null);
    const watermarkRequest = React.useRef(null);
    const [error, setError] = React.useState(''), [conflict, setConflict] = React.useState(''), [saving, setSaving] = React.useState(false);
    const apiRef = React.useRef(null), generation = React.useRef(0), busyRef = React.useRef(false);
    const [domainProject, setDomainProject] = React.useState(null);
    const domainRequest = React.useRef(null);
    const settleDomain = (selected, cancelled = false) => {
        const pending = domainRequest.current;
        domainRequest.current = null;
        setDomainProject(null);
        if (cancelled)
            pending?.reject(Object.assign(new Error('Publishing cancelled.'), { code: 'PUBLISH_CANCELLED' }));
        else
            pending?.resolve(selected);
    };
    const scope = JSON.stringify([projectId || '', template?.id || '', user?.id || '', user?.isAdmin === true, retry]);
    const current = record?.scope === scope ? record : null;
    const install = (data, editingReason, version) => {
        if (version !== generation.current)
            return;
        apiRef.current?.dispose();
        const chooseShareDomain = (project, feedback) => new Promise((resolve, reject) => {
            if (version !== generation.current || !window.EAAdminPublishDomainDialog)
                return reject(new Error('The publishing dialog is unavailable. Reopen the editor to publish.'));
            domainRequest.current = { resolve, reject };
            setDomainProject({ ...project, feedback });
        });
        const api = window.EA.createAdminEditor({ ...data, reason: editingReason, chooseShareDomain, onConflict: err => { if (version === generation.current)
                setConflict(err.message); }, onAccessError: err => { if (version === generation.current) {
                setRecord({ scope, error: err.message });
                setError('');
            } } });
        apiRef.current = api;
        setRecord({ scope, ...data, api });
        setConflict('');
        setError('');
    };
    React.useEffect(() => {
        const version = ++generation.current;
        let cancelled = false;
        apiRef.current?.dispose();
        apiRef.current = null;
        setDomainProject(null);
        setError('');
        setConflict('');
        setSaving(false);
        busyRef.current = false;
        setWatermarkPending(null);
        watermarkRequest.current = null;
        (async () => {
            const verified = await window.EA.me();
            if (cancelled || version !== generation.current)
                return;
            if (verified?.user?.isAdmin !== true || verified.user.id !== user?.id)
                throw new Error('Sign in with an authorised administrator account to edit this invitation.');
            if (!projectId) {
                setRecord({ scope, actor: verified.user });
                return;
            }
            const data = await window.EA.adminGetProject(projectId);
            if (cancelled || version !== generation.current)
                return;
            if (data?.project?.id !== projectId || data.project.user_id !== data.owner?.id || !data.project.authoring_revision || !TemplateCatalog.get(data.project.template_id))
                throw new Error('The invitation and its owner could not be confirmed. Return to administration and open it again.');
            if (data.project.deleted_at)
                throw new Error('This invitation has been permanently deleted. Return to the customer workspace.');
            if (data.owner.blocked_at || data.owner.deletion_pending_at)
                throw new Error('This customer is unavailable. Review the customer in administration before editing.');
            if (data.project.moderation_blocked)
                throw new Error('Release the publishing restriction in administration before editing.');
            setRecord({ scope, ...data });
            if (editingReason.length >= 4 && editingReason.length <= 500)
                install(data, editingReason, version);
        })().catch(err => { if (!cancelled && version === generation.current)
            setRecord({ scope, error: err.message || 'The invitation could not be opened. Try again.' }); });
        return () => { cancelled = true; generation.current++; watermarkRequest.current = null; domainRequest.current?.reject(new Error('The editor was closed.')); domainRequest.current = null; apiRef.current?.dispose(); apiRef.current = null; };
    }, [scope]);
    const start = async (event) => {
        event.preventDefault();
        if (busyRef.current)
            return;
        const auditReason = reason.trim();
        if (auditReason.length < 4 || auditReason.length > 500) {
            setError('Add an editing reason between 4 and 500 characters.');
            return;
        }
        const version = generation.current;
        busyRef.current = true;
        setSaving(true);
        setError('');
        try {
            if (current?.project)
                install(current, auditReason, version);
            else if (current?.actor && template) {
                const data = await window.EA.adminCreateProject({ purpose: 'testing', template_id: template.id, name: template.name, reason: auditReason });
                if (version !== generation.current)
                    return;
                if (!data?.project?.id || data.project.user_id !== current.actor.id || data.owner?.id !== current.actor.id)
                    throw new Error('The invitation could not be confirmed. Return to administration before trying again.');
                goTo('admin-builder', { projectId: data.project.id, adminReason: auditReason });
            }
        }
        catch (err) {
            if (version === generation.current)
                setError(err.message || 'The editor could not be started.');
        }
        finally {
            if (version === generation.current) {
                busyRef.current = false;
                setSaving(false);
            }
        }
    };
    const back = () => goTo('admin', { projectId: null });
    const updateWatermark = async (enabled) => {
        if (watermarkRequest.current || !current?.api)
            return;
        const request = {};
        watermarkRequest.current = request;
        setWatermarkPending(enabled);
        setError('');
        try {
            const result = await current.api.setWatermark(enabled);
            if (watermarkRequest.current === request)
                setRecord(previous => previous?.scope === scope ? { ...previous, project: result.project } : previous);
        }
        catch (err) {
            if (watermarkRequest.current === request)
                setError(err.message || 'The website watermark could not be updated.');
        }
        finally {
            if (watermarkRequest.current === request) {
                watermarkRequest.current = null;
                setWatermarkPending(null);
            }
        }
    };
    if (!ui)
        return React.createElement(AdminWorkspaceUnavailable, null);
    const { Provider: AdminTheme, Button, Alert, TextField, Stack, CircularProgress } = ui;
    const { Status, BusyLabel } = window.EverafterLoading || {};
    const actionLabel = (pending, label) => BusyLabel ? React.createElement(BusyLabel, { busy: pending }, label) : label;
    const backButton = React.createElement(Button, { onClick: back }, "Back to administration");
    if (!current || current.error || !current.api) {
        const ownerName = current?.owner?.name || current?.owner?.email || 'this customer';
        return React.createElement(AdminTheme, null,
            React.createElement("main", { className: "ea-editor-access" },
                React.createElement("h1", null, !current ? 'Opening the invitation' : current.error ? 'Invitation editor' : projectId ? 'Edit this invitation' : 'Create a test invitation'),
                !current ? React.createElement(React.Fragment, null,
                    Status ? React.createElement(Status, { compact: true, message: "Verifying administrator access and ownership\u2026" }) :
                        React.createElement(Stack, { direction: "row", alignItems: "center", gap: 1.5, role: "status" },
                            React.createElement(CircularProgress, { size: 18 }),
                            "Verifying administrator access and ownership\u2026"),
                    backButton) : current.error ? React.createElement(React.Fragment, null,
                    React.createElement(Alert, { severity: "error" }, current.error),
                    React.createElement(Stack, { direction: "row", gap: 1, flexWrap: "wrap" },
                        React.createElement(Button, { variant: "contained", onClick: () => setRetry(value => value + 1) }, "Try again"),
                        !user && React.createElement(Button, { onClick: () => openSignIn('admin-builder') }, "Sign in to administration"),
                        backButton)) : React.createElement("form", { onSubmit: start },
                    React.createElement(Stack, { spacing: 2 },
                        React.createElement("p", null, projectId ? 'Personalise the invitation for ' + ownerName + '.' : 'Create ' + (template?.name || 'an invitation') + ' in your testing workspace.'),
                        React.createElement(TextField, { label: "Reason for editing", required: true, multiline: true, minRows: 3, fullWidth: true, value: reason, disabled: saving, onChange: event => setReason(event.target.value), inputProps: { minLength: 4, maxLength: 500 }, helperText: "Recorded with changes made during this editing session." }),
                        error && React.createElement(Alert, { severity: "error" }, error),
                        React.createElement(Stack, { direction: "row", gap: 1, flexWrap: "wrap" },
                            React.createElement(Button, { type: "submit", variant: "contained", disabled: saving, "aria-busy": saving || undefined }, actionLabel(saving, saving ? 'Opening…' : projectId ? 'Open full builder' : 'Create & edit')),
                            backButton)))));
    }
    const Provider = window.EA_BUILDER_API_CONTEXT.Provider;
    const selected = TemplateCatalog.get(current.project.template_id);
    const ownerName = current.owner?.name || current.owner?.email || 'Customer';
    const marked = current.project.watermark_enabled === true;
    return React.createElement(React.Fragment, null,
        domainProject && React.createElement(window.EAAdminPublishDomainDialog, {
            project: domainProject, onSelect: choice => settleDomain(choice), onClose: () => settleDomain(null, true)
        }),
        React.createElement(AdminTheme, null,
            React.createElement("section", { className: "ea-editor-toolbar", "aria-label": "Administrator editing session" },
                React.createElement("div", { className: "ea-editor-owner" },
                    React.createElement("strong", null, current.project.purpose === 'testing' ? 'My testing' : 'Editing for ' + ownerName),
                    React.createElement("span", null,
                        selected.name,
                        " ? Admin publishing included")),
                React.createElement(Stack, { direction: "row", gap: 1, alignItems: "center", flexWrap: "wrap", role: "group", "aria-label": "Website watermark" },
                    React.createElement("span", null, "Website watermark"),
                    React.createElement(Button, { size: "small", variant: marked ? 'contained' : 'outlined', "aria-pressed": marked, disabled: watermarkPending !== null, "aria-busy": watermarkPending === true || undefined, onClick: () => updateWatermark(true) }, actionLabel(watermarkPending === true, watermarkPending === true ? 'Showing…' : 'Show')),
                    React.createElement(Button, { size: "small", variant: marked ? 'outlined' : 'contained', "aria-pressed": !marked, disabled: watermarkPending !== null, "aria-busy": watermarkPending === false || undefined, onClick: () => updateWatermark(false) }, actionLabel(watermarkPending === false, watermarkPending === false ? 'Hiding…' : 'Hide'))),
                React.createElement(Button, { variant: "outlined", onClick: back }, "Customer workspace"),
                error && React.createElement(Alert, { className: "ea-editor-alert", severity: "error" }, error),
                conflict && React.createElement(Alert, { className: "ea-editor-alert", severity: "warning", role: "alert" },
                    conflict,
                    " Your unsaved draft remains on this device.",
                    React.createElement(Button, { color: "inherit", onClick: () => { apiRef.current?.dispose(); setRetry(value => value + 1); } }, "Reload latest invitation")))),
        React.createElement(Provider, { value: current.api },
            React.createElement(Builder, { key: scope, goTo: (view, options) => ['dashboard', 'builder', 'gallery'].includes(view) ? back() : goTo(view, options), t: t, template: selected, user: user, openSignIn: () => openSignIn('admin-builder'), projectId: current.project.id })));
}
window.AdminBuilder = AdminBuilder;
