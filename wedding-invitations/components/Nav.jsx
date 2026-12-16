function StorefrontHelp({ view, mobile = false, onNavigate }) {
    const [mode, setMode] = React.useState('closed');
    const container = React.useRef(null);
    const trigger = React.useRef(null);
    const leaveTimer = React.useRef(null);
    const open = mode !== 'closed';
    const panelId = mobile ? 'mobile-help-links' : 'desktop-help-links';
    const appPath = window.EA_APP.path;
    React.useEffect(() => {
        if (!open)
            return;
        const outside = event => { if (!container.current?.contains(event.target))
            setMode('closed'); };
        const escape = event => {
            if (event.key !== 'Escape')
                return;
            event.stopPropagation();
            setMode('closed');
            if (container.current?.contains(document.activeElement))
                trigger.current?.focus();
        };
        const breakpoint = window.matchMedia('(max-width: 640px)');
        const close = () => setMode('closed');
        document.addEventListener('pointerdown', outside);
        document.addEventListener('keydown', escape, true);
        breakpoint.addEventListener('change', close);
        window.addEventListener('pagehide', close);
        return () => {
            window.clearTimeout(leaveTimer.current);
            document.removeEventListener('pointerdown', outside);
            document.removeEventListener('keydown', escape, true);
            breakpoint.removeEventListener('change', close);
            window.removeEventListener('pagehide', close);
        };
    }, [open]);
    const select = event => { setMode('closed'); onNavigate?.(event); };
    return React.createElement("div", { ref: container, className: mobile ? 'mobile-help' : 'desktop-help', onBlur: event => { if (!event.currentTarget.contains(event.relatedTarget))
            setMode('closed'); }, onPointerEnter: event => {
            if (mobile || event.pointerType !== 'mouse')
                return;
            window.clearTimeout(leaveTimer.current);
            setMode(current => current === 'closed' ? 'hover' : current);
        }, onPointerLeave: () => {
            if (mode !== 'hover')
                return;
            leaveTimer.current = window.setTimeout(() => {
                if (!container.current?.contains(document.activeElement))
                    setMode(current => current === 'hover' ? 'closed' : current);
            }, 220);
        } },
        React.createElement("button", { ref: trigger, type: "button", className: (mobile ? 'nav-mobile-route' : 'nav-link') + ' help-trigger' + (['reviews', 'how-it-works'].includes(view) ? ' active' : ''), "aria-expanded": open, "aria-controls": panelId, onClick: () => setMode(current => current === 'pinned' ? 'closed' : 'pinned') },
            React.createElement("span", null, "Help"),
            React.createElement("svg", { viewBox: "0 0 12 8", width: "12", height: "8", "aria-hidden": "true" },
                React.createElement("path", { d: "m1.5 1.5 4.5 4.5 4.5-4.5" }))),
        React.createElement("div", { className: "help-panel", id: panelId, hidden: !open },
            React.createElement("div", { className: "help-panel-inner" },
                React.createElement("div", { className: "help-group", role: "group", "aria-label": "Invitation help" },
                    React.createElement("span", { "aria-hidden": "true" }, "Invitation help"),
                    React.createElement("a", { href: appPath('/how-it-works'), "aria-current": view === 'how-it-works' ? 'page' : undefined, onClick: select }, "How it works"),
                    React.createElement("a", { href: appPath('/#faq'), onClick: select }, "Frequently asked questions")),
                React.createElement("div", { className: "help-group", role: "group", "aria-label": "More from Invitations" },
                    React.createElement("span", { "aria-hidden": "true" }, "More"),
                    React.createElement("a", { href: appPath('/reviews'), "aria-current": view === 'reviews' ? 'page' : undefined, onClick: select }, "Reviews"),
                    mobile && React.createElement(WhatsAppSupportLink, null)))));
}
function TopNav({ view, goTo, user, openSignIn, onSignOut, signingOut = false }) {
    const isApp = ["dashboard", "builder", "admin", "admin-builder"].includes(view);
    const isMarketing = ["home", "gallery", "video-samples", "reviews", "how-it-works"].includes(view);
    const [profileOpen, setProfileOpen] = React.useState(false);
    const [mobileOpen, setMobileOpen] = React.useState(false);
    const [scrolled, setScrolled] = React.useState(false);
    const menuButton = React.useRef(null);
    const profileButton = React.useRef(null);
    const mobileLayer = React.useRef(null);
    const dismiss = next => {
        const layer = mobileLayer.current;
        mobileLayer.current = null;
        setMobileOpen(false);
        setProfileOpen(false);
        if (layer)
            layer.close().then(() => { if (next)
                window.requestAnimationFrame(next); });
        else
            next?.();
    };
    const navigate = (...args) => dismiss(() => goTo(...args));
    const requestSignIn = redirect => dismiss(() => (openSignIn || window.everafterOpenSignIn)?.(redirect));
    const toggleMenu = () => {
        if (mobileOpen)
            return dismiss();
        setProfileOpen(false);
        setMobileOpen(true);
        mobileLayer.current = window.EA_DIALOG_HISTORY?.open('menu', () => {
            mobileLayer.current = null;
            setMobileOpen(false);
            menuButton.current?.focus();
        });
    };
    const followHelp = event => {
        if (!event || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
            return;
        const href = event.currentTarget.href;
        event.preventDefault();
        dismiss(() => window.location.assign(href));
    };
    const userName = user?.name || "Account";
    const userEmail = user?.email || "";
    const userInitial = (userName || userEmail || "U").charAt(0).toUpperCase();
    React.useEffect(() => {
        if (!profileOpen && !mobileOpen)
            return;
        const close = (event) => {
            if (!event.target.closest?.(".nav-profile"))
                setProfileOpen(false);
            if (mobileOpen && !event.target.closest?.(".nav"))
                dismiss();
        };
        const focusOutside = ({ target }) => {
            if (target.closest(".nav"))
                return;
            dismiss(() => {
                if (document.activeElement !== target)
                    return;
                const rect = target.getBoundingClientRect();
                const header = menuButton.current?.closest(".nav");
                if (rect.top < (header?.getBoundingClientRect().bottom || 0) || rect.bottom > window.innerHeight) {
                    target.scrollIntoView({ block: "center", behavior: "instant" });
                }
            });
        };
        const onKey = (event) => {
            if (event.key === "Escape") {
                dismiss();
                if (profileOpen)
                    profileButton.current?.focus();
                else if (mobileOpen)
                    menuButton.current?.focus();
            }
        };
        document.addEventListener("click", close);
        if (mobileOpen)
            document.addEventListener("focusin", focusOutside);
        document.addEventListener("keydown", onKey);
        return () => {
            document.removeEventListener("click", close);
            document.removeEventListener("focusin", focusOutside);
            document.removeEventListener("keydown", onKey);
        };
    }, [profileOpen, mobileOpen]);
    React.useEffect(() => {
        setMobileOpen(false);
        setProfileOpen(false);
        return () => { mobileLayer.current?.dispose(); mobileLayer.current = null; };
    }, [view]);
    React.useEffect(() => {
        if (!isMarketing) {
            setScrolled(false);
            return;
        }
        let frame = null;
        const update = () => {
            frame = null;
            setScrolled(Math.max(0, window.scrollY || 0) > 40);
        };
        const onScroll = () => { if (frame === null)
            frame = window.requestAnimationFrame(update); };
        const cancelFrame = () => { if (frame !== null)
            window.cancelAnimationFrame(frame); frame = null; };
        const restore = () => { cancelFrame(); update(); };
        update();
        window.addEventListener("scroll", onScroll, { passive: true });
        window.addEventListener("pagehide", cancelFrame);
        window.addEventListener("pageshow", restore);
        return () => {
            window.removeEventListener("scroll", onScroll);
            window.removeEventListener("pagehide", cancelFrame);
            window.removeEventListener("pageshow", restore);
            cancelFrame();
        };
    }, [isMarketing, view]);
    const menuToggle = React.createElement("button", { ref: menuButton, type: "button", className: "nav-menu-button", "aria-label": mobileOpen ? "Close menu" : "Open menu", "aria-expanded": mobileOpen, "aria-controls": "mobile-navigation", onClick: toggleMenu },
        React.createElement("svg", { width: "22", height: "22", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" },
            React.createElement("path", { d: mobileOpen ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16" })));
    const mobileItems = [
        { id: "home", label: "Home", icon: "m3 10 9-7 9 7M5 9v11h5v-6h4v6h5V9" },
        { id: "gallery", label: "Templates", icon: "M4 4h6v6H4zM14 4h6v6h-6zM4 14h6v6H4zM14 14h6v6h-6z" },
        { id: "video-samples", label: "Video Samples", icon: "M5 3h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2ZM10 8l6 4-6 4Z" },
        ...(user ? [{ id: "dashboard", label: "My invitations", icon: "M3 5h18v14H3zM3 6l9 7 9-7" }] : []),
        ...(user?.isAdmin === true ? [{ id: "admin", label: "Administration", icon: "m12 3 8 3v6c0 5-8 9-8 9s-8-4-8-9V6zM8 12l3 3 5-6" }] : [])
    ];
    const mobileMenu = mobileOpen && React.createElement(React.Fragment, null,
        React.createElement("button", { type: "button", className: "nav-mobile-scrim", tabIndex: -1, "aria-label": "Close navigation", onClick: () => { dismiss(); menuButton.current?.focus(); } }),
        React.createElement("div", { id: "mobile-navigation", className: "nav-mobile-links" },
            React.createElement("div", { className: "nav-mobile-destinations" }, mobileItems.map(item => {
                const current = view === item.id || (item.id === "admin" && view === "admin-builder");
                const label = React.createElement("span", { className: "nav-mobile-route-label" },
                    React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
                        React.createElement("path", { d: item.icon })),
                    React.createElement("span", null, item.label));
                if (item.link)
                    return (React.createElement("a", { key: item.id, className: "nav-mobile-route", ...item.link, onClick: () => { dismiss(); menuButton.current?.focus(); } },
                        label,
                        React.createElement("svg", { className: "nav-mobile-route-status", viewBox: "0 0 24 24", "aria-hidden": "true" },
                            React.createElement("path", { d: "M6 18 18 6M7 6h11v11" }))));
                return React.createElement("button", { key: item.id, type: "button", className: "nav-mobile-route", "aria-current": current ? "page" : undefined, onClick: () => navigate(item.id) },
                    label,
                    React.createElement("svg", { className: "nav-mobile-route-status", viewBox: "0 0 24 24", "aria-hidden": "true" },
                        React.createElement("path", { d: current ? "m5 12 4 4L19 6" : "m9 6 6 6-6 6" })));
            })),
            isMarketing && React.createElement(StorefrontHelp, { view: view, mobile: true, onNavigate: followHelp }),
            React.createElement("div", { className: "nav-mobile-footer" },
                React.createElement("button", { type: "button", className: "nav-mobile-cta", "aria-current": view === "builder" ? "page" : undefined, onClick: () => navigate("builder", { projectId: null }) },
                    React.createElement("span", null, "Start designing"),
                    React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
                        React.createElement("path", { d: "M5 12h14m-5-5 5 5-5 5" }))))));
    const openDashboard = () => {
        setProfileOpen(false);
        goTo("dashboard");
    };
    const signOutFromMenu = () => { if (!signingOut)
        onSignOut?.(); };
    const renderProfileMenu = (small = false) => (React.createElement("div", { className: "nav-profile" },
        React.createElement("button", { ref: profileButton, type: "button", className: "nav-profile-trigger" + (small ? " small" : ""), onClick: (event) => {
                event.stopPropagation();
                if (mobileOpen)
                    dismiss(() => setProfileOpen(true));
                else
                    setProfileOpen((open) => !open);
            }, "aria-controls": "account-navigation", "aria-expanded": profileOpen, "aria-busy": signingOut && !profileOpen, title: "Account", "aria-label": "Account menu" },
            React.createElement(window.EverafterLoading.BusyLabel, { busy: signingOut && !profileOpen }, signingOut && !profileOpen ? null : userInitial)),
        profileOpen && (React.createElement("div", { id: "account-navigation", className: "nav-profile-menu", role: "group", "aria-label": "Account navigation" },
            React.createElement("div", { className: "nav-profile-summary" },
                React.createElement("strong", null, userName),
                userEmail && React.createElement("span", null, userEmail)),
            React.createElement("button", { type: "button", onClick: openDashboard }, "Dashboard"),
            user?.isAdmin === true && React.createElement("button", { type: "button", onClick: () => navigate("admin") }, "Administration"),
            React.createElement("button", { type: "button", onClick: signOutFromMenu, disabled: signingOut, "aria-busy": signingOut },
                React.createElement(window.EverafterLoading.BusyLabel, { busy: signingOut }, signingOut ? 'Signing out…' : 'Sign out'))))));
    if (isApp) {
        return (React.createElement("nav", { className: "nav nav--app", "aria-label": "Main navigation", style: { background: "var(--bg)" } },
            React.createElement("div", { className: "nav-inner", style: { padding: "14px 32px" } },
                React.createElement("div", { style: { display: "flex", alignItems: "center", gap: 32 } },
                    React.createElement("button", { type: "button", className: "logo brand-button", onClick: () => navigate("home"), style: { fontSize: 18 }, "aria-label": "Home" },
                        React.createElement("span", null, "Invitations")),
                    React.createElement("div", { style: { height: 18, width: 1, background: "color-mix(in oklab, var(--ink) 14%, transparent)" } }),
                    React.createElement("div", { className: "nav-links", style: { gap: 24 } }, [
                        { id: "dashboard", label: "Dashboard" },
                    ].map((it) => (React.createElement("button", { type: "button", key: it.id, className: "nav-link " + (view === it.id ? "active" : ""), onClick: () => navigate(it.id) }, it.label))))),
                React.createElement("div", { className: "nav-actions", style: { display: "flex", alignItems: "center", gap: 12 } },
                    user ? (React.createElement(React.Fragment, null,
                        React.createElement("button", { className: "nav-cta", onClick: () => navigate("gallery"), style: { padding: "8px 14px", fontSize: 12 } }, "Browse designs"),
                        renderProfileMenu(true))) : (React.createElement("button", { "data-auth-action": "signin", "data-auth-redirect": view || "", onClick: () => requestSignIn(view), style: { background: "transparent", border: "1px solid color-mix(in oklab, var(--ink) 18%, transparent)", padding: "8px 14px", borderRadius: "var(--radius)", fontSize: 12, fontFamily: "var(--font-sans)", color: "var(--ink)", cursor: "pointer", fontWeight: 500 } }, "Sign in")),
                    menuToggle)),
            mobileMenu));
    }
    const items = [
        { id: "home", label: "Home" },
        { id: "gallery", label: "Templates" },
        { id: "video-samples", label: "Video Samples" },
    ];
    return (React.createElement("nav", { className: "nav nav--marketing" + (scrolled ? " is-scrolled" : ""), "aria-label": "Main navigation" },
        React.createElement("div", { className: "nav-inner" },
            React.createElement("div", { className: "nav-start" },
                menuToggle,
                React.createElement("div", { className: "nav-links" },
                    items.map((it) => (React.createElement("button", { type: "button", key: it.id, className: "nav-link " + (view === it.id ? "active" : ""), "aria-current": view === it.id ? "page" : undefined, onClick: () => navigate(it.id) }, it.label))),
                    isMarketing && React.createElement(StorefrontHelp, { view: view }))),
            React.createElement("button", { type: "button", className: "logo brand-button nav-brand", onClick: () => navigate("home"), "aria-label": "Home" },
                React.createElement("span", { className: "nav-brand-wordmark" }, "Invitations")),
            React.createElement("div", { className: "nav-actions", style: { display: "flex", gap: 10, alignItems: "center" } }, user ? (React.createElement(React.Fragment, null,
                React.createElement("button", { className: "nav-secondary nav-shortcut", onClick: () => navigate("dashboard") }, "Dashboard"),
                renderProfileMenu())) : (React.createElement(React.Fragment, null,
                React.createElement("button", { className: "nav-secondary", "data-auth-action": "signin", onClick: () => requestSignIn() }, "Sign in"),
                React.createElement("button", { className: "nav-cta nav-shortcut", onClick: () => navigate("builder", { projectId: null }) },
                    "Start designing ",
                    React.createElement("span", { "aria-hidden": "true" }, "\u2192")))))),
        mobileMenu));
}
function WhatsAppSupportLink({ floating = false, className, message, text = 'WhatsApp +91 94138 21007', onClick }) {
    const label = floating ? 'Chat on WhatsApp +91 94138 21007' : message ? text + ' on WhatsApp' : undefined;
    const href = 'https://wa.me/919413821007' + (message ? '?text=' + encodeURIComponent(message) : '');
    return (React.createElement("a", { href: href, target: "_blank", rel: "noopener noreferrer", onClick: onClick, className: floating ? 'whatsapp-float' : className, "aria-label": label, title: label },
        React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true", fill: "none", stroke: "currentColor", strokeWidth: "1.7", strokeLinejoin: "round" },
            React.createElement("path", { d: "M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.4-4.7A9 9 0 1 1 21 11.5Z" }),
            React.createElement("path", { fill: "currentColor", stroke: "none", d: "M8.1 7.4c.2-.4.5-.6.9-.6h.5c.2 0 .4.1.5.4l1 2.2c.1.2.1.4-.1.6l-.8 1c.7 1.4 1.9 2.5 3.5 3.1l.9-1.1c.2-.3.4-.3.7-.2l2.1 1c.3.1.4.3.4.5 0 1-.7 2-1.7 2.3-1 .3-2.9-.2-5.1-1.8-2.2-1.6-3.7-3.9-3.7-5.5 0-.8.3-1.4.9-1.9Z" })),
        !floating && text));
}
function Footer() {
    const appPath = path => window.EA_APP?.path ? window.EA_APP.path(path) : '/wedding-invitations' + path;
    return (React.createElement("footer", { className: "footer" },
        React.createElement("div", { className: "wrap footer-inner" },
            React.createElement("div", { className: "footer-brand" },
                React.createElement("a", { className: "logo", href: appPath('/'), style: { color: "inherit", textDecoration: "none" } },
                    React.createElement(EverafterBrand, null),
                    React.createElement("span", null,
                        "Invitations",
                        React.createElement("small", { style: { display: "block", fontFamily: "var(--font-sans)", fontSize: 9, fontWeight: 400, letterSpacing: "0.01em", lineHeight: 1.4 } }, "Digital wedding invitations"))),
                React.createElement("div", { className: "footer-social", role: "group", "aria-label": "Contact us" },
                    React.createElement("a", { href: "tel:+919413821007", "aria-label": "Call +91 94138 21007" },
                        React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
                            React.createElement("path", { d: "M6.6 3h10.8A2.6 2.6 0 0 1 20 5.6v12.8a2.6 2.6 0 0 1-2.6 2.6H6.6A2.6 2.6 0 0 1 4 18.4V5.6A2.6 2.6 0 0 1 6.6 3Z" }),
                            React.createElement("path", { d: "M9 8c.5-.5 1.2-.5 1.7 0l.8.9-1.2 1.3c.6 1.2 1.3 1.9 2.5 2.5l1.3-1.2.9.8c.5.5.5 1.2 0 1.7-.8.8-2 1-2.8.6-1.7-.8-3.3-2.4-4-4-.4-.9-.2-2 .8-2.6Z" })),
                        "+91 94138 21007"),
                    React.createElement("a", { href: "https://wa.me/919413821007", target: "_blank", rel: "noopener noreferrer", "aria-label": "WhatsApp +91 94138 21007" },
                        React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
                            React.createElement("path", { d: "M21 11.5a9 9 0 0 1-13.4 7.9L3 21l1.4-4.7A9 9 0 1 1 21 11.5Z" })),
                        "WhatsApp +91 94138 21007"))),
            React.createElement("div", { className: "footer-cols" },
                React.createElement("div", { className: "footer-col footer-contact" },
                    React.createElement("h5", null, "Contact us"),
                    React.createElement("a", { href: "mailto:support@tallyonmob.com" },
                        React.createElement("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" },
                            React.createElement("rect", { x: "2.5", y: "5", width: "19", height: "14", rx: "2" }),
                            React.createElement("path", { d: "m3.5 6 8.5 7 8.5-7" })),
                        "support@tallyonmob.com"),
                    React.createElement(WhatsAppSupportLink, null)),
                React.createElement("div", { className: "footer-col" },
                    React.createElement("h5", null, "Explore"),
                    React.createElement("a", { href: appPath('/templates') }, "All designs"),
                    React.createElement("a", { href: appPath('/video-samples') }, "Video Samples"),
                    React.createElement("a", { href: appPath('/reviews') }, "Customer reviews"),
                    React.createElement("a", { href: appPath('/builder') }, "Create an invitation"),
                    React.createElement("a", { href: appPath('/dashboard') }, "My invitations")))),
        React.createElement("div", { className: "wrap", style: { marginTop: 40, fontSize: 12, opacity: 0.6 } },
            "\u00A9 ",
            new Date().getFullYear()),
        React.createElement(WhatsAppSupportLink, { floating: true })));
}
Object.assign(window, { TopNav, Footer, WhatsAppSupportLink });
