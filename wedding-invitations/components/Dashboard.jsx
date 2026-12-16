function dashboardAppPath(path) { return window.EA_APP?.path ? window.EA_APP.path(path) : path; }
function dashboardPublicUrl(slug = '', project) {
    const path = '/p/' + encodeURIComponent(slug);
    return window.EA_APP?.publicUrl ? window.EA_APP.publicUrl(path, project?.share_domain, project?.share_format, project?.share_name) : window.location.origin + dashboardAppPath(path);
}
function dashboardPublicLabel(slug = '', project) { return dashboardPublicUrl(slug, project).replace(/^https?:\/\//, ''); }
const DASH_GUESTS_KEY = "everafter-guests";
function guestsBackupKey(projectId) { return DASH_GUESTS_KEY + "-" + projectId; }
function loadGuestsBackup(projectId) {
    try {
        const rows = JSON.parse(localStorage.getItem(guestsBackupKey(projectId)) || "null");
        return Array.isArray(rows) ? rows : null;
    }
    catch (_) {
        return null;
    }
}
function saveGuestsBackup(projectId, guests, revision) {
    try {
        if (revision)
            localStorage.setItem(guestsBackupKey(projectId) + '-revision', revision);
        localStorage.setItem(guestsBackupKey(projectId), JSON.stringify(guests));
        return true;
    }
    catch (_) {
        return false;
    }
}
function clearGuestsBackup(projectId) {
    try {
        localStorage.removeItem(guestsBackupKey(projectId));
        localStorage.removeItem(guestsBackupKey(projectId) + '-revision');
    }
    catch (_) { }
}
function editableGuests(rows) {
    const used = new Set(rows.map(row => row?.id).filter(Boolean));
    return rows.filter(row => row && typeof row === 'object' && !Array.isArray(row)).map((row, index) => {
        if (row.id && typeof row.n === 'string')
            return row;
        let id = row.id;
        if (!id) {
            id = 'legacy-guest-' + index;
            while (used.has(id))
                id += '-';
            used.add(id);
        }
        return { ...row, id, n: String(row.n || row.name || row.guest_name || 'Guest') };
    });
}
function normalizeRsvps(rows) {
    return rows.map(r => ({
        id: r.id,
        n: r.guest_name || "Guest",
        status: r.response,
        headcount: Math.max(0, Number(r.headcount ?? 1)),
        plus: Math.max(0, (r.headcount || 1) - 1),
        events: Array.isArray(r.events) ? r.events : [],
        note: r.message || "",
        when: new Date(r.created_at).getTime(),
        diet: r.dietary || "—",
    }));
}
async function dashboardRows(read, key, current) {
    const records = new Map();
    let offset = 0;
    while (current()) {
        const page = await read(offset);
        if (!current())
            return [];
        const rows = page[key];
        if (!Array.isArray(rows))
            throw Error('These records could not be loaded.');
        rows.forEach(row => records.set(row.id, row));
        offset += rows.length;
        if (!page.limit || rows.length < page.limit || offset >= Number(page.stats?.total ?? Infinity))
            break;
        if (offset > 100000)
            throw Error('This list exceeds the maximum number of records that can be displayed.');
    }
    return [...records.values()];
}
function useDashboardSync(owner, refresh, poll) {
    const latest = React.useRef(refresh);
    latest.current = refresh;
    React.useEffect(() => {
        if (!owner)
            return;
        let timer;
        const schedule = () => {
            if (document.visibilityState === 'hidden')
                return;
            clearTimeout(timer);
            timer = setTimeout(() => latest.current(), 100);
        };
        const changed = event => {
            if (event.key !== 'everafter-project-change' || !event.newValue)
                return;
            try {
                if (JSON.parse(event.newValue).owner === owner)
                    schedule();
            }
            catch (_) { }
        };
        const restored = event => { if (event.persisted)
            schedule(); };
        window.addEventListener('focus', schedule);
        window.addEventListener('online', schedule);
        window.addEventListener('pageshow', restored);
        window.addEventListener('storage', changed);
        document.addEventListener('visibilitychange', schedule);
        const timerId = poll && window.setInterval?.(() => {
            if (document.visibilityState !== 'hidden' && navigator.onLine !== false)
                latest.current('poll');
        }, 30000);
        return () => {
            clearTimeout(timer);
            if (timerId)
                window.clearInterval(timerId);
            window.removeEventListener('focus', schedule);
            window.removeEventListener('online', schedule);
            window.removeEventListener('pageshow', restored);
            window.removeEventListener('storage', changed);
            document.removeEventListener('visibilitychange', schedule);
        };
    }, [owner, poll]);
}
function parseDashDate(value) {
    if (!value || !/^\d{4}-\d{2}-\d{2}$/.test(String(value)))
        return null;
    const [year, month, day] = String(value).split("-").map(Number);
    const date = new Date(year, month - 1, day);
    if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day)
        return null;
    date.setHours(0, 0, 0, 0);
    return date;
}
function formatDashDate(value) {
    const date = parseDashDate(value);
    if (!date)
        return "";
    return date.toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}
function Dashboard({ goTo, t, user, onSignOut, signingOut, openSignIn, projectId: routeProjectId, section }) {
    const { Status, BusyLabel } = window.EverafterLoading;
    const accountIdentity = user?.id || user?.email || "";
    const activeTab = section || (routeProjectId ? 'overview' : 'projects');
    const navigate = React.useRef(goTo);
    navigate.current = goTo;
    const [projects, setProjects] = React.useState([]);
    const [project, setProject] = React.useState(null);
    const [projectId, setProjectId] = React.useState(null);
    const [guests, setGuests] = React.useState(null);
    const [rsvps, setRsvps] = React.useState(null);
    const [analytics, setAnalytics] = React.useState(null);
    const [projLoading, setProjLoading] = React.useState(true);
    const [projectError, setProjectError] = React.useState("");
    const [selectionNotice, setSelectionNotice] = React.useState('');
    const [analyticsError, setAnalyticsError] = React.useState("");
    const [analyticsRetry, setAnalyticsRetry] = React.useState(0);
    const [rsvpError, setRsvpError] = React.useState("");
    const [rsvpBusy, setRsvpBusy] = React.useState(false);
    const responseSequence = React.useRef(0);
    const [reload, setReload] = React.useState(0);
    const loadSequence = React.useRef(0);
    const backgroundSequence = React.useRef(0);
    const backgroundRequest = React.useRef(null);
    const currentTab = React.useRef(activeTab);
    currentTab.current = activeTab;
    const [syncError, setSyncError] = React.useState('');
    const [retryingSync, setRetryingSync] = React.useState(false);
    const [billingRevision, setBillingRevision] = React.useState(0);
    const [guestSaveError, setGuestSaveError] = React.useState("");
    const [guestSaving, setGuestSaving] = React.useState(false);
    const [guestConflict, setGuestConflict] = React.useState(false);
    const guestSaveLock = React.useRef(false);
    const contentRef = React.useRef(null);
    const [detailUnavailable, setDetailUnavailable] = React.useState(false);
    const projectForTab = tab => {
        if (tab === 'projects')
            return null;
        if (tab === 'billing' || tab === 'settings')
            return routeProjectId || null;
        return routeProjectId || projectId;
    };
    const setActiveTab = tab => {
        if (tab === activeTab)
            return;
        setSelectionNotice('');
        navigate.current('dashboard', { projectId: projectForTab(tab), section: tab });
    };
    React.useEffect(() => {
        let container = contentRef.current;
        while (container) {
            container.scrollTop = 0;
            container.scrollLeft = 0;
            container = container.parentElement;
        }
        if (document.scrollingElement)
            document.scrollingElement.scrollTop = 0;
        window.scrollTo({ top: 0, left: 0, behavior: "instant" });
    }, [activeTab]);
    const eff = React.useMemo(() => {
        const cfg = (project?.has_unpublished_changes && project.live_config) || project?.config || {};
        const template = TemplateCatalog.get(project?.template_id);
        const features = window.EverafterTemplateOptions.workspaceFeatures(template, project);
        const couple = cfg.couple || project?.couple || {};
        const firstEvent = features.events && Array.isArray(cfg.events)
            ? cfg.events.find((event) => event && (event.date || event.venue || event.name || event.title))
            : null;
        const status = project?.moderation_blocked ? 'under_review' : project?.status || "not_started";
        const published = status === "published";
        return {
            name: user?.name || couple.bride || "there",
            coupleA: couple.bride || cfg.from || "",
            coupleB: couple.groom || cfg.to || "",
            features,
            isEngagement: template?.categories?.includes('engagement'),
            isApology: template?.experienceType === 'apology' || template?.id === 'dear-you',
            email: user?.email || "—",
            plan: published ? "Published invitation" : project?.moderation_blocked ? 'Under review' : (project ? "Draft invitation" : "No invitation yet"),
            domain: published && project?.slug ? dashboardPublicLabel(project.slug, project) : "",
            paidAt: user?.paidAt || null,
            slug: project?.slug || "",
            status,
            templateId: project?.template_id || template?.id || "",
            templateName: template?.name || project?.template_id || "Wedding invitation",
            weddingDate: features.date ? (couple.date || firstEvent?.date || "") : "",
            weddingTime: features.date ? (couple.timeLabel || couple.time || firstEvent?.time || "") : "",
            venue: project ? (couple.venue || firstEvent?.venue || "") : "",
        };
    }, [user, t, project]);
    const features = eff.features;
    React.useEffect(() => {
        const required = { guests: 'guestList', rsvps: 'rsvps', analytics: 'analytics' }[activeTab];
        if (required && !features[required] && !projLoading && !projectError && !detailUnavailable && projectId === routeProjectId) {
            navigate.current('dashboard', { projectId, section: 'overview', replace: true });
        }
    }, [features, activeTab, projLoading, projectError, detailUnavailable, projectId, routeProjectId]);
    const refreshResponses = React.useCallback(async (pid, projectSequence = loadSequence.current) => {
        const attempt = ++responseSequence.current;
        const current = () => projectSequence === loadSequence.current && attempt === responseSequence.current;
        setRsvpBusy(true);
        try {
            const records = await dashboardRows(offset => window.EA.listRSVPs(pid, offset), 'rsvps', current);
            if (current()) {
                setRsvps(normalizeRsvps(records));
                setRsvpError('');
            }
        }
        catch (error) {
            if (current())
                setRsvpError(error.message || 'Guest responses could not be loaded. Try again.');
        }
        finally {
            if (current())
                setRsvpBusy(false);
        }
    }, []);
    const activeProjectReady = !projLoading && (!routeProjectId || routeProjectId === projectId);
    const wantsReplies = features.rsvps && activeProjectReady && ['overview', 'rsvps', 'analytics'].includes(activeTab);
    React.useEffect(() => {
        if (!wantsReplies) {
            setRsvpBusy(false);
            if (!features.rsvps) {
                setRsvps(null);
                setRsvpError('');
            }
            return;
        }
        refreshResponses(projectId);
        return () => { responseSequence.current++; };
    }, [wantsReplies, features.rsvps, projectId, refreshResponses, activeTab]);
    const loadDashboardProject = React.useCallback(async (pid, summaries = [], loadedProject = null) => {
        const sequence = ++loadSequence.current;
        setSyncError('');
        setProjLoading(true);
        setAnalytics(null);
        setAnalyticsError("");
        setRsvpError("");
        setRsvps(null);
        setGuestConflict(false);
        setGuestSaveError("");
        if (!pid) {
            setProject(null);
            setProjectId(null);
            setGuests([]);
            setRsvps([]);
            setProjLoading(false);
            return;
        }
        const summary = summaries.find((item) => item.id === pid) || null;
        let p = summary;
        let detailOk = false;
        try {
            const full = loadedProject ? { project: loadedProject } : await window.EA.getProject(pid);
            if (sequence !== loadSequence.current)
                return;
            if (full.project?.id === pid) {
                p = full.project;
                detailOk = true;
            }
            else
                p = summary;
        }
        catch (_) {
            p = summary;
        }
        if (sequence !== loadSequence.current)
            return;
        setDetailUnavailable(!detailOk);
        setGuestSaveError(detailOk ? "" : "The saved invitation details could not be loaded. Reload the invitation to try again.");
        setProject(p);
        setProjectId(pid);
        const dbGuests = Array.isArray(p?.config?.guests) ? editableGuests(p.config.guests) : [];
        const backup = detailOk && window.EverafterTemplateOptions.workspaceFeatures(TemplateCatalog.get(p.template_id), p).guestList ? loadGuestsBackup(pid) : null;
        if (backup !== null) {
            setGuests(editableGuests(backup));
            let base = null;
            try {
                base = localStorage.getItem(guestsBackupKey(pid) + '-revision');
            }
            catch (_) { }
            const conflict = Boolean(base && base !== p.guest_revision);
            setGuestConflict(conflict);
            setGuestSaveError(conflict ? 'The guest list changed since this device saved its copy. Export your local list, or discard it and load the current list.' : "Unsaved guest changes were restored from this device. Save them to your account, or discard them to use the last saved list.");
        }
        else {
            setGuests(dbGuests);
        }
        setProjLoading(false);
    }, []);
    React.useEffect(() => {
        let cancelled = false;
        if (!window.EA?.isLoggedIn()) {
            setProjects([]);
            setProject(null);
            setProjectId(null);
            setGuests([]);
            setRsvps([]);
            setProjLoading(false);
            return;
        }
        setProjLoading(true);
        setProjectError("");
        dashboardRows(offset => window.EA.listProjects({ limit: 100, offset }), 'projects', () => !cancelled)
            .then(async (projects) => {
            if (cancelled)
                return;
            setProjects(projects);
            const requested = routeProjectId && projects.find(item => item.id === routeProjectId);
            if (routeProjectId && !requested) {
                setSelectionNotice('That invitation is unavailable. Open one of your saved invitations below.');
                navigate.current('dashboard', { projectId: null, section: 'projects', replace: true });
                return;
            }
            const summary = requested || projects.find(item => item.status === 'published') || projects[0];
            const pid = summary?.id || null;
            await loadDashboardProject(pid, projects);
        })
            .catch(err => {
            if (cancelled)
                return;
            setProjectError(err.message || "Your projects could not be loaded. Please retry.");
            setProjects([]);
            setProject(null);
            setProjectId(null);
            setGuests([]);
            setRsvps([]);
        })
            .finally(() => { if (!cancelled)
            setProjLoading(false); });
        return () => { cancelled = true; loadSequence.current++; };
    }, [accountIdentity, routeProjectId, loadDashboardProject, reload]);
    React.useEffect(() => {
        if (activeTab !== "analytics" || !features.analytics || projLoading || !projectId || !window.EA?.isLoggedIn())
            return;
        let cancelled = false;
        setAnalyticsError("");
        window.EA.getAnalytics(projectId)
            .then(data => { if (!cancelled)
            setAnalytics(data); })
            .catch(error => { if (!cancelled)
            setAnalyticsError(error.message || "Analytics could not be loaded. Try again."); });
        return () => { cancelled = true; };
    }, [activeTab, projectId, analyticsRetry, features.analytics, projLoading]);
    async function refreshWorkspace(trigger) {
        if (projLoading || !window.EA?.isLoggedIn() || guestSaveLock.current)
            return;
        if (trigger === 'poll' && backgroundRequest.current !== null)
            return;
        const sequence = ++backgroundSequence.current;
        backgroundRequest.current = sequence;
        const selection = loadSequence.current;
        const current = () => sequence === backgroundSequence.current && selection === loadSequence.current;
        try {
            if (window.EA.refreshSession) {
                const session = await window.EA.refreshSession();
                if (!current() || session.user?.id !== accountIdentity)
                    return;
            }
            if (projectError) {
                setReload(value => value + 1);
                return;
            }
            const summaries = await dashboardRows(offset => window.EA.listProjects({ limit: 100, offset }), 'projects', current);
            if (!current())
                return;
            setProjects(summaries);
            if (currentTab.current === 'billing')
                setBillingRevision(value => value + 1);
            const summary = summaries.find(row => row.id === projectId);
            if (projectId ? !summary : summaries.length > 0) {
                setReload(value => value + 1);
                return;
            }
            if (!projectId) {
                setSyncError('');
                return;
            }
            const reuseDetail = trigger === 'poll' && !detailUnavailable && project?.updated_at && summary.updated_at === project.updated_at
                && ['status', 'slug', 'moderation_blocked', 'paid', 'has_unpublished_changes'].every(key => project[key] === summary[key]);
            const updated = reuseDetail ? project : (await window.EA.getProject(projectId)).project;
            if (!current() || guestSaveLock.current)
                return;
            if (updated?.id !== projectId)
                throw Error('The current invitation could not be confirmed.');
            if (detailUnavailable) {
                await loadDashboardProject(projectId, summaries, updated);
                return;
            }
            const hasLocalEdits = Boolean(guestSaveError);
            if (hasLocalEdits && project?.guest_revision !== updated.guest_revision) {
                setGuestConflict(true);
                setGuestSaveError('The guest list changed on another device. Export your local copy, or discard it to load the current list.');
            }
            else if (!hasLocalEdits && project?.guest_revision !== updated.guest_revision) {
                setGuests(editableGuests(updated.config?.guests || []));
            }
            setProject(updated);
            setSyncError('');
            const updatedFeatures = window.EverafterTemplateOptions.workspaceFeatures(TemplateCatalog.get(updated.template_id), updated);
            if (currentTab.current === 'analytics' && updatedFeatures.analytics)
                setAnalyticsRetry(value => value + 1);
            if (features.rsvps && updatedFeatures.rsvps && ['overview', 'rsvps', 'analytics'].includes(currentTab.current))
                await refreshResponses(projectId, selection);
        }
        catch (error) {
            if (current()) {
                if (error.status === 404)
                    setReload(value => value + 1);
                else
                    setSyncError('Could not refresh your workspace. Showing the last loaded information.');
            }
        }
        finally {
            if (backgroundRequest.current === sequence)
                backgroundRequest.current = null;
        }
    }
    useDashboardSync(accountIdentity, refreshWorkspace, activeTab !== 'settings');
    async function retryWorkspace() {
        if (retryingSync)
            return;
        setRetryingSync(true);
        try {
            await refreshWorkspace();
        }
        finally {
            setRetryingSync(false);
        }
    }
    const persistGuests = async (newGuests, expectedRevision = project?.guest_revision) => {
        if (guestSaveLock.current)
            return false;
        if (!projectId || !window.EA?.isLoggedIn()) {
            setGuestSaveError("Sign in and select a project to save your guest list.");
            return false;
        }
        if (!features.guestList || guestConflict)
            return false;
        if (detailUnavailable) {
            setGuestSaveError("Load the invitation again before editing guests, so the saved list stays safe.");
            return false;
        }
        guestSaveLock.current = true;
        backgroundSequence.current++;
        setGuestSaving(true);
        setGuests(newGuests);
        const sequence = loadSequence.current;
        try {
            const result = await window.EA.saveGuests(projectId, newGuests, expectedRevision);
            clearGuestsBackup(projectId);
            if (sequence === loadSequence.current) {
                setProject(p => p?.id === projectId ? { ...p, ...result.project } : p);
                setGuestSaveError("");
            }
            return true;
        }
        catch (error) {
            const backedUp = saveGuestsBackup(projectId, newGuests, expectedRevision);
            if (sequence === loadSequence.current && error.code === 'GUESTS_CHANGED') {
                setGuestConflict(true);
                setGuestSaveError('This guest list changed on another device. Export your local copy, or discard it and load the current list.');
                return false;
            }
            if (sequence === loadSequence.current)
                setGuestSaveError(backedUp
                    ? "Guest changes are kept on this device, but are not saved to your account yet. Check your connection and try saving again."
                    : "Guest changes could not be saved. Keep this page open and try saving again, or export a CSV to keep a copy.");
            return false;
        }
        finally {
            guestSaveLock.current = false;
            setGuestSaving(false);
        }
    };
    const updateSharedProject = React.useCallback(updater => {
        backgroundSequence.current++;
        setProject(current => current?.id === projectId ? updater(current) : current);
        setProjects(items => items.map(item => item.id === projectId ? updater(item) : item));
    }, [projectId]);
    const deleteDashboardProject = React.useCallback(async (targetProject) => {
        if (!targetProject?.id || !window.EA?.isLoggedIn())
            return { ok: false, reason: "not_ready" };
        try {
            await window.EA.deleteProject(targetProject.id);
            backgroundSequence.current++;
            setProjects(items => items.filter(item => item.id !== targetProject.id));
            setReload(value => value + 1);
            return { ok: true };
        }
        catch (err) {
            return { ok: false, reason: err.message || "Delete failed" };
        }
    }, []);
    const guestList = features.guestList ? guests ?? [] : [];
    const rsvpList = React.useMemo(() => {
        if (!features.rsvps || !rsvps)
            return [];
        return features.events ? rsvps : rsvps.map(reply => ({ ...reply, events: [] }));
    }, [features.rsvps, features.events, rsvps]);
    const traffic = analytics && !features.rsvps ? { ...analytics, events: analytics.events?.filter(event => event.event_type !== 'rsvp_open') } : analytics;
    const accountTab = activeTab === 'billing' || activeTab === 'settings';
    const selectProject = pid => {
        setSelectionNotice('');
        if (pid !== projectId)
            setProjLoading(true);
        goTo('dashboard', { projectId: pid, section: 'overview' });
    };
    if (!user && !window.EA?.isLoggedIn()) {
        const { Button = 'button', Paper = 'section' } = window.EverafterCustomerUI || {};
        return React.createElement("main", { className: "dashboard-entry" },
            React.createElement(Paper, { component: "section", variant: "outlined", className: "ea-dash-entry-card", "aria-labelledby": "dashboard-entry-title" },
                window.EverafterBrand && React.createElement("div", { className: "ea-dash-entry-mark" },
                    React.createElement(window.EverafterBrand, null)),
                React.createElement("h1", { id: "dashboard-entry-title" }, "Your invitations"),
                React.createElement("p", null, "Sign in to view, edit, and share your invitations."),
                React.createElement("div", { className: "ea-dash-entry-actions" },
                    React.createElement(Button, { variant: "contained", onClick: () => openSignIn?.('dashboard') }, "Sign in to your account"),
                    React.createElement(Button, { onClick: () => goTo('gallery') }, "Explore templates first"))));
    }
    return (React.createElement("div", { className: "account-pages dashboard-page" },
        React.createElement("div", { className: "dashboard-layout" },
            React.createElement(DashSidebar, { activeTab: activeTab, setActiveTab: setActiveTab, hrefForTab: tab => routeFor('dashboard', null, projectForTab(tab), tab), eff: eff, features: activeProjectReady ? features : null, onSignOut: onSignOut, signingOut: signingOut, projects: projects, projectId: projectId, onSelect: selectProject }),
            React.createElement("main", { ref: contentRef, className: "dashboard-content", "aria-busy": !accountTab && !activeProjectReady && !projectError },
                syncError && React.createElement("div", { className: "account-alert", role: "status" },
                    syncError,
                    " ",
                    React.createElement("button", { className: "btn btn-ghost", disabled: retryingSync, "aria-busy": retryingSync, onClick: retryWorkspace },
                        React.createElement(BusyLabel, { busy: retryingSync }, retryingSync ? 'Refreshing…' : 'Retry refresh'))),
                accountTab && (activeTab === 'billing' ? React.createElement(DashBilling, { revision: billingRevision }) : React.createElement(DashSettings, { eff: eff, goTo: goTo, project: project })),
                !accountTab && !activeProjectReady && !projectError && React.createElement(Status, { className: "account-state", message: routeProjectId ? 'Opening your invitation…' : 'Opening your invitations…' }),
                !accountTab && projectError && React.createElement("div", { className: "account-alert", role: "alert" },
                    projectError,
                    " ",
                    React.createElement("button", { className: "btn btn-ghost", onClick: () => setReload(v => v + 1) }, "Try again")),
                !accountTab && selectionNotice && React.createElement("p", { className: "account-alert", role: "status" }, selectionNotice),
                !accountTab && activeProjectReady && guestSaveError && (React.createElement("div", { role: "alert", className: "account-alert" },
                    React.createElement("span", null, guestSaveError),
                    detailUnavailable ? React.createElement("button", { className: "btn btn-ghost", onClick: () => loadDashboardProject(projectId, projects) }, "Reload invitation") : React.createElement(React.Fragment, null,
                        guestConflict ? React.createElement("button", { className: "btn btn-ghost", onClick: () => downloadCsvFile('everafter-local-guests.csv', guestCsvRows(guestList)) }, "Export local copy") : React.createElement("button", { className: "btn btn-ghost", disabled: guestSaving, "aria-busy": guestSaving, onClick: () => persistGuests(guestList) },
                            React.createElement(BusyLabel, { busy: guestSaving }, guestSaving ? "Saving…" : "Save guest changes")),
                        React.createElement("button", { className: "btn btn-ghost", disabled: guestSaving, onClick: () => { clearGuestsBackup(projectId); setGuests(editableGuests(project?.config?.guests || [])); setGuestSaveError(""); if (guestConflict)
                                loadDashboardProject(projectId, projects); } }, "Discard unsaved changes")))),
                !accountTab && activeProjectReady && !projectError && React.createElement(React.Fragment, null,
                    wantsReplies && rsvpError && React.createElement("div", { className: "account-alert", role: "alert" },
                        rsvpError,
                        " ",
                        React.createElement("button", { className: "btn btn-ghost", disabled: rsvpBusy, "aria-busy": rsvpBusy, onClick: () => refreshResponses(projectId) },
                            React.createElement(BusyLabel, { busy: rsvpBusy }, rsvpBusy ? 'Refreshing responses…' : 'Retry responses'))),
                    activeTab === "projects" && React.createElement(DashProjects, { accountId: user?.id, projects: projects, projectId: projectId, loadProject: selectProject, deleteProject: deleteDashboardProject, goTo: goTo }),
                    activeTab === "overview" && React.createElement(DashOverview, { eff: eff, features: features, project: project, goTo: goTo, setActiveTab: setActiveTab, guests: guestList, rsvps: rsvpList, rsvpsLoading: wantsReplies && rsvps === null && !rsvpError, rsvpsUnavailable: Boolean(rsvpError) }),
                    activeTab === "design" && React.createElement(DashDesign, { key: projectId, goTo: goTo, eff: eff, project: project, setActiveTab: setActiveTab }),
                    !project && ["share", "guests", "rsvps", "analytics"].includes(activeTab) && React.createElement(DashboardEmpty, { goTo: goTo }),
                    project && activeTab === "share" && React.createElement(DashShare, { key: projectId, eff: eff, projectId: projectId, project: project, setProject: updateSharedProject, guests: guestList, detailUnavailable: detailUnavailable, refreshWorkspace: refreshWorkspace }),
                    features.guestList && activeTab === "guests" && React.createElement(DashGuests, { key: projectId, guests: guestList, revision: project?.guest_revision, eventsEnabled: features.events, persistGuests: persistGuests, saving: guestSaving, unavailable: detailUnavailable || guestConflict, eff: eff }),
                    features.rsvps && activeTab === "rsvps" && !rsvpError && (rsvps === null ? React.createElement(Status, { className: "account-state", message: "Loading guest responses\u2026" }) : React.createElement(DashRsvps, { rsvps: rsvpList, eventsEnabled: features.events, guests: guestList, busy: rsvpBusy, onRefresh: () => refreshResponses(projectId) })),
                    features.analytics && activeTab === "analytics" && (analyticsError ? React.createElement("div", { className: "account-alert", role: "alert" },
                        analyticsError,
                        React.createElement("button", { className: "btn btn-ghost", onClick: () => setAnalyticsRetry(v => v + 1) }, "Try again")) : analytics === null ? React.createElement(Status, { className: "account-state", message: "Loading invitation analytics\u2026" }) : !features.rsvps || rsvps === null || rsvpError ? React.createElement(DashTrafficSummary, { analytics: traffic, loadingReplies: wantsReplies && !rsvpError && rsvps === null }) : React.createElement(DashAnalytics, { analytics: analytics, rsvps: rsvpList })))))));
}
const DASH_ICON_PATHS = {
    projects: 'M3 6h18v12H3zM3 7l9 6 9-6',
    overview: 'M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z',
    design: 'M4 16.5V20h3.5L20 7.5 16.5 4zM14 6.5l3.5 3.5',
    share: 'M8 12l8-5m-8 5l8 5M8 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm13-6a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Zm0 12a2.5 2.5 0 1 1-5 0 2.5 2.5 0 0 1 5 0Z',
    guests: 'M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2m16 0v-2a4 4 0 0 0-3-3.85M14 7a4 4 0 1 1-8 0 4 4 0 0 1 8 0Zm4-3a3.5 3.5 0 0 1 0 7',
    rsvps: 'M4 4h16v12H9l-5 4zM8 10l3 3 5-6',
    analytics: 'M4 4v16h16M9 16v-4m5 4V8m5 8V5',
    billing: 'M3 6h18v12H3zM3 10h18M7 14h4',
    settings: 'M4 7h8m4 0h4M4 17h4m4 0h8M16 7a2 2 0 1 1-4 0 2 2 0 0 1 4 0ZM12 17a2 2 0 1 1-4 0 2 2 0 0 1 4 0Z',
    signout: 'M12 5H4v14h8m-2-7h11m-4-4 4 4-4 4',
    plus: 'M12 5v14M5 12h14',
    next: 'M6 12h12m-5-5 5 5-5 5',
    external: 'M12 5h7v7M19 5l-9 9m-2-8H5v13h13v-3',
    date: 'M4 6h16v14H4zM8 4v4m8-4v4M4 10h16',
    check: 'm5 12 4 4L19 6'
};
function DashIcon({ name }) {
    const SvgIcon = window.EverafterCustomerUI?.SvgIcon;
    if (!SvgIcon)
        return null;
    return React.createElement(SvgIcon, { "aria-hidden": "true", fontSize: "small" },
        React.createElement("path", { d: DASH_ICON_PATHS[name], fill: "none", stroke: "currentColor", strokeWidth: "1.65", strokeLinecap: "round", strokeLinejoin: "round" }));
}
function DashTitle({ title, description, actions }) {
    return React.createElement("header", { className: "ea-dash-heading" },
        React.createElement("div", null,
            React.createElement("h1", null, title),
            description && React.createElement("p", null, description)),
        actions && React.createElement("div", { className: "ea-dash-heading-actions" }, actions));
}
function DashPoster({ template, sizes, className, eager = false }) {
    const image = window.templateCardPoster?.(template);
    return React.createElement("div", { className: className, "aria-hidden": "true" }, image?.src ? React.createElement("img", { src: image.src, srcSet: image.srcSet, sizes: sizes, alt: "", loading: eager ? 'eager' : 'lazy', decoding: "async" })
        : React.createElement(DashIcon, { name: "projects" }));
}
function DashStatus({ project, onDark = false }) {
    const Chip = window.EverafterCustomerUI?.Chip;
    const live = project.status === 'published' && !project.moderation_blocked;
    const state = project.moderation_blocked ? 'Under review' : live && project.has_unpublished_changes ? 'Live · Unpublished changes' : live ? 'Live' : project.status === 'archived' ? 'Archived' : 'Draft';
    const className = 'ea-dash-status' + (onDark ? ' on-dark' : '') + (live ? ' is-live' : '');
    if (!Chip)
        return React.createElement("span", { className: className }, state);
    return React.createElement(Chip, { label: state, className: className, size: "small", icon: React.createElement("span", { className: "ea-dash-status-dot" }) });
}
function DashSidebar({ activeTab, setActiveTab, hrefForTab, eff, features, onSignOut, signingOut = false, projects = [], projectId, onSelect }) {
    const { Button = 'button', Avatar = 'span', List = 'div', ListItemButton = 'button', TextField } = window.EverafterCustomerUI || {};
    const { BusyLabel } = window.EverafterLoading;
    const groups = [
        { title: 'Library', items: [['projects', 'All invitations']] },
        { title: 'This invitation', items: projectId ? [
                ['overview', 'Overview'], ['design', 'Design'], ['share', 'Share & publish'],
                ...(features?.guestList ? [['guests', 'Guest list']] : []),
                ...(features?.rsvps ? [['rsvps', 'RSVPs']] : []),
                ...(features?.analytics ? [['analytics', 'Analytics']] : [])
            ] : [] },
        { title: 'Account', items: [['billing', 'Payments'], ['settings', 'Settings']] }
    ].filter(group => group.items.length);
    const select = (id, label, value, onChange, options) => TextField
        ? React.createElement(DashControl, { id: id, label: label },
            React.createElement(TextField, { id: id, value: value, onChange: event => onChange(event.target.value), select: true, fullWidth: true, slotProps: { select: { native: true } } }, options))
        : React.createElement("label", null,
            label,
            React.createElement("select", { id: id, value: value, onChange: event => onChange(event.target.value) }, options));
    return React.createElement("aside", { className: "dash-sidebar ea-dash-sidebar", "aria-label": "Customer workspace" },
        React.createElement("div", { className: "ea-dash-switchers" },
            projects.length > 1 && React.createElement("div", { className: "ea-dash-project-switch" }, select('dashboard-invitation', 'Active invitation', projectId || '', onSelect, [
                !projectId && React.createElement("option", { key: "initial", value: "" }, "Choose invitation"),
                ...projects.map(item => React.createElement("option", { key: item.id, value: item.id }, dashProjectTitle(item)))
            ])),
            React.createElement("div", { className: "ea-dash-mobile-switch" }, select('dashboard-section', 'Workspace section', projectId || activeTab !== 'overview' ? activeTab : 'projects', setActiveTab, groups.map(({ title, items }) => React.createElement("optgroup", { key: title, label: title }, items.map(([id, label]) => React.createElement("option", { key: id, value: id }, label))))))),
        React.createElement("nav", { className: "dash-nav", "aria-label": "Invitation workspace" }, groups.map(({ title, items }) => React.createElement("div", { className: "ea-dash-nav-group", key: title },
            React.createElement("p", { className: "ea-dash-nav-label" }, title),
            React.createElement(List, { component: "div", disablePadding: true }, items.map(([id, label]) => React.createElement(ListItemButton, { key: id, component: "a", href: hrefForTab(id), selected: activeTab === id, className: "ea-dash-nav-item", "aria-current": activeTab === id ? 'page' : undefined, onClick: event => {
                    if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
                        return;
                    event.preventDefault();
                    setActiveTab(id);
                } },
                React.createElement(DashIcon, { name: id }),
                React.createElement("span", null, label))))))),
        React.createElement("div", { className: "ea-dash-identity" },
            React.createElement(Avatar, { "aria-hidden": "true", className: "ea-dash-avatar" }, (eff.name || '?').charAt(0).toUpperCase()),
            React.createElement("div", null,
                React.createElement("strong", null, eff.name || 'Your account'),
                React.createElement("small", null, eff.email)),
            onSignOut && React.createElement(Button, { className: "ea-dash-signout", onClick: onSignOut, disabled: signingOut, "aria-busy": signingOut, "aria-label": signingOut ? 'Signing out…' : 'Sign out', title: "Sign out" }, signingOut ? React.createElement(BusyLabel, { busy: true }) : React.createElement(DashIcon, { name: "signout" }))));
}
function dashTemplateFor(templateId) {
    return TemplateCatalog.get(templateId);
}
function dashProjectTitle(project) {
    const couple = project?.config?.couple || project?.couple || {};
    const pair = [couple.bride, couple.groom];
    if (window.EverafterTemplateOptions?.groomFirst?.(project?.template_id, project?.config))
        pair.reverse();
    const names = pair.filter(Boolean).join(" & ");
    return project?.name || names || "Wedding invitation";
}
function copyTextToClipboard(text) {
    const value = String(text || "");
    if (!value)
        return Promise.resolve(false);
    const fallback = () => new Promise((resolve) => {
        const el = document.createElement("textarea");
        el.value = value;
        el.setAttribute("readonly", "");
        el.style.position = "fixed";
        el.style.top = "0";
        el.style.left = "-9999px";
        el.style.opacity = "0";
        document.body.appendChild(el);
        el.focus();
        el.select();
        el.setSelectionRange(0, el.value.length);
        let ok = false;
        try {
            ok = document.execCommand("copy");
        }
        catch (_) {
            ok = false;
        }
        el.remove();
        resolve(ok);
    });
    if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(value).then(() => true).catch(fallback);
    }
    return fallback();
}
function useDashboardDialog(active, onClose, busy = false) {
    const ref = React.useRef(null), close = React.useRef(onClose), locked = React.useRef(busy);
    close.current = onClose;
    locked.current = busy;
    React.useEffect(() => {
        if (!active)
            return;
        const entry = window.EA_DIALOG_HISTORY?.open('workspace', () => close.current?.());
        return () => { entry?.close(); };
    }, [active]);
    React.useEffect(() => {
        if (!active || window.EverafterCustomerUI?.Dialog)
            return;
        const previous = document.activeElement, overflow = document.body.style.overflow;
        document.body.style.overflow = 'hidden';
        const timer = setTimeout(() => (ref.current?.querySelector('[data-dialog-initial], input, button') || ref.current)?.focus(), 0);
        const onKey = event => {
            if (event.key === 'Escape' && !locked.current) {
                event.preventDefault();
                close.current?.();
            }
            if (event.key !== 'Tab')
                return;
            const controls = Array.from(ref.current?.querySelectorAll('button:not([disabled]), input:not([disabled]), select:not([disabled]), a[href]') || []);
            const first = controls[0], last = controls[controls.length - 1];
            if (!first) {
                event.preventDefault();
                ref.current?.focus();
            }
            else if (event.shiftKey && (document.activeElement === first || !ref.current.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && (document.activeElement === last || !ref.current.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => { clearTimeout(timer); document.removeEventListener('keydown', onKey); document.body.style.overflow = overflow; previous?.focus?.(); };
    }, [active]);
    return ref;
}
const DASH_PROJECT_FILTERS = [['all', 'All statuses'], ['draft', 'Draft'], ['published', 'Live'], ['archived', 'Archived'], ['review', 'Under review']];
const DASH_GUEST_FILTERS = ['All', 'Pending', 'Accepted', 'Declined', "Bride's side", "Groom's side"];
const DASH_RESPONSE_FILTERS = ['All', 'Accepted', 'Maybe', 'Declined', "Bride's side", "Groom's side"];
function useDashboardFilter(options) {
    const valueOf = option => Array.isArray(option) ? option[0] : option;
    const read = () => {
        const filter = new URLSearchParams(window.location.search).get('filter');
        return options.some(option => valueOf(option) === filter) ? filter : valueOf(options[0]);
    };
    const [value, setValue] = React.useState(read);
    React.useEffect(() => {
        const restore = () => setValue(read());
        window.addEventListener('popstate', restore);
        return () => window.removeEventListener('popstate', restore);
    }, [options]);
    return [value, next => {
            const params = new URLSearchParams(window.location.search);
            if (next === valueOf(options[0]))
                params.delete('filter');
            else
                params.set('filter', next);
            const search = params.toString();
            const path = window.location.pathname + (search ? '?' + search : '') + (window.location.hash || '');
            window.history.replaceState(window.history.state, '', path);
            setValue(next);
        }];
}
function DashProjects({ accountId, projects, projectId, loadProject, deleteProject, goTo }) {
    const { BusyLabel } = window.EverafterLoading;
    const savedList = window.history?.state?.dashboardList;
    const previousList = accountId && savedList?.owner === accountId ? savedList : null;
    const [query, setQuery] = React.useState(() => previousList?.query || '');
    const rememberList = (value, top) => {
        if (!accountId)
            return;
        try {
            window.history.replaceState({ ...window.history.state, dashboardList: { owner: accountId, query: value, top } }, '');
        }
        catch (_) { }
    };
    React.useEffect(() => {
        if (!(previousList?.top > 0))
            return;
        const frame = window.requestAnimationFrame(() => window.scrollTo({ top: previousList.top, behavior: 'instant' }));
        return () => window.cancelAnimationFrame(frame);
    }, [accountId]);
    const search = value => { setQuery(value); rememberList(value, 0); };
    const [status, setStatus] = useDashboardFilter(DASH_PROJECT_FILTERS);
    const [deletingId, setDeletingId] = React.useState(null);
    const [deleteTarget, setDeleteTarget] = React.useState(null);
    const [deleteMsg, setDeleteMsg] = React.useState("");
    const deleteError = React.useRef(null);
    React.useEffect(() => { if (deleteMsg)
        deleteError.current?.focus(); }, [deleteMsg]);
    const sorted = [...(projects || [])].sort((a, b) => new Date(b.updated_at || b.created_at || 0) - new Date(a.updated_at || a.created_at || 0));
    const visible = sorted.filter(item => (status === 'all' || (item.moderation_blocked ? 'review' : item.status) === status)
        && [dashProjectTitle(item), dashTemplateFor(item.template_id)?.name, item.slug].some(value => String(value || '').toLowerCase().includes(query.trim().toLowerCase())));
    const openProject = (project) => {
        rememberList(query, window.scrollY);
        loadProject(project.id);
    };
    const editProject = (project) => {
        rememberList(query, window.scrollY);
        const template = dashTemplateFor(project.template_id);
        goTo("builder", { template, projectId: project.id });
    };
    const requestDelete = (project) => {
        if (deletingId)
            return;
        setDeleteMsg("");
        setDeleteTarget(project);
    };
    const closeDelete = () => {
        if (!deletingId)
            setDeleteTarget(null);
    };
    const deleteDialog = useDashboardDialog(Boolean(deleteTarget), closeDelete, Boolean(deletingId));
    const removeProject = async () => {
        const project = deleteTarget;
        if (!project || deletingId)
            return;
        setDeleteMsg("");
        setDeletingId(project.id);
        const result = await deleteProject(project);
        setDeletingId(null);
        if (!result?.ok) {
            setDeleteMsg(result?.reason || "Could not delete invitation.");
            return;
        }
        setDeleteTarget(null);
    };
    const { Button = 'button', Paper = 'article', Dialog, DialogTitle, DialogContent, DialogActions, Alert = 'div' } = window.EverafterCustomerUI || {};
    const cancel = React.createElement(Button, { autoFocus: true, onClick: closeDelete, disabled: !!deletingId }, "Cancel");
    const confirm = React.createElement(Button, { variant: "contained", color: "error", onClick: removeProject, disabled: !!deletingId, "aria-busy": !!deletingId },
        React.createElement(BusyLabel, { busy: !!deletingId }, deletingId ? "Deleting..." : "Delete invitation"));
    const error = deleteMsg && React.createElement(Alert, { ref: deleteError, tabIndex: -1, severity: "error", className: "dashboard-delete-error", role: "alert" }, deleteMsg);
    const deleteTitle = deleteTarget ? 'Delete ' + dashProjectTitle(deleteTarget) + '?' : '';
    const deleteDescription = 'The invitation and its saved data will be permanently deleted. Any shared link will stop working.';
    const add = React.createElement(Button, { variant: "contained", startIcon: React.createElement(DashIcon, { name: "plus" }), onClick: () => goTo('gallery') }, "Create invitation");
    return React.createElement("div", { className: "ea-dash-library" },
        React.createElement(DashTitle, { title: "Your invitations", description: sorted.length ? sorted.length + ' saved invitation' + (sorted.length === 1 ? '' : 's') : undefined, actions: sorted.length ? add : null }),
        sorted.length === 0 ? React.createElement(DashboardEmpty, { goTo: goTo }) : React.createElement(React.Fragment, null,
            React.createElement("div", { className: "ea-dash-library-tools" },
                React.createElement(DashField, { type: "search", label: "Search invitations", value: query, onChange: search, placeholder: "Invitation name or design" }),
                React.createElement(DashSelect, { label: "Publication status", value: status, onChange: setStatus, options: DASH_PROJECT_FILTERS })),
            visible.length === 0 && React.createElement(Paper, { variant: "outlined", className: "ea-dash-empty" },
                React.createElement("p", null, "No invitations match these filters."),
                React.createElement(Button, { onClick: () => { search(''); setStatus('all'); } }, "Clear filters")),
            React.createElement("div", { className: "ea-dash-card-grid" }, visible.map(project => {
                const template = dashTemplateFor(project.template_id);
                const updated = project.updated_at || project.created_at;
                const live = project.status === 'published' && !project.moderation_blocked && project.slug;
                return React.createElement(Paper, { component: "article", variant: "outlined", key: project.id, className: "ea-dash-card" },
                    React.createElement("div", { className: "ea-dash-card-body" },
                        React.createElement(DashPoster, { template: template, sizes: "84px", className: "ea-dash-card-poster" }),
                        React.createElement("div", { className: "ea-dash-card-summary" },
                            React.createElement("div", { className: "ea-dash-card-state" },
                                React.createElement(DashStatus, { project: project }),
                                project.id === projectId && React.createElement("span", null, "Active invitation")),
                            React.createElement("h2", null, dashProjectTitle(project)),
                            React.createElement("p", null, template?.name || project.template_id),
                            updated && React.createElement("time", { dateTime: updated },
                                "Updated ",
                                new Date(updated).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })))),
                    React.createElement("div", { className: "ea-dash-card-actions" },
                        React.createElement(Button, { variant: "outlined", endIcon: React.createElement(DashIcon, { name: "next" }), onClick: () => openProject(project) }, "Open workspace"),
                        React.createElement(Button, { onClick: () => editProject(project) }, "Edit"),
                        live && React.createElement(Button, { component: "a", href: dashboardPublicUrl(project.slug, project), target: "_blank", rel: "noopener", title: "Open the live invitation" }, "View"),
                        React.createElement(Button, { className: "ea-dash-card-delete", onClick: () => requestDelete(project) }, "Delete")));
            }))),
        deleteTarget && (Dialog ? React.createElement(Dialog, { open: true, onClose: closeDelete, "aria-labelledby": "delete-project-title" },
            React.createElement(DialogTitle, { id: "delete-project-title" }, deleteTitle),
            React.createElement(DialogContent, null,
                React.createElement("p", null, deleteDescription),
                error),
            React.createElement(DialogActions, null,
                cancel,
                confirm)) : React.createElement("div", { className: "dash-confirm-overlay" },
            React.createElement("div", { ref: deleteDialog, tabIndex: -1, className: "dash-confirm-modal", role: "dialog", "aria-modal": "true", "aria-labelledby": "delete-project-title" },
                React.createElement("h2", { id: "delete-project-title" }, deleteTitle),
                React.createElement("p", null, deleteDescription),
                error,
                React.createElement("div", { className: "dash-confirm-actions" },
                    cancel,
                    confirm)))));
}
function DashboardEmpty({ goTo }) {
    const { Button = 'button', Paper = 'article' } = window.EverafterCustomerUI || {};
    const designs = ['sargam', 'ivory-reverie', 'lilac-vows'].map(id => TemplateCatalog.list('builder').find(t => t.id === id)).filter(Boolean);
    return React.createElement(Paper, { variant: "outlined", component: "section", className: "ea-dash-start" },
        React.createElement("div", null,
            React.createElement("h2", null, "Create your first invitation"),
            React.createElement("p", null, "Choose a design and personalise it. Your draft will be saved here until you're ready to publish."),
            React.createElement(Button, { variant: "contained", endIcon: React.createElement(DashIcon, { name: "next" }), onClick: () => goTo('gallery') }, "Browse designs")),
        designs.length > 0 && React.createElement("div", { className: "ea-dash-start-designs" }, designs.map(template => React.createElement("button", { key: template.id, type: "button", onClick: () => goTo('builder', { template, projectId: null }) },
            React.createElement(DashPoster, { template: template, sizes: "100px", className: "ea-dash-start-poster" }),
            React.createElement("span", null, template.name)))));
}
function DashOverview({ eff, project, features, goTo, setActiveTab, guests, rsvps, rsvpsUnavailable = false, rsvpsLoading = false }) {
    const { Button = 'button', Paper = 'section' } = window.EverafterCustomerUI || {};
    const { Status } = window.EverafterLoading;
    if (!project)
        return React.createElement(React.Fragment, null,
            React.createElement(DashTitle, { title: "Your invitations" }),
            React.createElement(DashboardEmpty, { goTo: goTo }));
    if (eff.isApology)
        return React.createElement(DashKeepsakeOverview, { eff: eff, project: project, goTo: goTo, setActiveTab: setActiveTab });
    const template = dashTemplateFor(project.template_id);
    const title = dashProjectTitle(project);
    const live = project.status === 'published' && !project.moderation_blocked && Boolean(project.slug);
    const dateLabel = features?.date && parseDashDate(eff.weddingDate) ? formatDashDate(eff.weddingDate) : '';
    const replyTools = Boolean(features?.rsvps);
    const invited = rsvps.filter(row => row.status === 'yes');
    const maybe = rsvps.filter(row => row.status === 'maybe').length;
    const declined = rsvps.filter(row => row.status === 'no').length;
    const headcount = invited.reduce((sum, row) => sum + (row.headcount ?? (1 + (row.plus || 0))), 0);
    const responseTotal = rsvpsUnavailable || rsvpsLoading ? '—' : rsvps.length;
    const recent = rsvps.slice(0, 3);
    const edit = () => goTo('builder', { template, projectId: project.id });
    const statusMessage = project.moderation_blocked ? 'Publishing is paused while this design is under review.'
        : live && project.has_unpublished_changes ? 'Your edits are saved. Guests will see them after you publish changes.'
            : live ? 'Your link is ready to share with your guests.'
                : 'Your draft is saved. Preview it when you’re ready to publish.';
    const tools = [
        { id: 'design', label: 'Edit design', description: 'Update your saved content and sections.', show: live || !!project.moderation_blocked, action: edit },
        { id: 'share', label: 'Publish your invitation', description: 'Create your shareable link.', show: !live && !project.moderation_blocked },
        { id: 'guests', label: 'Guest list', description: guests.length ? guests.length + ' saved guest' + (guests.length === 1 ? '' : 's') : 'Add guests manually or import a CSV.', show: features?.guestList === true },
        { id: 'analytics', label: 'Analytics', description: 'See how often your link was opened.', show: features?.analytics === true }
    ].filter(tool => tool.show !== false);
    return React.createElement("div", { className: "ea-dash-overview" },
        React.createElement("div", { className: "ea-dash-breadcrumb" },
            React.createElement(Button, { onClick: () => setActiveTab('projects') }, "All invitations"),
            React.createElement("span", { "aria-hidden": "true" }, "/"),
            React.createElement("span", null, "Overview")),
        React.createElement(Paper, { component: "section", elevation: 0, className: "ea-dash-hero", "aria-label": "Your current invitation" },
            React.createElement("div", { className: "ea-dash-hero-content" },
                React.createElement("div", { className: "ea-dash-hero-meta" },
                    React.createElement(DashStatus, { project: project, onDark: true }),
                    React.createElement("span", null, template?.name || project.template_id)),
                React.createElement("h1", null, title),
                dateLabel && React.createElement("p", { className: "ea-dash-celebration" },
                    React.createElement(DashIcon, { name: "date" }),
                    dateLabel),
                React.createElement("p", null, statusMessage),
                React.createElement("div", { className: "ea-dash-hero-actions" },
                    React.createElement(Button, { variant: "contained", startIcon: React.createElement(DashIcon, { name: live ? 'share' : 'design' }), onClick: live ? () => setActiveTab('share') : edit }, live ? project.has_unpublished_changes ? 'Review & publish changes' : 'Share invitation' : 'Continue editing'),
                    live ? React.createElement(Button, { component: "a", href: dashboardPublicUrl(project.slug, project), target: "_blank", rel: "noopener", endIcon: React.createElement(DashIcon, { name: "external" }) }, "View invitation")
                        : React.createElement(Button, { onClick: () => setActiveTab('design') }, "Preview design"))),
            React.createElement(DashPoster, { template: template, sizes: "(max-width: 550px) 140px, 210px", className: "ea-dash-hero-poster", eager: true })),
        React.createElement("div", { className: 'ea-dash-overview-content' + (replyTools ? ' has-replies' : '') },
            replyTools && React.createElement(Paper, { component: "section", variant: "outlined", className: "ea-dash-overview-box" },
                React.createElement("header", null,
                    React.createElement("h2", null, "Guest responses"),
                    React.createElement(Button, { endIcon: React.createElement(DashIcon, { name: "next" }), onClick: () => setActiveTab('rsvps') }, "View RSVPs")),
                React.createElement("dl", { className: "ea-dash-reply-metrics" },
                    React.createElement("div", null,
                        React.createElement("dt", null, "Responses"),
                        React.createElement("dd", null, responseTotal)),
                    React.createElement("div", null,
                        React.createElement("dt", null, "Attending"),
                        React.createElement("dd", null, rsvpsUnavailable || rsvpsLoading ? '—' : headcount)),
                    React.createElement("div", null,
                        React.createElement("dt", null, "Maybe"),
                        React.createElement("dd", null, rsvpsUnavailable || rsvpsLoading ? '—' : maybe)),
                    React.createElement("div", null,
                        React.createElement("dt", null, "Declined"),
                        React.createElement("dd", null, rsvpsUnavailable || rsvpsLoading ? '—' : declined))),
                recent.length ? React.createElement("ul", { className: "ea-dash-recent-replies" }, recent.map(row => React.createElement("li", { key: row.id },
                    React.createElement("span", null, row.n),
                    React.createElement("span", null, row.status === 'yes' ? 'Accepted' : row.status === 'maybe' ? 'Maybe' : 'Declined')))) : rsvpsLoading ? React.createElement(Status, { compact: true, className: "ea-dash-replies-empty", message: "Loading responses\u2026" }) : React.createElement("p", { className: "ea-dash-replies-empty" }, rsvpsUnavailable ? 'Responses could not load.' : 'Replies will appear here once guests respond.')),
            React.createElement(Paper, { component: "section", variant: "outlined", className: "ea-dash-overview-box" },
                React.createElement("header", null,
                    React.createElement("h2", null, live ? 'Manage your invitation' : 'Prepare to publish')),
                React.createElement("div", { className: "ea-dash-tool-list" }, tools.map(({ id, label, description, action }) => React.createElement(Button, { key: id, onClick: action || (() => setActiveTab(id)) },
                    React.createElement("span", { className: "ea-dash-tool-icon" },
                        React.createElement(DashIcon, { name: id })),
                    React.createElement("span", null,
                        React.createElement("strong", null, label),
                        React.createElement("small", null, description)),
                    React.createElement(DashIcon, { name: "next" })))))));
}
function parseCsvRows(text) {
    const rows = [];
    let row = [];
    let cell = "";
    let quoted = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        const next = text[i + 1];
        if (ch === '"') {
            if (quoted && next === '"') {
                cell += '"';
                i++;
            }
            else
                quoted = !quoted;
        }
        else if (ch === "," && !quoted) {
            row.push(cell);
            cell = "";
        }
        else if ((ch === "\n" || ch === "\r") && !quoted) {
            if (ch === "\r" && next === "\n")
                i++;
            row.push(cell);
            if (row.some((value) => String(value).trim()))
                rows.push(row);
            row = [];
            cell = "";
        }
        else {
            cell += ch;
        }
    }
    row.push(cell);
    if (row.some((value) => String(value).trim()))
        rows.push(row);
    return rows;
}
function normalizeGuestSide(value) {
    const v = String(value || "").trim().toLowerCase();
    if (v.startsWith("groom") || v === "g")
        return "Groom";
    if (v.startsWith("bride") || v === "b")
        return "Bride";
    return "Bride";
}
function normalizeGuestStatus(value) {
    const v = String(value || "").trim().toLowerCase();
    if (["yes", "accepted", "accept", "attending"].includes(v))
        return "yes";
    if (["no", "declined", "decline", "not attending"].includes(v))
        return "no";
    return "pending";
}
function csvEscape(value) {
    let text = String(value ?? "");
    if (/^\s*[=+@-]|^[\t\r\n]/.test(text))
        text = "'" + text;
    return /[",\r\n]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
}
function downloadCsvFile(filename, rows) {
    const csv = rows.map((row) => row.map(csvEscape).join(",")).join("\r\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
}
function guestCsvRows(guests) {
    const header = ["Name", "Email", "Phone", "Side", "Group", "Status", "Events", "Plus Ones", "Diet"];
    const rows = guests.map((g) => [
        g.n || "",
        g.email || "",
        g.phone || "",
        normalizeGuestSide(g.side),
        g.group || "Other",
        g.status || "pending",
        g.events ?? 0,
        g.plus ?? 0,
        g.diet || "-",
    ]);
    return [header, ...rows];
}
function downloadGuestSample() {
    downloadCsvFile("everafter-guest-import-sample.csv", [
        ["Name", "Email", "Phone", "Side", "Group", "Status", "Events", "Plus Ones", "Diet"],
        ["Anjali Mehta", "anjali@example.com", "+91 98201 12345", "Bride", "Family", "pending", "0", "0", "Veg"],
        ["Vikram Shah", "vikram@example.com", "+91 98765 43210", "Groom", "College", "pending", "0", "1", "Jain"],
    ]);
}
function parseGuestCsv(text) {
    const rows = parseCsvRows(text);
    if (!rows.length)
        return [];
    const header = rows[0].map(h => String(h || "").toLowerCase().trim().replace(/^"|"$/g, ""));
    const col = (row, names) => {
        for (const n of names) {
            const i = header.indexOf(n);
            if (i >= 0 && row[i] !== undefined && String(row[i]).trim())
                return String(row[i]).trim();
        }
        return "";
    };
    return rows.slice(1).map((row, idx) => {
        const name = col(row, ["name", "full name", "guest name", "guest"]);
        if (!name)
            return null;
        return {
            id: "csv-" + idx + "-" + Date.now(),
            n: name,
            email: col(row, ["email", "email address"]),
            phone: col(row, ["phone", "mobile", "phone number", "whatsapp"]),
            side: normalizeGuestSide(col(row, ["side", "family side", "bride or groom side"])),
            group: col(row, ["group", "category"]) || "Other",
            status: normalizeGuestStatus(col(row, ["status", "rsvp status", "response"])),
            events: parseInt(col(row, ["events", "event count"]) || "0", 10) || 0,
            plus: parseInt(col(row, ["plus", "plus ones", "plus-ones", "plus one"]) || "0", 10) || 0,
            diet: col(row, ["diet", "dietary", "food"]) || "-",
        };
    }).filter(Boolean);
}
function GuestMetricStrip({ values }) {
    return React.createElement("dl", { className: "guest-metric-strip" }, values.map(([label, value]) => React.createElement("div", { key: label },
        React.createElement("dt", null, label),
        React.createElement("dd", null, Number(value || 0).toLocaleString('en-IN')))));
}
function GuestBadge({ children, tone = 'plain' }) {
    const Chip = window.EverafterCustomerUI?.Chip;
    const className = 'guest-badge guest-badge-' + tone;
    return Chip ? React.createElement(Chip, { size: "small", className: className, label: children }) : React.createElement("span", { className: className }, children);
}
function DashGuests({ guests, revision, persistGuests, saving = false, unavailable = false, eventsEnabled = true }) {
    const { Paper = 'section', Button = 'button' } = window.EverafterCustomerUI || {};
    const { Status, BusyLabel } = window.EverafterLoading;
    const [filter, setFilter] = useDashboardFilter(DASH_GUEST_FILTERS);
    const [query, setQuery] = React.useState('');
    const [editing, setEditing] = React.useState(null);
    const [addOpen, setAddOpen] = React.useState(false);
    const [removing, setRemoving] = React.useState(null);
    const editBase = React.useRef(null);
    const beginEdit = action => { editBase.current = { guests, revision }; action(); };
    const [csvMsg, setCsvMsg] = React.useState("");
    const csvRef = React.useRef(null);
    const [importing, setImporting] = React.useState(false);
    const busy = saving || importing || unavailable;
    const brideCount = guests.filter(g => g.side && normalizeGuestSide(g.side) === "Bride").length;
    const groomCount = guests.filter(g => g.side && normalizeGuestSide(g.side) === "Groom").length;
    const importCsv = (e) => {
        const file = e.target.files[0];
        if (!file)
            return;
        if (busy)
            return;
        if (file.size > 2 * 1024 * 1024) {
            setCsvMsg("Choose a CSV smaller than 2 MB.");
            e.target.value = "";
            return;
        }
        setImporting(true);
        const reader = new FileReader();
        reader.onload = async (ev) => {
            try {
                const parsed = parseGuestCsv(ev.target.result);
                if (!parsed.length) {
                    setCsvMsg("No valid rows found. Ensure the file has a 'Name' column.");
                    return;
                }
                const merged = [...guests];
                let added = 0;
                parsed.forEach(g => {
                    if (!merged.some(x => String(x.n || x.name || '').trim().toLowerCase() === g.n.toLowerCase())) {
                        merged.push(g);
                        added++;
                    }
                });
                const saved = await persistGuests(merged);
                setCsvMsg(saved ? `Imported and saved ${added} guest${added !== 1 ? "s" : ""} (${parsed.length - added} duplicates skipped).` : "Imported on this page. Your account has not been updated yet; use Save guest changes above to retry.");
            }
            catch (_) {
                setCsvMsg("This CSV could not be imported. Check the sample format and try again.");
            }
            finally {
                setImporting(false);
            }
        };
        reader.onerror = () => { setCsvMsg("This file could not be read. Choose it again and retry."); setImporting(false); };
        reader.readAsText(file);
        e.target.value = "";
    };
    const exportGuests = () => {
        downloadCsvFile("everafter-guests-export.csv", guestCsvRows(guests));
        setCsvMsg(`Exported ${guests.length} guest${guests.length !== 1 ? "s" : ""}.`);
        setTimeout(() => setCsvMsg(""), 2500);
    };
    const accept = guests.filter(g => g.status === "yes").length;
    const filtered = guests.filter((g) => {
        if (![g.n, g.name, g.email, g.phone, g.group].some(value => String(value || '').toLowerCase().includes(query.trim().toLowerCase())))
            return false;
        if (filter === "All")
            return true;
        if (filter === "Pending")
            return !g.status || g.status === "pending";
        if (filter === "Accepted")
            return g.status === "yes";
        if (filter === "Declined")
            return g.status === "no";
        if (filter === "Bride's side")
            return g.side && normalizeGuestSide(g.side) === "Bride";
        if (filter === "Groom's side")
            return g.side && normalizeGuestSide(g.side) === "Groom";
        return true;
    });
    const updateStatus = (id, status) => {
        persistGuests(guests.map(g => g.id === id ? { ...g, status } : g));
    };
    const saveGuest = async (g) => {
        if (busy)
            return;
        const base = editBase.current || { guests, revision };
        const next = g.id ? base.guests.map(x => x.id === g.id ? g : x) : [...base.guests, { ...g, id: "g" + Date.now() }];
        await persistGuests(next, base.revision);
        setEditing(null);
        setAddOpen(false);
    };
    const resetFilters = () => { setQuery(''); setFilter('All'); };
    return React.createElement("section", { className: "customer-guest-workspace" },
        React.createElement("header", { className: "guest-page-heading" },
            React.createElement("div", null,
                React.createElement("h1", null, "Your guest list"),
                React.createElement("p", null, "Contacts and invitation plans for this celebration.")),
            React.createElement("div", { className: "guest-toolbar-actions" },
                React.createElement("input", { ref: csvRef, type: "file", accept: ".csv,text/csv,application/vnd.ms-excel", onChange: importCsv, hidden: true }),
                React.createElement(Button, { type: "button", variant: "outlined", disabled: busy, "aria-busy": importing, onClick: () => csvRef.current?.click() },
                    React.createElement(BusyLabel, { busy: importing }, importing ? 'Importing…' : 'Import CSV')),
                React.createElement(Button, { type: "button", variant: "contained", disabled: busy, onClick: () => beginEdit(() => setAddOpen(true)) }, "Add guest"))),
        csvMsg && React.createElement("p", { className: "guest-feedback", role: "status" }, csvMsg),
        saving && !importing && !editing && !addOpen && !removing && React.createElement(Status, { compact: true, className: "guest-feedback", message: "Saving guest changes\u2026" }),
        React.createElement(GuestMetricStrip, { values: [['Listed guests', guests.length], ["Bride’s side", brideCount], ["Groom’s side", groomCount], ['Accepted', accept]] }),
        React.createElement(Paper, { component: "section", elevation: 0, className: "guest-sheet" },
            React.createElement("div", { className: "guest-directory-tools" },
                React.createElement(DashField, { type: "search", label: "Search guests", value: query, onChange: setQuery, placeholder: "Name, email, phone or group" }),
                React.createElement(DashSelect, { label: "Filter guest list", value: filter, onChange: setFilter, options: DASH_GUEST_FILTERS })),
            filtered.length ? React.createElement("table", { className: "guest-directory" },
                React.createElement("caption", { className: "guest-sr-only" }, "Guest contacts, attendance and invitation details"),
                React.createElement("thead", null,
                    React.createElement("tr", null,
                        React.createElement("th", { scope: "col" }, "Guest"),
                        React.createElement("th", { scope: "col" }, "Details"),
                        React.createElement("th", { scope: "col" }, "Status"),
                        React.createElement("th", { scope: "col" },
                            React.createElement("span", { className: "guest-sr-only" }, "Actions")))),
                React.createElement("tbody", null, filtered.map(g => React.createElement("tr", { key: g.id },
                    React.createElement("th", { scope: "row", className: "guest-identity" },
                        React.createElement("strong", null, g.n),
                        g.email && React.createElement("small", null, g.email),
                        g.phone && React.createElement("small", null, g.phone)),
                    React.createElement("td", { className: "guest-details" },
                        React.createElement("span", null, [g.side && (g.side + ' side'), g.group].filter(Boolean).join(' · ') || '—'),
                        React.createElement("small", null, [g.plus > 0 && ('+' + g.plus + (Number(g.plus) === 1 ? ' guest' : ' guests')), g.diet && !['-', '—'].includes(g.diet) && g.diet, eventsEnabled && Number(g.events) > 0 && (g.events + (Number(g.events) === 1 ? ' event' : ' events'))].filter(Boolean).join(' · '))),
                    React.createElement("td", { className: "guest-status-cell" },
                        React.createElement("select", { className: 'guest-status-control status-' + (g.status || 'pending'), "aria-label": 'Response for ' + g.n, value: g.status || 'pending', disabled: busy, onChange: e => updateStatus(g.id, e.target.value) },
                            React.createElement("option", { value: "pending" }, "Pending"),
                            React.createElement("option", { value: "yes" }, "Accepted"),
                            React.createElement("option", { value: "no" }, "Declined"))),
                    React.createElement("td", { className: "guest-row-actions" },
                        React.createElement(Button, { type: "button", size: "small", "aria-label": 'Edit ' + g.n, disabled: busy, onClick: () => beginEdit(() => setEditing(g)) }, "Edit"),
                        React.createElement(Button, { type: "button", size: "small", "aria-label": 'Remove ' + g.n, disabled: busy, onClick: () => beginEdit(() => setRemoving(g)) }, "Remove")))))) : React.createElement("div", { className: "guest-list-empty" },
                React.createElement("h2", null, guests.length ? 'No matching guests' : 'No guests yet'),
                guests.length ? React.createElement(Button, { type: "button", onClick: resetFilters }, "Clear filters") : React.createElement("p", null, "Add your first guest or import your list from a CSV file.")),
            React.createElement("footer", { className: "guest-sheet-footer" },
                React.createElement("span", null, filtered.length === guests.length ? guests.length + (guests.length === 1 ? ' guest' : ' guests') : filtered.length + ' of ' + guests.length + ' guests'),
                React.createElement("div", null,
                    React.createElement(Button, { size: "small", type: "button", onClick: downloadGuestSample }, "Download sample CSV"),
                    React.createElement(Button, { size: "small", type: "button", onClick: exportGuests, disabled: !guests.length }, "Export CSV")))),
        (editing || addOpen) && React.createElement(GuestEditModal, { initial: editing, eventsEnabled: eventsEnabled, busy: saving, onClose: () => { if (!saving) {
                setEditing(null);
                setAddOpen(false);
            } }, onSave: saveGuest }),
        removing && React.createElement(GuestRemovalDialog, { guest: removing, busy: saving, onClose: () => { if (!saving)
                setRemoving(null); }, onConfirm: async () => {
                if (busy)
                    return;
                const base = editBase.current || { guests, revision };
                await persistGuests(base.guests.filter(g => g.id !== removing.id), base.revision);
                setRemoving(null);
            } }));
}
function GuestRemovalDialog({ guest, onClose, onConfirm, busy = false }) {
    const { Dialog, DialogTitle, DialogContent, DialogActions, Button } = window.EverafterCustomerUI || {};
    const { BusyLabel } = window.EverafterLoading;
    const fallback = useDashboardDialog(true, onClose, busy);
    const details = 'Remove ' + guest.n + ' from this guest list?';
    const confirmLabel = React.createElement(BusyLabel, { busy: busy }, busy ? 'Removing…' : 'Remove guest');
    if (Dialog)
        return React.createElement(Dialog, { open: true, onClose: onClose, "aria-labelledby": "guest-remove-title", "aria-describedby": "guest-remove-details", maxWidth: "xs", fullWidth: true },
            React.createElement(DialogTitle, { id: "guest-remove-title" }, "Remove guest"),
            React.createElement(DialogContent, { id: "guest-remove-details" }, details),
            React.createElement(DialogActions, null,
                React.createElement(Button, { autoFocus: true, onClick: onClose, disabled: busy }, "Cancel"),
                React.createElement(Button, { color: "error", variant: "contained", onClick: onConfirm, disabled: busy, "aria-busy": busy }, confirmLabel)));
    return React.createElement("div", { className: "signin-overlay" },
        React.createElement("div", { className: "signin-modal", role: "dialog", "aria-modal": "true", "aria-label": "Remove guest", ref: fallback, tabIndex: -1 },
            React.createElement("p", null, details),
            React.createElement("button", { type: "button", onClick: onClose, disabled: busy }, "Cancel"),
            " ",
            React.createElement("button", { type: "button", onClick: onConfirm, disabled: busy, "aria-busy": busy }, confirmLabel)));
}
function GuestEditModal({ initial, onClose, onSave, eventsEnabled = true, busy = false }) {
    const [g, setG] = React.useState(initial || { n: "", side: "Bride", group: "Family", status: "pending", events: 0, plus: 0, diet: "—", email: "", phone: "" });
    const update = (k, v) => setG({ ...g, [k]: v });
    const { Dialog, DialogTitle, DialogContent, DialogActions, Button } = window.EverafterCustomerUI || {};
    const { BusyLabel } = window.EverafterLoading;
    const dialog = useDashboardDialog(true, onClose, busy);
    const title = initial ? "Edit guest" : "Add guest";
    const saveLabel = React.createElement(BusyLabel, { busy: busy }, busy ? 'Saving…' : initial ? "Save changes" : "Add guest");
    const submit = event => { event.preventDefault(); if (!busy && g.n.trim())
        onSave({ ...g, n: g.n.trim() }); };
    const fields = (React.createElement("fieldset", { disabled: busy, className: "guest-edit-fieldset" },
        React.createElement("div", { className: "guest-edit-fields" },
            React.createElement("div", { className: "guest-edit-name" },
                React.createElement(DashField, { label: "Name", inputProps: { required: true, autoComplete: 'name' }, value: g.n, onChange: (v) => update("n", v) })),
            React.createElement(DashField, { label: "Email", type: "email", value: g.email || "", onChange: (v) => update("email", v) }),
            React.createElement(DashField, { label: "Phone", type: "tel", value: g.phone || "", onChange: (v) => update("phone", v), placeholder: "+91 \u2026" }),
            React.createElement(DashSelect, { label: "Side", value: g.side, onChange: (v) => update("side", v), options: ["Bride", "Groom"] }),
            React.createElement(DashSelect, { label: "Group", value: g.group, onChange: (v) => update("group", v), options: ["Family", "College", "Work", "School", "Other"] }),
            React.createElement(DashSelect, { label: "Status", value: g.status, onChange: (v) => update("status", v), options: [["pending", "Pending"], ["yes", "Accepted"], ["no", "Declined"]] }),
            React.createElement(DashSelect, { label: "Diet", value: g.diet, onChange: (v) => update("diet", v), options: ["—", "Veg", "Vegan", "Jain", "Halal", "Kosher"] }),
            React.createElement(DashField, { label: "Plus-ones", type: "number", value: String(g.plus ?? 0), onChange: (v) => update("plus", Math.max(0, parseInt(v || "0", 10) || 0)) }),
            eventsEnabled && React.createElement(DashField, { label: "Number of events", type: "number", value: String(g.events ?? 0), onChange: v => update('events', Math.max(0, parseInt(v || '0', 10) || 0)) }))));
    if (Dialog)
        return React.createElement(Dialog, { open: true, onClose: onClose, "aria-labelledby": "guest-dialog-title", maxWidth: "sm", fullWidth: true, slotProps: { paper: { className: 'customer-guest-edit-dialog' } } },
            React.createElement("form", { onSubmit: submit },
                React.createElement(DialogTitle, { id: "guest-dialog-title" }, title),
                React.createElement(DialogContent, { sx: { paddingTop: '8px !important' } }, fields),
                React.createElement(DialogActions, null,
                    React.createElement(Button, { type: "button", onClick: onClose, disabled: busy }, "Cancel"),
                    React.createElement(Button, { type: "submit", variant: "contained", disabled: busy || !g.n.trim(), "aria-busy": busy }, saveLabel))));
    return (React.createElement("div", { className: "signin-overlay account-auth-overlay", onClick: (e) => { if (e.target === e.currentTarget)
            onClose(); } },
        React.createElement("div", { ref: dialog, tabIndex: -1, className: "signin-modal account-auth-modal", style: { maxWidth: 520 }, role: "dialog", "aria-modal": "true", "aria-labelledby": "guest-dialog-title" },
            React.createElement("button", { className: "signin-close", onClick: onClose, disabled: busy, "aria-label": "Close guest details" }, "\u00D7"),
            React.createElement("h2", { id: "guest-dialog-title", className: "serif" }, title),
            React.createElement("form", { onSubmit: submit },
                fields,
                React.createElement("div", { style: { display: "flex", gap: 8, marginTop: 18, justifyContent: "flex-end" } },
                    React.createElement("button", { type: "button", className: "btn btn-ghost", onClick: onClose, disabled: busy }, "Cancel"),
                    React.createElement("button", { type: "submit", className: "btn btn-primary", disabled: busy || !g.n.trim(), "aria-busy": busy }, saveLabel))))));
}
function DashControl({ id, label, required = false, children }) {
    return React.createElement("div", { className: "ea-dash-control" },
        React.createElement("label", { id: id + '-label', htmlFor: id },
            label,
            required && React.createElement("span", { "aria-hidden": "true" }, " *")),
        children);
}
function DashField({ label, value, onChange, type = "text", placeholder = "", inputProps = {} }) {
    const generatedId = React.useId();
    const TextField = window.EverafterCustomerUI?.TextField;
    const { id = generatedId, required, ...htmlInput } = inputProps;
    if (TextField)
        return React.createElement(DashControl, { id: id, label: label, required: required },
            React.createElement(TextField, { id: id, fullWidth: true, size: "small", type: type, required: required, value: value ?? '', onChange: event => onChange(event.target.value), placeholder: placeholder, slotProps: { htmlInput: { min: type === 'number' ? 0 : undefined, ...htmlInput } } }));
    return (React.createElement("label", { className: "dash-field" },
        React.createElement("span", null, label),
        React.createElement("input", { id: id, type: type, min: type === "number" ? 0 : undefined, required: required, value: value ?? "", onChange: (e) => onChange(e.target.value), placeholder: placeholder, ...htmlInput })));
}
function DashSelect({ label, value, onChange, options }) {
    const id = React.useId();
    const selectedValue = value ?? "";
    const { TextField, MenuItem } = window.EverafterCustomerUI || {};
    if (TextField && MenuItem) {
        const entries = options.map(option => Array.isArray(option) ? option : [option, option]);
        if (selectedValue && !entries.some(([key]) => key === selectedValue))
            entries.unshift([selectedValue, selectedValue]);
        return React.createElement(DashControl, { id: id, label: label },
            React.createElement(TextField, { id: id, select: true, fullWidth: true, size: "small", value: selectedValue, onChange: event => onChange(event.target.value), slotProps: { select: { labelId: id + '-label' } } }, entries.map(([key, title]) => React.createElement(MenuItem, { key: key, value: key }, title))));
    }
    const hasCurrentOption = options.some(option => String(Array.isArray(option) ? option[0] : option) === String(selectedValue));
    return (React.createElement("label", { className: "dash-field" },
        React.createElement("span", null, label),
        React.createElement("select", { value: selectedValue, onChange: (e) => onChange(e.target.value) },
            !hasCurrentOption && React.createElement("option", { value: selectedValue }, selectedValue || "—"),
            options.map((o) => {
                const [v, l] = Array.isArray(o) ? o : [o, o];
                return React.createElement("option", { key: v, value: v }, l);
            }))));
}
function DashRsvps({ rsvps, guests = [], busy = false, onRefresh, eventsEnabled = true }) {
    const { Paper = 'section', Button = 'button' } = window.EverafterCustomerUI || {};
    const { BusyLabel } = window.EverafterLoading;
    const [filter, setFilter] = useDashboardFilter(DASH_RESPONSE_FILTERS);
    const sides = new Map();
    for (const guest of guests) {
        const key = (guest.n || '').trim().toLowerCase();
        if (!key || !guest.side)
            continue;
        const side = normalizeGuestSide(guest.side);
        sides.set(key, sides.has(key) && sides.get(key) !== side ? null : side);
    }
    const labels = { yes: 'Accepted', no: 'Declined', maybe: 'Maybe' };
    const replies = rsvps.map(row => ({ ...row, side: sides.get((row.n || '').trim().toLowerCase()) }));
    const filtered = replies.filter(row => filter === 'All' || filter === labels[row.status] || (row.side && filter === row.side + "'s side"));
    const eventCounts = new Map();
    if (eventsEnabled)
        for (const row of replies)
            for (const name of new Set(row.events || []))
                eventCounts.set(name, (eventCounts.get(name) || 0) + 1);
    const accepted = replies.filter(row => row.status === 'yes');
    const headcount = accepted.reduce((n, row) => n + (row.headcount ?? (1 + Number(row.plus || 0))), 0);
    return React.createElement("section", { className: "customer-guest-workspace" },
        React.createElement("header", { className: "guest-page-heading" },
            React.createElement("div", null,
                React.createElement("h1", null, "Guest responses"),
                React.createElement("p", null, "Replies submitted through your invitation.")),
            React.createElement(Button, { type: "button", variant: "outlined", disabled: busy, "aria-busy": busy, onClick: onRefresh },
                React.createElement(BusyLabel, { busy: busy }, busy ? 'Refreshing…' : 'Refresh responses'))),
        React.createElement(GuestMetricStrip, { values: [['Replies received', replies.length], ['Attending guests', headcount], ['Maybe', replies.filter(r => r.status === 'maybe').length], ['Declined', replies.filter(r => r.status === 'no').length]] }),
        React.createElement(Paper, { component: "section", elevation: 0, className: "guest-sheet guest-inbox" },
            React.createElement("div", { className: "guest-section-heading" },
                React.createElement("h2", null, "RSVP inbox"),
                React.createElement(DashSelect, { label: "Filter responses", value: filter, onChange: setFilter, options: DASH_RESPONSE_FILTERS })),
            filtered.length ? React.createElement("ul", { className: "guest-replies" }, filtered.map(row => React.createElement("li", { key: row.id },
                React.createElement("div", { className: "guest-reply-heading" },
                    React.createElement("strong", null, row.n),
                    React.createElement(GuestBadge, { tone: row.status }, labels[row.status] || 'Response')),
                Number.isFinite(row.when) && React.createElement("time", { dateTime: new Date(row.when).toISOString(), title: new Date(row.when).toLocaleString('en-IN') }, relativeTime(row.when)),
                React.createElement("div", { className: "guest-reply-meta" }, [row.side && row.side + ' side', row.status === 'yes' && ((row.headcount ?? (1 + Number(row.plus || 0))) + ' attending'), row.diet && !['—', '-'].includes(row.diet) && row.diet].filter(Boolean).join(' · ')),
                eventsEnabled && row.events?.length > 0 && React.createElement("p", { className: "guest-reply-events" }, row.events.join(' · ')),
                row.note && React.createElement("blockquote", null, row.note)))) : React.createElement("div", { className: "guest-list-empty" },
                React.createElement("h3", null, replies.length ? 'No matching responses' : 'No responses yet'),
                replies.length ? React.createElement(Button, { onClick: () => setFilter('All') }, "Clear filter") : React.createElement("p", null, "Guest replies will appear here after they respond to your invitation."))),
        replies.length > 0 && React.createElement("div", { className: "guest-analysis-grid" },
            React.createElement(Paper, { component: "section", elevation: 0, className: "guest-sheet guest-summary-panel" },
                React.createElement("h2", null, "Replies by side"),
                React.createElement("p", null, "Matched by name against your guest list."),
                React.createElement("dl", { className: "guest-breakdown" }, [['Bride', 'Bride’s side'], ['Groom', 'Groom’s side'], [null, 'Unassigned']].map(([side, label]) => {
                    const group = replies.filter(row => (row.side || null) === side);
                    return React.createElement("div", { key: label },
                        React.createElement("dt", null, label),
                        React.createElement("dd", null,
                            group.length,
                            " replies \u00B7 ",
                            group.filter(row => row.status === 'yes').length,
                            " accepted"));
                }))),
            eventCounts.size > 0 && React.createElement(Paper, { component: "section", elevation: 0, className: "guest-sheet guest-summary-panel" },
                React.createElement("h2", null, "Replies by event"),
                React.createElement("p", null, "Number of replies selecting each event."),
                React.createElement("dl", { className: "guest-breakdown" }, [...eventCounts].sort((a, b) => b[1] - a[1]).map(([name, count]) => React.createElement("div", { key: name },
                    React.createElement("dt", null, name),
                    React.createElement("dd", null, count)))))));
}
function DashTrafficSummary({ analytics, loadingReplies, embedded = false }) {
    const { Status } = window.EverafterLoading;
    const { Paper = 'section' } = window.EverafterCustomerUI || {};
    const eventLabels = { view: 'Invitation views', rsvp_open: 'RSVP form opens', share: 'Share interactions', scroll_50: 'Reached halfway', scroll_100: 'Reached the end' };
    const events = (analytics.events || []).map(row => ({
        key: row.event_type, label: eventLabels[row.event_type] || String(row.event_type || 'Activity').replaceAll('_', ' '),
        count: Number(row.count) || 0, unique: Number(row.unique_visitors) || 0,
    })).sort((a, b) => b.count - a.count);
    const highest = Math.max(...events.map(row => row.count), 1);
    return React.createElement("section", { className: "customer-guest-workspace guest-traffic" },
        !embedded && React.createElement("header", { className: "guest-page-heading" },
            React.createElement("div", null,
                React.createElement("h1", null, "Invitation analytics"),
                React.createElement("p", null, "Activity on your published invitation."))),
        React.createElement(Paper, { component: "section", elevation: 0, className: "guest-sheet guest-summary-panel" },
            React.createElement("div", { className: "guest-chart-heading" },
                React.createElement("h2", null, "Invitation traffic"),
                React.createElement("span", null, "Since launch")),
            React.createElement(GuestMetricStrip, { values: [['Page views', analytics.summary?.views], ['Unique visitors', analytics.summary?.unique_views]] }),
            events.length ? React.createElement("ul", { className: "guest-event-bars", "aria-label": "Guest activity counts" }, events.map(row => React.createElement("li", { key: row.key },
                React.createElement("div", null,
                    React.createElement("span", null, row.label),
                    React.createElement("strong", null, row.count.toLocaleString('en-IN'))),
                React.createElement("span", { className: "guest-bar-track", "aria-hidden": "true" },
                    React.createElement("i", { style: { width: (row.count / highest * 100) + '%' } })),
                React.createElement("small", null,
                    row.unique.toLocaleString('en-IN'),
                    " unique ",
                    row.unique === 1 ? 'visitor' : 'visitors')))) : React.createElement("p", { className: "guest-report-note" }, "Guest activity appears here once visitors open the invitation.")),
        loadingReplies && React.createElement(Status, { compact: true, message: "Loading guest responses\u2026" }));
}
function DashAnalytics({ analytics, rsvps }) {
    const { Paper = 'section', Button = 'button' } = window.EverafterCustomerUI || {};
    const [range, setRange] = React.useState('30');
    const days = range === 'all' ? 30 : Number(range);
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const start = new Date(today);
    start.setDate(start.getDate() - days + 1);
    const recent = rsvps.filter(row => range === 'all' || Number.isFinite(row.when) && row.when >= start.getTime());
    const accepted = recent.filter(row => row.status === 'yes');
    const headcount = accepted.reduce((count, row) => count + (row.headcount ?? (1 + Number(row.plus || 0))), 0);
    const responseCounts = [['Accepted', accepted.length, 'yes'], ['Maybe', recent.filter(row => row.status === 'maybe').length, 'maybe'], ['Declined', recent.filter(row => row.status === 'no').length, 'no']];
    const counts = new Map();
    for (const row of recent) {
        if (!Number.isFinite(row.when))
            continue;
        const day = new Date(row.when);
        day.setHours(0, 0, 0, 0);
        counts.set(day.getTime(), (counts.get(day.getTime()) || 0) + 1);
    }
    const trend = Array.from({ length: days }, (_, i) => {
        const date = new Date(start);
        date.setDate(start.getDate() + i);
        return { key: date.getTime(), label: date.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }), count: counts.get(date.getTime()) || 0 };
    });
    const peak = Math.max(1, ...trend.map(day => day.count));
    const points = trend.map((day, i) => (i * 100 / (days - 1)).toFixed(2) + ',' + (36 - day.count / peak * 30).toFixed(2)).join(' ');
    return React.createElement("section", { className: "customer-guest-workspace" },
        React.createElement("header", { className: "guest-page-heading" },
            React.createElement("div", null,
                React.createElement("h1", null, "Invitation analytics"),
                React.createElement("p", null, "Guest visits and RSVP activity for this invitation."))),
        React.createElement(DashTrafficSummary, { analytics: analytics, embedded: true }),
        React.createElement(Paper, { component: "section", elevation: 0, className: "guest-sheet guest-summary-panel" },
            React.createElement("div", { className: "guest-section-heading guest-report-heading" },
                React.createElement("div", null,
                    React.createElement("h2", null, "RSVP activity"),
                    React.createElement("p", null, range === 'all' ? 'All recorded responses' : 'Responses in the last ' + range + ' days')),
                React.createElement("div", { className: "guest-range", role: "group", "aria-label": "RSVP date range" }, [['7', '7 days'], ['30', '30 days'], ['all', 'Since launch']].map(([value, label]) => React.createElement(Button, { size: "small", type: "button", key: value, "aria-pressed": range === value, onClick: () => setRange(value) }, label)))),
            React.createElement(GuestMetricStrip, { values: [['Responses', recent.length], ['Attending guests', headcount]] }),
            React.createElement("ul", { className: "guest-response-mix", "aria-label": "Responses by status" }, responseCounts.map(([label, count, tone]) => React.createElement("li", { key: label },
                React.createElement(GuestBadge, { tone: tone }, label),
                React.createElement("strong", null, count)))),
            React.createElement("section", { className: "guest-trend" },
                React.createElement("div", { className: "guest-chart-heading" },
                    React.createElement("h3", null, "Daily replies"),
                    React.createElement("span", null, range === 'all' ? 'Latest 30 days' : 'Last ' + days + ' days')),
                trend.some(day => day.count) ? React.createElement(React.Fragment, null,
                    React.createElement("svg", { className: "guest-trend-chart", viewBox: "0 0 100 40", preserveAspectRatio: "none", "aria-hidden": "true", focusable: "false" },
                        React.createElement("path", { className: "guest-chart-grid", d: "M0 6 H100 M0 21 H100 M0 36 H100", vectorEffect: "non-scaling-stroke" }),
                        React.createElement("polygon", { points: '0,36 ' + points + ' 100,36', fill: "#eadbed" }),
                        React.createElement("polyline", { points: points, fill: "none", stroke: "#774c86", strokeWidth: "2.3", vectorEffect: "non-scaling-stroke" })),
                    React.createElement("div", { className: "guest-trend-axis" },
                        React.createElement("span", null, trend[0].label),
                        React.createElement("span", null, trend[trend.length - 1].label)),
                    React.createElement("details", { className: "guest-trend-table" },
                        React.createElement("summary", null, "View daily counts"),
                        React.createElement("dl", { className: "guest-breakdown" }, trend.map(day => React.createElement("div", { key: day.key },
                            React.createElement("dt", null, day.label),
                            React.createElement("dd", null, day.count)))))) : React.createElement("p", { className: "guest-report-note" },
                    "No replies in the last ",
                    days,
                    " days."))));
}
function DashKeepsakeOverview({ eff, project, goTo, setActiveTab }) {
    const { Button = 'button', Paper = 'section' } = window.EverafterCustomerUI || {};
    const template = dashTemplateFor(project.template_id);
    const published = project.status === 'published' && !project.moderation_blocked;
    const publicPath = published && project.slug ? dashboardPublicUrl(project.slug, project) : '';
    const savedAt = new Date(project.updated_at || project.created_at || '');
    const hasSavedDate = Number.isFinite(savedAt.getTime());
    const canPreview = Boolean(template?.builderTemplatePath && project.config && typeof project.config === 'object' && !Array.isArray(project.config));
    return React.createElement("section", { className: "dashboard-keepsake-overview", "aria-label": "Keepsake overview" },
        React.createElement("div", { className: "dashboard-keepsake-details" },
            React.createElement(Paper, { elevation: 0, className: "ea-dash-keepsake-hero" },
                React.createElement("div", { className: "ea-dash-hero-meta" },
                    React.createElement(DashStatus, { project: project, onDark: true }),
                    React.createElement("span", null, template?.name || eff.templateName)),
                React.createElement("h1", null, dashProjectTitle(project)),
                React.createElement("p", null, publicPath ? project.has_unpublished_changes ? 'Your edits are saved. Publish them when your keepsake is ready.' : 'The link is ready to send.' : 'Check the preview before publishing your keepsake.'),
                React.createElement("div", { className: "ea-dash-hero-actions" },
                    React.createElement(Button, { variant: "contained", startIcon: React.createElement(DashIcon, { name: "design" }), onClick: () => goTo('builder', { template, projectId: project.id }) }, "Continue editing"),
                    React.createElement(Button, { onClick: () => setActiveTab('share') }, publicPath ? project.has_unpublished_changes ? 'Review & publish changes' : 'Share your keepsake' : 'Publish keepsake'))),
            React.createElement("dl", { className: "dashboard-keepsake-facts" },
                React.createElement("div", null,
                    React.createElement("dt", null, "Last saved"),
                    React.createElement("dd", null, hasSavedDate ? React.createElement("time", { dateTime: savedAt.toISOString() }, savedAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })) : 'Not recorded')),
                publicPath && React.createElement("div", null,
                    React.createElement("dt", null, "Live link"),
                    React.createElement("dd", null,
                        React.createElement("a", { href: publicPath, target: "_blank", rel: "noopener noreferrer" }, dashboardPublicLabel(project.slug, project)))))),
        React.createElement(Paper, { component: "section", variant: "outlined", className: "dashboard-keepsake-preview", "aria-label": "Saved keepsake preview" },
            React.createElement("div", { className: "dashboard-keepsake-preview-heading" },
                React.createElement("h2", null, "Your saved design")),
            canPreview ? React.createElement(DashDesignPhonePreview, { project: project, template: template }) : React.createElement("div", { className: "dashboard-keepsake-preview-unavailable" },
                React.createElement("p", null, "Saved details are not available for this preview."),
                React.createElement("button", { className: "btn btn-ghost", onClick: () => window.location.reload() }, "Reload invitation")),
            React.createElement("div", { className: "dashboard-keepsake-preview-footer" }, publicPath ? React.createElement("a", { className: "btn btn-ghost", href: publicPath, target: "_blank", rel: "noopener noreferrer" }, "Open keepsake") : React.createElement("button", { className: "btn btn-ghost", onClick: () => setActiveTab('design') }, "Review design"))));
}
const DASH_TEMPLATE_CONFIG_KEYS = INVITE_CONFIG_KEYS;
function DashDesignPhonePreview({ project, template }) {
    const { Status } = window.EverafterLoading;
    const [previewSrc, setPreviewSrc] = React.useState("");
    const [previewError, setPreviewError] = React.useState("");
    const [previewLoaded, setPreviewLoaded] = React.useState(false);
    const [previewAttempt, setPreviewAttempt] = React.useState(0);
    const iframeRef = React.useRef(null);
    const hideIframeScrollbars = React.useCallback(() => {
        const frame = iframeRef.current;
        try {
            const doc = frame?.contentDocument;
            if (!doc || doc.URL === 'about:blank')
                return;
            setPreviewLoaded(true);
            if (doc.getElementById("dash-preview-scrollbar-hide"))
                return;
            const style = doc.createElement("style");
            style.id = "dash-preview-scrollbar-hide";
            style.textContent = `
        html, body, * { scrollbar-width: none !important; -ms-overflow-style: none !important; }
        html::-webkit-scrollbar, body::-webkit-scrollbar, *::-webkit-scrollbar {
          display: none !important;
          width: 0 !important;
          height: 0 !important;
        }
      `;
            doc.head.appendChild(style);
        }
        catch (_) { }
    }, []);
    React.useEffect(() => {
        setPreviewSrc("");
        setPreviewError("");
        setPreviewLoaded(false);
        if (!project || !template?.builderTemplatePath)
            return;
        const configKey = (typeof INVITE_CONFIG_KEYS !== "undefined" && INVITE_CONFIG_KEYS[project.template_id])
            || DASH_TEMPLATE_CONFIG_KEYS[project.template_id];
        const draftKey = configKey ? builderDraftKey(configKey, project.id) + ':dashboard-preview' : '';
        if (!configKey || !project.config || typeof project.config !== 'object' || Array.isArray(project.config)) {
            setPreviewError('Your saved details could not be loaded. Reload this invitation to try again.');
            return;
        }
        let snapshot;
        try {
            snapshot = JSON.stringify(project.config);
            window.sessionStorage.setItem(draftKey, snapshot);
            if (window.sessionStorage.getItem(draftKey) !== snapshot)
                throw new Error('Preview snapshot was not saved');
        }
        catch (_) {
            setPreviewError('Your saved preview could not be opened. Allow browser storage or free some space, then reload.');
            return;
        }
        const url = new URL(dashboardAppPath(template.builderTemplatePath), window.location.origin + "/");
        url.searchParams.set("builder", "1");
        url.searchParams.set("dashboard", "1");
        url.searchParams.set("silentPreview", "1");
        url.searchParams.set("skipIntro", "1");
        url.searchParams.set("project", project.id);
        if (configKey)
            url.searchParams.set('draftKey', draftKey);
        url.searchParams.set("v", String(Date.now()));
        setPreviewSrc(url.href);
        return () => {
            try {
                if (draftKey && window.sessionStorage.getItem(draftKey) === snapshot)
                    window.sessionStorage.removeItem(draftKey);
            }
            catch (_) { }
        };
    }, [project?.id, project?.updated_at, template?.builderTemplatePath, previewAttempt]);
    React.useEffect(() => {
        if (!previewSrc || previewLoaded || previewError)
            return;
        const timeout = window.setTimeout(() => setPreviewError('The preview is taking longer than expected. Try loading it again.'), 30000);
        return () => window.clearTimeout(timeout);
    }, [previewSrc, previewLoaded, previewError]);
    if (!project || !template) {
        return (React.createElement("div", { className: "dash-design-empty" },
            React.createElement("div", { className: "dash-design-empty-icon" }, "+"),
            React.createElement("div", { className: "eyebrow" }, "New design"),
            React.createElement("div", { className: "serif" }, "Choose a template and start building.")));
    }
    return (React.createElement("div", { className: "dash-design-preview-wrap" },
        React.createElement("div", { className: "dash-design-phone" },
            React.createElement("span", { className: "dash-design-phone-btn mute" }),
            React.createElement("span", { className: "dash-design-phone-btn up" }),
            React.createElement("span", { className: "dash-design-phone-btn down" }),
            React.createElement("span", { className: "dash-design-phone-btn power" }),
            React.createElement("div", { className: "dash-design-phone-screen" },
                React.createElement("span", { className: "dash-design-island" }),
                previewError ? (React.createElement("div", { className: "dash-design-loading dashboard-preview-error", role: "alert" },
                    React.createElement("p", null, previewError),
                    React.createElement("button", { className: "btn btn-ghost", onClick: () => previewSrc ? setPreviewAttempt((attempt) => attempt + 1) : window.location.reload() }, "Reload preview"))) : previewSrc ? (React.createElement(React.Fragment, null,
                    React.createElement("iframe", { ref: iframeRef, title: `${template.name} mobile preview`, src: previewSrc, allow: "autoplay 'none'", onLoad: hideIframeScrollbars }),
                    !previewLoaded && React.createElement(Status, { className: "dash-preview-loading-surface", message: "Opening your invitation\u2026" }))) : (React.createElement(Status, { className: "dash-preview-loading-surface", message: "Opening your invitation\u2026" }))))));
}
function DashDesign({ goTo, eff, project, setActiveTab }) {
    const Button = window.EverafterCustomerUI?.Button || 'button';
    const Paper = window.EverafterCustomerUI?.Paper || 'div';
    const templates = TemplateCatalog.list('builder');
    const template = project ? dashTemplateFor(project.template_id || eff.templateId) : null;
    const live = project?.status === 'published' && !project.moderation_blocked;
    const guestUrl = live && project?.slug ? dashboardPublicUrl(project.slug, project) : '';
    const savedAt = new Date(project?.updated_at || project?.created_at || '');
    const openEditor = () => goTo('builder', { template, projectId: project.id });
    if (!project)
        return React.createElement("section", { className: "customer-details" },
            React.createElement(DashTitle, { title: "Choose a design", description: "Start an invitation, then personalise it in the editor." }),
            React.createElement(Paper, { className: "detail-panel", elevation: 0 }, templates.length ? React.createElement(React.Fragment, null,
                React.createElement("h2", null, "Available designs"),
                React.createElement("div", { className: "detail-template-choices" }, templates.slice(0, 3).map(item => React.createElement(Button, { key: item.id, variant: "outlined", onClick: () => goTo('builder', { template: item, projectId: null }) }, item.name))),
                React.createElement(Button, { variant: "contained", onClick: () => goTo('gallery') }, "Browse all designs"))
                : React.createElement("p", { role: "status" }, "New designs are temporarily unavailable.")));
    return React.createElement("section", { className: "customer-details" },
        React.createElement(DashTitle, { title: "Invitation design", description: dashProjectTitle(project), actions: React.createElement(Button, { variant: "contained", onClick: openEditor }, "Edit design") }),
        React.createElement("div", { className: "detail-design-layout" },
            React.createElement(Paper, { className: "detail-preview-panel", elevation: 0 },
                React.createElement("div", { className: "detail-preview-heading" },
                    React.createElement("h2", null, "Saved preview"),
                    React.createElement("span", null, template?.name || eff.templateName)),
                React.createElement(DashDesignPhonePreview, { project: project, template: template })),
            React.createElement(Paper, { className: "detail-panel", elevation: 0 },
                React.createElement("h2", null, "Invitation details"),
                React.createElement("dl", { className: "detail-facts" },
                    React.createElement("div", null,
                        React.createElement("dt", null, "Design"),
                        React.createElement("dd", null, template?.name || eff.templateName)),
                    React.createElement("div", null,
                        React.createElement("dt", null, "Status"),
                        React.createElement("dd", null, project.moderation_blocked ? 'Under review' : live ? project.has_unpublished_changes ? 'Unpublished changes' : 'Published' : 'Draft')),
                    Number.isFinite(savedAt.getTime()) && React.createElement("div", null,
                        React.createElement("dt", null, "Last saved"),
                        React.createElement("dd", null,
                            React.createElement("time", { dateTime: savedAt.toISOString() }, savedAt.toLocaleString('en-IN', { day: 'numeric', month: 'short', year: 'numeric', hour: 'numeric', minute: '2-digit' }))))),
                project.moderation_blocked ? React.createElement("p", null, "Publishing is paused during review.") : React.createElement("div", { className: "detail-actions" },
                    guestUrl && React.createElement("a", { href: guestUrl, target: "_blank", rel: "noopener noreferrer" }, "Open guest invitation"),
                    setActiveTab && React.createElement(Button, { variant: "outlined", onClick: () => setActiveTab('share') }, live ? 'Sharing options' : 'Publish & share')))));
}
function DashBilling({ revision = 0 } = {}) {
    const { Status } = window.EverafterLoading;
    const [page, setPage] = React.useState(0);
    const [result, setResult] = React.useState(null);
    const [retry, setRetry] = React.useState(0);
    const pageSize = 20;
    const key = page + '/' + retry + '/' + revision;
    React.useEffect(() => {
        let current = true;
        window.EA.listOrders({ limit: pageSize + 1, offset: page * pageSize }).then(({ orders }) => {
            if (!current)
                return;
            if (!Array.isArray(orders))
                throw Error('Payments could not be loaded.');
            if (page > 0 && !orders.length) {
                setPage(value => Math.max(0, value - 1));
                return;
            }
            setResult({ key, page, orders: orders.slice(0, pageSize), more: orders.length > pageSize });
        }).catch(error => { if (current)
            setResult({ key, page, error: error.message || 'Payments could not be loaded.' }); });
        return () => { current = false; };
    }, [page, key]);
    const Button = window.EverafterCustomerUI?.Button || 'button';
    const Paper = window.EverafterCustomerUI?.Paper || 'div';
    const money = (value, currency = 'INR') => new Intl.NumberFormat('en-IN', { style: 'currency', currency }).format(Number(value || 0) / 100);
    const data = result?.page === page && (result.key === key || result.orders) ? result : null;
    return React.createElement("section", { className: "customer-details" },
        React.createElement(DashTitle, { title: "Payments", description: "Orders and discounts for your invitations." }),
        !data && React.createElement(Status, { className: "account-state", message: "Loading payments\u2026" }),
        data?.error && React.createElement("div", { className: "account-alert", role: "alert" },
            data.error,
            " ",
            React.createElement(Button, { onClick: () => setRetry(value => value + 1) }, "Try again")),
        data?.orders?.length === 0 && React.createElement(Paper, { className: "detail-panel", elevation: 0 },
            React.createElement("h2", null, "No payments yet"),
            React.createElement("p", null, "Your orders will appear here when you check out.")),
        data?.orders?.length > 0 && React.createElement(Paper, { className: "detail-panel detail-payment-list", elevation: 0 },
            React.createElement("h2", null, "Order history"),
            React.createElement("ul", null, data.orders.map(order => {
                const design = TemplateCatalog.get(order.template_id)?.name;
                const status = order.payment_provider === 'promotion' && order.status === 'paid' ? 'Promo applied' : String(order.status || 'pending').replace(/_/g, ' ');
                return React.createElement("li", { key: order.id },
                    React.createElement("div", { className: "detail-payment-row" },
                        React.createElement("div", null,
                            React.createElement("strong", null, order.project_name || design || 'Invitation'),
                            React.createElement("p", null, [order.project_name && design, order.created_at && new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })].filter(Boolean).join(' · '))),
                        React.createElement("div", { className: "detail-payment-total" },
                            React.createElement("strong", null, money(order.amount_paise, order.currency)),
                            React.createElement("span", null, status))),
                    order.promo_code && Number(order.discount_paise) > 0 && React.createElement("p", null,
                        order.promo_code,
                        " \u00B7 ",
                        money(order.discount_paise, order.currency),
                        " saved"),
                    React.createElement("small", null,
                        "Order ",
                        order.id));
            }))),
        (page > 0 || data?.more) && React.createElement("nav", { className: "detail-pagination", "aria-label": "Payment history pages" },
            React.createElement(Button, { disabled: page === 0 || !data, onClick: () => setPage(value => value - 1) }, "Newer payments"),
            React.createElement("span", null,
                "Page ",
                page + 1),
            React.createElement(Button, { disabled: !data?.more, onClick: () => setPage(value => value + 1) }, "Older payments")));
}
function DashSettings({ eff, goTo, project }) {
    const { Status, BusyLabel } = window.EverafterLoading;
    const [name, setName] = React.useState(''), [phone, setPhone] = React.useState('');
    const [loading, setLoading] = React.useState(true), [busy, setBusy] = React.useState(false), [loaded, setLoaded] = React.useState(false);
    const [message, setMessage] = React.useState(''), [error, setError] = React.useState(''), [retry, setRetry] = React.useState(0);
    const Button = window.EverafterCustomerUI?.Button || 'button';
    React.useEffect(() => {
        let current = true;
        setLoading(true);
        setError('');
        window.EA.me().then(({ user }) => { if (current) {
            setName(user.name || '');
            setPhone(user.phone || '');
            setLoaded(true);
        } })
            .catch(failure => { if (current)
            setError(failure.message || 'Account could not be loaded.'); })
            .finally(() => { if (current)
            setLoading(false); });
        return () => { current = false; };
    }, [retry]);
    const save = async (event) => {
        event.preventDefault();
        if (busy)
            return;
        setBusy(true);
        setError('');
        setMessage('');
        try {
            const result = await window.EA.updateProfile({ name: name.trim(), phone: phone.trim() });
            if (!result.user)
                throw Error('Your account changes could not be confirmed.');
            if (typeof saveUser === 'function')
                saveUser(result.user);
            setMessage('Your account details are saved.');
        }
        catch (failure) {
            setError(failure.message || 'Account could not be saved.');
        }
        finally {
            setBusy(false);
        }
    };
    const Paper = window.EverafterCustomerUI?.Paper || 'div';
    return React.createElement("section", { className: "customer-details" },
        React.createElement(DashTitle, { title: "Your account", description: "Manage your profile and contact information." }),
        loading && React.createElement(Status, { className: "account-state", message: "Loading account\u2026" }),
        loaded && React.createElement(Paper, { className: "detail-panel detail-profile", elevation: 0 },
            React.createElement("h2", null, "Profile"),
            eff.email && React.createElement("dl", { className: "detail-facts" },
                React.createElement("div", null,
                    React.createElement("dt", null, "Sign-in email"),
                    React.createElement("dd", null, eff.email))),
            React.createElement("form", { onSubmit: save },
                React.createElement("fieldset", { className: "detail-profile-fields", disabled: busy },
                    React.createElement(DashField, { label: "Name", value: name, onChange: setName, inputProps: { required: true, minLength: 2, maxLength: 120, autoComplete: 'name' } }),
                    React.createElement(DashField, { label: "Phone (optional)", type: "tel", value: phone, onChange: setPhone, inputProps: { maxLength: 25, autoComplete: 'tel' } }),
                    React.createElement(Button, { type: "submit", variant: "contained", disabled: busy || name.trim().length < 2, "aria-busy": busy },
                        React.createElement(BusyLabel, { busy: busy }, busy ? 'Saving…' : 'Save account details'))))),
        error && React.createElement("div", { className: "account-alert", role: "alert" },
            error,
            !loaded && React.createElement(Button, { onClick: () => setRetry(value => value + 1) }, "Try again")),
        message && React.createElement("p", { className: "account-feedback", role: "status" }, message));
}
function relativeTime(ms) {
    const d = Math.max(0, Math.floor((Date.now() - ms) / 1000));
    if (d < 60)
        return d + "s ago";
    if (d < 3600)
        return Math.floor(d / 60) + "m ago";
    if (d < 86400)
        return Math.floor(d / 3600) + "h ago";
    return Math.floor(d / 86400) + "d ago";
}
function DashShare({ eff, projectId, project, setProject, guests, detailUnavailable = false, refreshWorkspace }) {
    const { Status, BusyLabel } = window.EverafterLoading;
    const Button = window.EverafterCustomerUI?.Button || 'button';
    const Paper = window.EverafterCustomerUI?.Paper || 'div';
    const blocked = Boolean(project?.moderation_blocked);
    const isPublished = project?.status === 'published' && !blocked;
    const inviteUrl = isPublished && project?.slug ? dashboardPublicUrl(project.slug, project) : '';
    const qrUrl = inviteUrl ? 'https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=' + encodeURIComponent(inviteUrl) + '&bgcolor=ffffff&color=35263f&margin=12' : '';
    const [copied, setCopied] = React.useState(false);
    const [copying, setCopying] = React.useState(false);
    const [publishing, setPublishing] = React.useState('');
    const [checkoutProgress, setCheckoutProgress] = React.useState('');
    const [message, setMessage] = React.useState('');
    const [error, setError] = React.useState(false);
    const [qrResult, setQrResult] = React.useState(null);
    const qrSettled = qrResult?.url === qrUrl;
    const qrFailed = qrSettled && qrResult.failed;
    const publishLock = React.useRef(false);
    const [exporting, setExporting] = React.useState(false);
    const active = React.useRef(false);
    React.useEffect(() => { active.current = true; return () => { active.current = false; }; }, []);
    const loggedIn = Boolean(window.EA?.isLoggedIn?.());
    React.useEffect(() => { setCopied(false); }, [inviteUrl]);
    async function copy() {
        if (!inviteUrl || copying)
            return;
        setCopying(true);
        try {
            const ok = await copyTextToClipboard(inviteUrl);
            setCopied(ok);
            setError(!ok);
            setMessage(ok ? 'Invitation link copied.' : 'Select the guest link and copy it manually.');
        }
        finally {
            setCopying(false);
        }
    }
    async function updatePublication(next) {
        if (publishLock.current || blocked || detailUnavailable || !projectId)
            return;
        publishLock.current = true;
        setPublishing(next);
        setMessage('');
        setError(false);
        try {
            if (next === 'published' && !isPublished && !project.can_publish) {
                if (typeof window.checkoutProject !== 'function')
                    throw new Error('Payment checkout is unavailable. Please refresh.');
                await window.checkoutProject({ projectId, templateId: project.template_id, onProgress: setCheckoutProgress, returnLabel: 'Back to sharing' });
            }
            const result = next === 'published'
                ? await window.EA.publishProject(projectId, { expected_draft_revision: project.draft_revision })
                : await window.EA.saveProject(projectId, null, null, next);
            if (result.project?.status !== next)
                throw new Error('The status could not be confirmed. Refresh the invitation and try again.');
            setProject(previous => previous ? { ...previous, ...result.project } : previous);
            setMessage(next === 'published' ? isPublished ? 'Changes published. Your guest link is up to date.' : 'Your invitation is now live!' : 'Invitation set to draft.');
            refreshWorkspace?.();
        }
        catch (failure) {
            setError(failure.code !== 'PUBLISH_CANCELLED');
            setMessage(failure.message || 'Your invitation could not be updated. Please try again.');
            if (failure.code === 'PROJECT_CHANGED')
                refreshWorkspace?.();
        }
        finally {
            publishLock.current = false;
            setPublishing('');
            setCheckoutProgress('');
        }
    }
    async function exportPastReplies() {
        if (exporting)
            return;
        setExporting(true);
        setError(false);
        setMessage('');
        try {
            const rows = await dashboardRows(offset => window.EA.listRSVPs(projectId, offset), 'rsvps', () => active.current);
            if (active.current)
                downloadCsvFile('previous-replies-' + (project.slug || projectId) + '.csv', [
                    ['Guest', 'Reply', 'Attending', 'Events', 'Diet', 'Message', 'Received'],
                    ...rows.map(row => [row.guest_name, row.response, row.response === 'yes' ? row.headcount ?? 1 : 0, (row.events || []).join(', '), row.dietary, row.message, row.created_at])
                ]);
        }
        catch (failure) {
            if (active.current) {
                setError(true);
                setMessage(failure.message || 'Previous replies could not be downloaded.');
            }
        }
        finally {
            if (active.current)
                setExporting(false);
        }
    }
    function whatsapp(guest) {
        const phone = (guest?.phone || '').replace(/\D/g, '');
        const names = [eff.coupleA, eff.coupleB].filter(Boolean).join(' & ');
        const occasion = eff.isEngagement ? 'engagement' : 'wedding';
        let greeting = eff.isApology ? 'A keepsake for you.' : "You're invited! View our " + occasion + ' invitation.';
        if (guest)
            greeting = eff.isApology ? 'Hi ' + guest.n + ', a keepsake for you.' : 'Hi ' + guest.n + "! You're invited" + (names ? ' to ' + names + "'s " + occasion + '.' : ' to our celebration.');
        window.open('https://wa.me/' + phone + '?text=' + encodeURIComponent(greeting + '\n' + inviteUrl), '_blank', 'noopener');
    }
    return React.createElement("section", { className: "customer-details detail-share" },
        React.createElement(DashTitle, { title: eff.isApology ? 'Share your keepsake' : 'Share your invitation', description: project?.name }),
        React.createElement(Paper, { className: "detail-panel detail-publish", elevation: 0 },
            React.createElement("div", null,
                React.createElement("h2", null, blocked ? 'Under review' : isPublished ? 'Your invitation is live' : 'Private draft'),
                React.createElement("p", null, blocked ? 'Publishing is paused during review.' : isPublished && project.has_unpublished_changes ? 'Your saved edits are private until you publish them to this link.' : isPublished ? 'Guests can open the published version.' : loggedIn ? 'Publish to create a link you can send to guests.' : 'Sign in to publish your invitation.')),
            !blocked && React.createElement("div", { className: "detail-actions" },
                (!isPublished || project.has_unpublished_changes) && React.createElement(Button, { variant: "contained", onClick: () => updatePublication('published'), disabled: !loggedIn || Boolean(publishing) || detailUnavailable || !projectId, "aria-busy": publishing === 'published' },
                    React.createElement(BusyLabel, { busy: publishing === 'published' }, publishing === 'published' ? (checkoutProgress || 'Publishing…') : isPublished ? 'Publish changes' : 'Publish invitation')),
                isPublished && React.createElement(Button, { variant: "outlined", onClick: () => updatePublication('draft'), disabled: !loggedIn || Boolean(publishing) || detailUnavailable || !projectId, "aria-busy": publishing === 'draft' },
                    React.createElement(BusyLabel, { busy: publishing === 'draft' }, publishing === 'draft' ? 'Unpublishing…' : 'Unpublish')))),
        message && React.createElement("p", { className: error ? 'account-alert' : 'account-feedback', role: error ? 'alert' : 'status' }, message),
        inviteUrl && React.createElement("div", { className: "detail-share-layout" },
            React.createElement(Paper, { className: "detail-panel detail-guest-link", elevation: 0 },
                React.createElement("h2", null, "Guest link"),
                React.createElement("div", { className: "detail-link-field" },
                    React.createElement("input", { "aria-label": "Invitation link", readOnly: true, value: inviteUrl, onFocus: event => event.currentTarget.select() }),
                    React.createElement(Button, { variant: "contained", disabled: copying, "aria-busy": copying, onClick: copy }, copying ? React.createElement(BusyLabel, { busy: true }, "Copying\u2026") : copied ? 'Copied!' : 'Copy')),
                React.createElement("div", { className: "detail-actions" },
                    React.createElement(Button, { variant: "outlined", className: "dashboard-whatsapp", onClick: () => whatsapp() }, "Share on WhatsApp \u2197"),
                    React.createElement("a", { href: inviteUrl, target: "_blank", rel: "noopener noreferrer" }, "Open invitation"))),
            React.createElement(Paper, { className: "detail-panel detail-qr", elevation: 0 },
                React.createElement("h2", null, "QR code"),
                qrFailed ? React.createElement("p", { role: "status" }, "The QR image could not load. You can still share the guest link.") :
                    React.createElement("div", { className: "detail-qr-preview" },
                        !qrSettled && React.createElement(Status, { compact: true, message: "Preparing QR code\u2026" }),
                        React.createElement("img", { key: qrUrl, className: !qrSettled ? 'is-loading' : undefined, src: qrUrl, alt: "QR code for the guest invitation", width: "152", height: "152", onLoad: () => setQrResult({ url: qrUrl, failed: false }), onError: () => setQrResult({ url: qrUrl, failed: true }) })),
                React.createElement("a", { href: qrUrl.replace('size=180x180', 'size=600x600'), target: "_blank", rel: "noopener noreferrer" }, "Open QR to save \u2197"))),
        isPublished && !inviteUrl && React.createElement("p", { role: "status" }, "The guest link is unavailable. Refresh your invitation to check again."),
        project?.has_past_responses && eff.features?.guestList && !eff.features.rsvps && React.createElement(Paper, { className: "detail-panel", elevation: 0 },
            React.createElement("h2", null, "Past responses"),
            React.createElement("p", null, "Download the replies guests submitted before collection closed."),
            React.createElement(Button, { variant: "outlined", onClick: exportPastReplies, disabled: exporting, "aria-busy": exporting },
                React.createElement(BusyLabel, { busy: exporting }, exporting ? 'Downloading…' : 'Download previous replies'))),
        inviteUrl && guests?.length > 0 && React.createElement(Paper, { className: "detail-panel detail-send-guests", elevation: 0 },
            React.createElement("h2", null, "Send to a guest"),
            React.createElement("p", null, "Choose a guest to open a personalised WhatsApp message."),
            React.createElement("ul", null, guests.map(guest => React.createElement("li", { key: guest.id },
                React.createElement("div", null,
                    React.createElement("strong", null, guest.n),
                    guest.phone && React.createElement("small", null, guest.phone)),
                React.createElement(Button, { variant: "text", className: "dashboard-whatsapp", onClick: () => whatsapp(guest) }, "Open WhatsApp \u2197"))))));
}
Object.assign(window, { Dashboard });
