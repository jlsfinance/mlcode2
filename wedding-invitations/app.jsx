const TWEAK_DEFAULTS = {
    "preset": "ornate",
    "palette": "blush",
    "coupleA": "Jenny",
    "coupleB": "Priyansh",
    "weddingDate": "2026-12-14",
    "venue": "Udai Bagh, Udaipur",
    "showTweaks": true
};
const PRESETS = {
    ornate: {
        label: "Romantic & Ornate",
        serif: "'Cormorant Garamond', 'Cormorant', Georgia, serif",
        sans: "'Inter Tight', system-ui, sans-serif",
        script: "'Pinyon Script', cursive",
        heroWeight: 300,
        letterSpacing: "0.02em",
        radius: "2px",
        motif: "florals",
    },
    editorial: {
        label: "Modern & Editorial",
        serif: "'Fraunces', 'Times New Roman', serif",
        sans: "'Inter Tight', system-ui, sans-serif",
        script: "'Caveat', cursive",
        heroWeight: 500,
        letterSpacing: "-0.02em",
        radius: "0px",
        motif: "geometric",
    },
    playful: {
        label: "Playful & Colorful",
        serif: "'Frank Ruhl Libre', Georgia, serif",
        sans: "'DM Sans', system-ui, sans-serif",
        script: "'Caveat', cursive",
        heroWeight: 600,
        letterSpacing: "-0.01em",
        radius: "14px",
        motif: "doodles",
    },
    festive: {
        label: "Festive & Traditional",
        serif: "'Cormorant Garamond', Georgia, serif",
        sans: "'Inter Tight', system-ui, sans-serif",
        script: "'Pinyon Script', cursive",
        heroWeight: 400,
        letterSpacing: "0.04em",
        radius: "4px",
        motif: "paisley",
    },
};
const PALETTES = {
    blush: {
        label: "Warm Wedding Heritage",
        bg: "#FFF8F0",
        surface: "#FBEDDF",
        ink: "#3A2418",
        inkSoft: "#5A4336",
        accent: "#C0392B",
        accentSoft: "#F3D7C8",
        gold: "#D8821C",
    },
    emerald: {
        label: "Emerald & Gold",
        bg: "#F4F1EA",
        surface: "#E8E2D2",
        ink: "#1F2A22",
        inkSoft: "#5C6B5F",
        accent: "#2F5D4A",
        accentSoft: "#C9D6CC",
        gold: "#B08A4A",
    },
    terracotta: {
        label: "Terracotta & Sand",
        bg: "#F7EFE6",
        surface: "#EDDDC9",
        ink: "#2D2018",
        inkSoft: "#75594A",
        accent: "#B85C3D",
        accentSoft: "#E6BFA5",
        gold: "#9C7A4F",
    },
    midnight: {
        label: "Midnight & Ivory",
        bg: "#F4EFE6",
        surface: "#E5DECF",
        ink: "#1A1F38",
        inkSoft: "#4A5275",
        accent: "#2E3656",
        accentSoft: "#C5C8D6",
        gold: "#B08A4A",
    },
    burgundy: {
        label: "Burgundy & Blush",
        bg: "#F9F0EC",
        surface: "#F0DCD3",
        ink: "#2C1820",
        inkSoft: "#7A4A55",
        accent: "#7C2238",
        accentSoft: "#E5C4C9",
        gold: "#A88B5C",
    },
};
function parseRoute(pathname, search = window.location.search) {
    const basePath = window.EA_APP?.mountPath || window.EA_APP?.basePath || '/wedding-invitations';
    if (basePath && (pathname === basePath || pathname.startsWith(basePath + '/')))
        pathname = pathname.slice(basePath.length) || '/';
    const qs = new URLSearchParams(search || "");
    const projectId = qs.get("project") || null;
    const segs = pathname.replace(/^\/|\/$/g, "").split("/").filter(Boolean);
    if (segs[0] === "p" && segs[1])
        return { view: "public", slug: segs[1], templateId: null, projectId: null };
    if (segs[0] === "templates")
        return { view: "gallery", templateId: segs[1] || null, slug: null, projectId: null };
    if (segs.length === 1 && segs[0] === "video-samples")
        return { view: "video-samples", templateId: null, slug: null, projectId: null };
    if (segs.length === 1 && segs[0] === "reviews")
        return { view: "reviews", templateId: null, slug: null, projectId: null };
    if (segs.length === 1 && segs[0] === "how-it-works")
        return { view: "how-it-works", templateId: null, slug: null, projectId: null };
    if (segs[0] === "dashboard") {
        const section = dashboardSectionFor(qs.get("section"), projectId);
        return { view: "dashboard", templateId: null, slug: null, projectId: section === 'projects' ? null : projectId, section };
    }
    if (segs[0] === "builder")
        return { view: "builder", templateId: segs[1] || null, slug: null, projectId };
    if (segs[0] === "admin")
        return { view: projectId ? "admin-builder" : "admin", templateId: null, slug: null, projectId };
    return { view: "home", templateId: null, slug: null, projectId: null };
}
function dashboardSectionFor(section, projectId) {
    if (['projects', 'billing', 'settings'].includes(section))
        return section;
    if (projectId && ['overview', 'design', 'share', 'guests', 'rsvps', 'analytics'].includes(section))
        return section;
    return projectId ? 'overview' : 'projects';
}
function routeFor(view, templateId, projectId, section) {
    const path = window.EA_APP?.path || (value => value);
    const projectQuery = projectId ? `?project=${encodeURIComponent(projectId)}` : "";
    if (view === "gallery")
        return path(templateId ? `/templates/${templateId}` : "/templates");
    if (view === "video-samples")
        return path("/video-samples");
    if (view === "reviews")
        return path("/reviews");
    if (view === "how-it-works")
        return path("/how-it-works");
    if (view === "dashboard") {
        const current = dashboardSectionFor(section, projectId);
        const query = new URLSearchParams();
        if (projectId && current !== 'projects')
            query.set('project', projectId);
        if (current !== 'projects' && current !== 'overview')
            query.set('section', current);
        const search = query.toString();
        return path('/dashboard' + (search ? '?' + search : ''));
    }
    if (view === "builder")
        return path((templateId ? `/builder/${templateId}` : "/builder") + projectQuery);
    if (view === "admin-builder")
        return path('/admin' + projectQuery);
    if (view === "admin")
        return path('/admin');
    return path('/');
}
let customerMaterialRequest;
function loadCustomerMaterial(src) {
    if (window.EverafterCustomerUI)
        return Promise.resolve(window.EverafterCustomerUI);
    if (!customerMaterialRequest)
        customerMaterialRequest = new Promise((resolve, reject) => {
            const script = document.createElement('script');
            const cleanup = () => { clearTimeout(timeout); script.onload = null; script.onerror = null; };
            const failed = () => {
                cleanup();
                script.remove();
                customerMaterialRequest = null;
                reject(new Error('The page controls could not load. Check your connection and try again.'));
            };
            const timeout = setTimeout(failed, 20000);
            script.onload = () => {
                if (!window.EverafterCustomerUI)
                    return failed();
                cleanup();
                resolve(window.EverafterCustomerUI);
            };
            script.onerror = failed;
            script.src = src;
            document.head.appendChild(script);
        });
    return customerMaterialRequest;
}
function CustomerSurface({ src, dashboard, children }) {
    const [material, setMaterial] = React.useState(() => window.EverafterCustomerUI);
    const [error, setError] = React.useState('');
    const [retry, setRetry] = React.useState(0);
    React.useEffect(() => {
        let listening = true;
        loadCustomerMaterial(src).then(result => { if (listening)
            setMaterial(result); }, failure => { if (listening)
            setError(failure.message); });
        return () => { listening = false; };
    }, [src, retry]);
    if (material)
        return React.createElement(material.ThemeProvider, { theme: dashboard ? material.dashboardTheme : material.theme }, children);
    return React.createElement("main", { className: "designs-loading" }, error ? React.createElement("div", { className: "designs-loading-error" },
        React.createElement("p", { role: "alert" }, error),
        React.createElement("button", { type: "button", className: "btn btn-primary", onClick: () => { setError(''); setRetry(n => n + 1); } }, "फिर कोशिश कीजिए")) : React.createElement(window.EverafterLoading.Status, { message: "निमंत्रण खुल रहा है\u2026" }));
}
function App() {
    const [t, setTweak] = useTweaks(TWEAK_DEFAULTS);
    const params = new URLSearchParams(window.location.search);
    const appBaseUrl = (() => {
        try {
            const u = new URL(document.querySelector("base")?.href || window.location.href);
            u.hash = "";
            u.search = "";
            u.pathname = u.pathname.replace(/[^/]*$/, "");
            return u.href;
        }
        catch (_) {
            const base = window.location.href.split("#")[0].split("?")[0];
            return base.endsWith("/") ? base : base + "/";
        }
    })();
    const normalizeTemplateId = TemplateCatalog.normalizeId;
    const { view: pathView, templateId: pathTemplateId, slug: pathSlug, projectId: pathProjectId } = parseRoute(window.location.pathname);
    const legacyView = params.get("view") === "builder" ? "builder"
        : params.get("view") === "dashboard" ? "dashboard"
            : params.get("view") === "templates" ? "gallery"
                : null;
    const initView = pathView !== "home" ? pathView : (legacyView || "home");
    const initTemplateId = normalizeTemplateId(pathTemplateId || params.get("template"));
    const initTemplate = TemplateCatalog.get(initTemplateId);
    const initProjectId = pathView === 'home' ? params.get("project") || null : pathProjectId;
    const [view, setView] = React.useState(initView);
    const [selectedTemplate, setSelectedTemplate] = React.useState(initTemplate);
    const [selectedProjectId, setSelectedProjectId] = React.useState(initProjectId);
    const [dashboardSection, setDashboardSection] = React.useState(() => dashboardSectionFor(params.get('section'), initProjectId));
    const [adminReason, setAdminReason] = React.useState('');
    const [publicSlug, setPublicSlug] = React.useState(pathSlug);
    const [openingDemo, setOpeningDemo] = React.useState('');
    const demoPending = React.useRef(false);
    React.useEffect(() => {
        const reset = () => { demoPending.current = false; setOpeningDemo(''); };
        window.addEventListener('pageshow', reset);
        const timeout = openingDemo ? window.setTimeout(reset, 15000) : null;
        return () => {
            window.removeEventListener('pageshow', reset);
            if (timeout !== null)
                window.clearTimeout(timeout);
        };
    }, [openingDemo]);
    React.useEffect(() => {
        if (view !== 'dashboard' || parseRoute(window.location.pathname).view !== 'dashboard')
            return;
        const query = new URLSearchParams(window.location.search);
        if (!query.has('section'))
            return;
        const raw = query.toString();
        if (dashboardSection === 'projects')
            query.delete('project');
        if (dashboardSection === 'projects' || dashboardSection === 'overview')
            query.delete('section');
        const search = query.toString();
        if (raw !== search) {
            const path = window.location.pathname + (search ? '?' + search : '') + (window.location.hash || '');
            window.history.replaceState(window.history.state, '', path);
        }
    }, [view, dashboardSection, selectedProjectId]);
    const availability = window.EA_TEMPLATE_AVAILABILITY;
    const [templateAccess, setTemplateAccess] = React.useState(() => availability?.getSnapshot() || { loaded: true, error: '', revision: 0 });
    React.useEffect(() => {
        const titles = { home: 'Digital Wedding Invitations', reviews: 'Customer reviews', 'how-it-works': 'How it works', gallery: 'Invitation designs', 'video-samples': 'Video Samples', dashboard: 'My invitations' };
        if (!titles[view])
            return;
        const previous = document.title;
        const design = view === 'gallery' && templateAccess.loaded && TemplateCatalog.list('demo').find(item => item.id === TemplateCatalog.normalizeId(pathTemplateId));
        document.title = design ? design.name : titles[view];
        return () => { document.title = previous; };
    }, [view, pathTemplateId, templateAccess.loaded, templateAccess.revision]);
    const [retryingTemplates, setRetryingTemplates] = React.useState(false);
    const templateRetryPending = React.useRef(false);
    const retryDesigns = async () => {
        if (templateRetryPending.current)
            return;
        templateRetryPending.current = true;
        setRetryingTemplates(true);
        try {
            await availability?.refresh();
        }
        finally {
            templateRetryPending.current = false;
            setRetryingTemplates(false);
        }
    };
    React.useEffect(() => availability?.subscribe(setTemplateAccess), [availability]);
    React.useEffect(() => {
        if (!availability || view === 'public' || view === 'how-it-works' || view === 'video-samples')
            return;
        const refresh = () => { availability.refresh(); };
        refresh();
        window.addEventListener('focus', refresh);
        window.addEventListener('everafter:templates-changed', refresh);
        return () => { window.removeEventListener('focus', refresh); window.removeEventListener('everafter:templates-changed', refresh); };
    }, [availability, view, selectedProjectId]);
    React.useEffect(() => {
        const onPop = event => {
            if (window.EA_DIALOG_HISTORY?.isDialogPop(event))
                return;
            const { view: v, templateId, slug, projectId, section } = parseRoute(window.location.pathname);
            const tpl = TemplateCatalog.get(templateId);
            setSelectedTemplate(tpl);
            window.EA_ACTIVE_PROJECT_ID = projectId || null;
            setSelectedProjectId(projectId || null);
            setAdminReason('');
            setDashboardSection(section || dashboardSectionFor(null, projectId));
            setPublicSlug(slug || null);
            setView(v);
        };
        window.addEventListener("popstate", onPop);
        return () => window.removeEventListener("popstate", onPop);
    }, []);
    const [sessionUser, setUser] = React.useState(null);
    const profileUser = sessionUser?.id && !sessionUser.name?.trim() ? sessionUser : null;
    const user = profileUser ? null : sessionUser;
    const [sessionStatus, setSessionStatus] = React.useState('loading');
    const [sessionError, setSessionError] = React.useState('');
    const [sessionRetry, setSessionRetry] = React.useState(0);
    const [accountVersion, setAccountVersion] = React.useState(0);
    const sessionIdentity = React.useRef(null);
    const [signInOpen, setSignInOpen] = React.useState(false);
    const [signInRedirect, setSignInRedirect] = React.useState(null);
    const signInLayer = React.useRef(null);
    const signInCancel = React.useRef(null);
    const [signingOut, setSigningOut] = React.useState(false);
    const signOutPending = React.useRef(false);
    const guestView = view === 'public';
    React.useEffect(() => {
        if (guestView)
            return;
        let active = true;
        let sessionEvents = 0;
        const apply = next => {
            if (!active)
                return;
            const identity = next?.id || null;
            if (sessionIdentity.current && sessionIdentity.current !== identity) {
                setAccountVersion(value => value + 1);
                window.EA_ACTIVE_PROJECT_ID = null;
            }
            sessionIdentity.current = identity;
            if (next?.id && !next.name?.trim())
                setSignInOpen(true);
            setUser(next || null);
            setSessionStatus('ready');
            setSessionError('');
        };
        setSessionStatus('loading');
        setSessionError('');
        Promise.resolve().then(() => window.EA.refreshSession()).then(data => {
            if (sessionEvents === 0)
                apply(data?.user);
        }).catch(error => {
            if (active && sessionEvents === 0) {
                setSessionStatus('error');
                setSessionError(error.message || 'Your account could not be checked. Please try again.');
            }
        });
        const update = event => { sessionEvents++; apply(event.detail?.user); };
        window.addEventListener('everafter:session', update);
        return () => { active = false; window.removeEventListener('everafter:session', update); };
    }, [sessionRetry, guestView]);
    const closeSignIn = React.useCallback(() => {
        const layer = signInLayer.current;
        signInLayer.current = null;
        const cancel = signInCancel.current;
        signInCancel.current = null;
        cancel?.();
        setSignInOpen(false);
        setSignInRedirect(null);
        return layer?.close();
    }, []);
    const openSignIn = React.useCallback((redirect, onCancel) => {
        if (signInLayer.current)
            return;
        signInCancel.current = typeof onCancel === 'function' ? onCancel : null;
        signInLayer.current = window.EA_DIALOG_HISTORY?.open('sign-in', closeSignIn);
        setSignInRedirect(typeof redirect === "string" && ["home", "gallery", "video-samples", "dashboard", "builder", "admin", "admin-builder"].includes(redirect) ? redirect : null);
        setSignInOpen(true);
    }, [closeSignIn]);
    React.useEffect(() => {
        window.everafterOpenSignIn = openSignIn;
        const onClick = (event) => {
            const trigger = event.target?.closest?.("[data-auth-action='signin']");
            if (!trigger || trigger.closest?.('.nav'))
                return;
            openSignIn(trigger.getAttribute("data-auth-redirect") || null);
        };
        document.addEventListener("click", onClick);
        return () => {
            signInLayer.current?.dispose();
            document.removeEventListener("click", onClick);
            if (window.everafterOpenSignIn === openSignIn)
                delete window.everafterOpenSignIn;
        };
    }, [openSignIn]);
    const handleSignedIn = React.useCallback((u) => {
        setUser(u);
        signInCancel.current = null;
        const closed = closeSignIn();
        if (!signInRedirect || signInRedirect === view)
            return;
        const navigate = () => {
            if (signInRedirect === 'dashboard')
                setDashboardSection(dashboardSectionFor(null, selectedProjectId));
            setView(signInRedirect);
            window.history.pushState({ view: signInRedirect, templateId: selectedTemplate?.id || null, projectId: selectedProjectId || null }, "", routeFor(signInRedirect, selectedTemplate?.id || null, selectedProjectId || null));
        };
        if (closed)
            closed.then(navigate);
        else
            navigate();
    }, [closeSignIn, signInRedirect, view, selectedTemplate, selectedProjectId]);
    const handleSignOut = React.useCallback(async () => {
        if (signOutPending.current)
            return;
        signOutPending.current = true;
        setSigningOut(true);
        setSessionError('');
        try {
            if (typeof signOut === "function")
                await signOut();
            if (window.EA?.currentUser?.()) {
                setSessionError('Your account changed while signing out. Please try again.');
                return;
            }
            setUser(null);
            setView("home");
            setSelectedProjectId(null);
            window.EA_ACTIVE_PROJECT_ID = null;
            window.history.pushState({ view: "home", templateId: null, projectId: null }, "", routeFor('home'));
        }
        catch (error) {
            setSessionError(error.message || 'Sign out did not complete. Please try again.');
        }
        finally {
            signOutPending.current = false;
            setSigningOut(false);
        }
    }, []);
    const preset = PRESETS[t.preset] || PRESETS.ornate;
    const palette = PALETTES[t.palette] || PALETTES.blush;
    const cssVars = {
        "--font-serif": preset.serif,
        "--font-sans": preset.sans,
        "--font-script": preset.script,
        "--hero-weight": preset.heroWeight,
        "--ls-display": preset.letterSpacing,
        "--radius": preset.radius,
        "--bg": palette.bg,
        "--surface": palette.surface,
        "--ink": palette.ink,
        "--ink-soft": palette.inkSoft,
        "--accent": palette.accent,
        "--accent-soft": palette.accentSoft,
        "--gold": palette.gold,
    };
    if (view === "public" && publicSlug && typeof PublicInvite !== "undefined") {
        return React.createElement(PublicInvite, { slug: publicSlug });
    }
    const goTo = (v, opts = {}) => {
        const hasProject = Object.prototype.hasOwnProperty.call(opts, "projectId");
        const tpl = TemplateCatalog.get(opts.template?.id);
        const routeProjectId = parseRoute(window.location.pathname).projectId;
        const adminEditing = view === "admin-builder" || (view === "builder" && user?.isAdmin === true);
        const currentProjectId = view === 'builder' && !adminEditing ? routeProjectId || window.EA_ACTIVE_PROJECT_ID || null : null;
        if (adminEditing)
            window.EA_ACTIVE_PROJECT_ID = null;
        const nextProjectId = hasProject ? (opts.projectId || null) : (v === "dashboard" ? currentProjectId : null);
        const editorReturn = v === 'dashboard' && currentProjectId && window.history.state?.projectId === currentProjectId ? window.history.state.dashboardSection : null;
        const nextSection = dashboardSectionFor(opts.section || editorReturn, nextProjectId);
        if (v === 'dashboard')
            setDashboardSection(nextSection);
        if (v === 'builder')
            window.EA_ACTIVE_PROJECT_ID = nextProjectId;
        if (v === "builder" || v === "gallery" || tpl)
            setSelectedTemplate(tpl);
        setSelectedProjectId(nextProjectId);
        setAdminReason(typeof opts.adminReason === 'string' ? opts.adminReason : '');
        setView(v);
        const sameCollection = view === v && (v === 'gallery' || v === 'video-samples');
        const path = routeFor(v, tpl?.id || null, nextProjectId, nextSection) +
            ((v === 'gallery' && opts.gallerySearch) || (sameCollection ? window.location.search : ''));
        const state = { view: v, templateId: tpl?.id || null, projectId: nextProjectId };
        if (view === 'gallery' && v === 'gallery' && tpl && !pathTemplateId)
            state.galleryParent = tpl.id;
        if (v === 'builder' && view === 'dashboard' && nextProjectId && nextProjectId === selectedProjectId)
            state.dashboardSection = dashboardSection;
        if (opts.replace)
            window.history.replaceState(state, "", path);
        else if (path !== window.location.pathname + window.location.search)
            window.history.pushState(state, "", path);
        if (!opts.preserveScroll)
            window.scrollTo({ top: 0, behavior: "instant" });
    };
    const openInviteTab = (tpl) => {
        if (demoPending.current)
            return;
        const demo = TemplateCatalog.list("demo").find((item) => item.id === tpl?.id);
        if (!demo?.demoPath)
            return;
        const url = new URL(window.EA_APP?.path ? window.EA_APP.path(demo.demoPath) : demo.demoPath, appBaseUrl);
        url.searchParams.set("demo", "1");
        demoPending.current = true;
        setOpeningDemo(demo.name);
        let frame;
        const cancelNavigation = () => {
            window.cancelAnimationFrame(frame);
            window.clearTimeout(fallback);
            window.removeEventListener('pagehide', cancelNavigation);
        };
        const navigate = () => {
            cancelNavigation();
            window.location.assign(url.href);
        };
        const fallback = window.setTimeout(navigate, 120);
        window.addEventListener('pagehide', cancelNavigation, { once: true });
        frame = window.requestAnimationFrame(() => { frame = window.requestAnimationFrame(navigate); });
    };
    const AuthModal = window.SignInModal || (typeof SignInModal !== "undefined" ? SignInModal : null);
    const needsTemplateAccess = view === 'home' || view === 'gallery' || (view === 'builder' && !selectedProjectId && user?.isAdmin !== true);
    const waitingForTemplates = needsTemplateAccess && !templateAccess.loaded;
    const waitingForAccount = ['dashboard', 'builder', 'admin', 'admin-builder'].includes(view) && sessionStatus !== 'ready';
    const waitMessage = openingDemo ? `Opening ${openingDemo}…`
        : waitingForAccount && sessionStatus === 'loading' ? 'Opening your account…'
            : !waitingForAccount && (retryingTemplates || (waitingForTemplates && !templateAccess.error)) ? 'डिज़ाइन खुल रहे हैं…'
                : '';
    const retryTemplatesButton = (className, label) => React.createElement("button", { type: "button", className: className, onClick: retryDesigns, disabled: retryingTemplates, "aria-busy": retryingTemplates },
        React.createElement(window.EverafterLoading.BusyLabel, { busy: retryingTemplates }, retryingTemplates ? 'डिज़ाइन चेक हो रहे हैं…' : label));
    const customerView = ['home', 'gallery', 'video-samples', 'reviews', 'how-it-works', 'dashboard'].includes(view);
    const catalogFeedback = waitingForTemplates && !waitingForAccount && React.createElement("div", { className: "designs-loading" }, templateAccess.error && React.createElement("div", { className: "designs-loading-error" },
        React.createElement("p", { role: "alert" }, templateAccess.error),
        retryTemplatesButton('btn btn-primary', 'डिज़ाइन फिर से लोड कीजिए')));
    const surface = (React.createElement("div", { className: "root" + (view === "dashboard" ? " root--dashboard" : ""), style: cssVars },
        customerView && React.createElement("a", { className: "customer-skip", href: "#customer-content-start" }, "Skip navigation"),
        React.createElement(TopNav, { view: view, goTo: goTo, preset: preset, user: user, openSignIn: openSignIn, onSignOut: handleSignOut, signingOut: signingOut }),
        view !== "video-samples" && React.createElement(window.EverafterLoading.NetworkStatus, { message: waitMessage, quiet: !customerView }),
        customerView && React.createElement("div", { id: "customer-content-start", tabIndex: -1 }),
        sessionError && sessionStatus === 'ready' && React.createElement("p", { role: "alert", className: "wrap" }, sessionError),
        view !== 'home' && catalogFeedback && React.createElement("main", null, catalogFeedback),
        (needsTemplateAccess || view === 'dashboard') && templateAccess.loaded && templateAccess.error && React.createElement("p", { className: "wrap", role: "alert" },
            "Current designs and prices could not be refreshed. Please retry before choosing a new invitation. ",
            retryTemplatesButton('btn btn-ghost', 'Retry designs and prices')),
        view === "home" && React.createElement(Landing, { catalogRevision: templateAccess.revision, catalogFeedback: catalogFeedback, goTo: goTo, openInviteTab: openInviteTab, preset: preset, palette: palette, t: t, openSignIn: openSignIn, user: user }),
        view === "how-it-works" && React.createElement(HowItWorksPage, null),
        view === "reviews" && React.createElement(CustomerReviews, { user: user, openSignIn: openSignIn }),
        view === "video-samples" && React.createElement(window.VideoSamples, null),
        view === "gallery" && !waitingForTemplates && React.createElement(Gallery, { goTo: goTo, openInviteTab: openInviteTab, openingDemo: openingDemo, focusedTemplateId: pathTemplateId, preset: preset, palette: palette, user: user }),
        waitingForAccount && React.createElement("main", { className: "designs-loading" }, sessionStatus === 'error' &&
            React.createElement("div", { className: "designs-loading-error" },
                React.createElement("p", { role: "alert" }, sessionError),
                React.createElement("button", { className: "btn btn-primary", onClick: () => setSessionRetry(value => value + 1) }, "Try again"))),
        view === "dashboard" && sessionStatus === 'ready' && React.createElement(Dashboard, { key: accountVersion, goTo: goTo, t: t, user: user, onSignOut: handleSignOut, signingOut: signingOut, openSignIn: openSignIn, projectId: selectedProjectId, section: dashboardSection }),
        view === "builder" && sessionStatus === 'ready' && !waitingForTemplates && !(user?.isAdmin === true && selectedTemplate) && React.createElement(Builder, { key: accountVersion + ":" + (selectedTemplate?.id || "choose") + ":" + (selectedProjectId || "new"), goTo: goTo, t: t, template: selectedTemplate, user: user, openSignIn: openSignIn, projectId: selectedProjectId }),
        (view === "admin-builder" || (view === "builder" && user?.isAdmin === true && selectedTemplate)) && sessionStatus === 'ready' && React.createElement(AdminBuilder, { key: accountVersion + ':' + (selectedProjectId || selectedTemplate?.id || 'new'), projectId: selectedProjectId, template: selectedTemplate, user: user, goTo: goTo, openSignIn: openSignIn, t: t, initialReason: adminReason }),
        view === "admin" && sessionStatus === 'ready' && React.createElement(Admin, { key: accountVersion, user: user, openSignIn: openSignIn, goTo: goTo }),
        AuthModal && (React.createElement(AuthModal, { open: signInOpen || Boolean(profileUser), profileUser: profileUser, onClose: closeSignIn, onSignedIn: handleSignedIn })),
        !["dashboard", "builder", "admin", "admin-builder"].includes(view) && React.createElement(Footer, { preset: preset }),
        (params.get("edit") === "1" || params.get("tweaks") === "1") && React.createElement(TweaksPanel, { title: "Tweaks" },
            React.createElement(TweakSection, { label: "Aesthetic" }),
            React.createElement(TweakSelect, { label: "Preset", value: t.preset, options: Object.entries(PRESETS).map(([v, p]) => ({ value: v, label: p.label })), onChange: (v) => setTweak("preset", v) }),
            React.createElement(TweakSelect, { label: "Palette", value: t.palette, options: Object.entries(PALETTES).map(([v, p]) => ({ value: v, label: p.label })), onChange: (v) => setTweak("palette", v) }),
            React.createElement(TweakSection, { label: "The Couple" }),
            React.createElement(TweakText, { label: "Name A", value: t.coupleA, onChange: (v) => setTweak("coupleA", v) }),
            React.createElement(TweakText, { label: "Name B", value: t.coupleB, onChange: (v) => setTweak("coupleB", v) }),
            React.createElement(TweakText, { label: "Date", value: t.weddingDate, onChange: (v) => setTweak("weddingDate", v) }),
            React.createElement(TweakText, { label: "Venue", value: t.venue, onChange: (v) => setTweak("venue", v) }),
            React.createElement(TweakSection, { label: "Jump To" }),
            React.createElement("div", { style: { display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 } },
                React.createElement(TweakButton, { label: "Home", secondary: true, onClick: () => goTo("home") }),
                React.createElement(TweakButton, { label: "Gallery", secondary: true, onClick: () => goTo("gallery") }),
                React.createElement(TweakButton, { label: "Dashboard", secondary: true, onClick: () => goTo("dashboard") }),
                React.createElement(TweakButton, { label: "Builder", secondary: true, onClick: () => goTo("builder") })))));
    const bundle = customerView && document.querySelector('#customer-ui-bundle')?.content?.querySelector('script');
    return bundle ? React.createElement(CustomerSurface, { src: bundle.src, dashboard: view === 'dashboard' }, surface) : surface;
}
function mountEverafter() {
    const applicationRoot = ReactDOM.createRoot(document.getElementById("root"));
    if (document.querySelector('html[data-studio-invitation]')) {
        const studioName = window.location.pathname.replace(/^\/|\/$/g, '');
        applicationRoot.render(React.createElement(PublicInvite, { studioAddress: true, slug: studioName }));
    }
    else {
        applicationRoot.render(React.createElement(App, null));
    }
}
if (window.EA_STARTUP)
    window.EA_STARTUP(mountEverafter);
else
    mountEverafter();
