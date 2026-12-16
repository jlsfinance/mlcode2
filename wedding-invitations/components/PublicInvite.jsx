const INVITE_CONFIG_KEYS = Object.fromEntries(TemplateCatalog.all.map(template => [template.id, template.configKey]));
const PUBLIC_RENDER_TIMEOUT = 25000;
let publicRenderSequence = 0;
function publicBootstrapJson(value) {
    return JSON.stringify(value).replace(/[<>&\u2028\u2029]/g, c => ({ '<': '\\u003c', '>': '\\u003e', '&': '\\u0026', '\u2028': '\\u2028', '\u2029': '\\u2029' }[c]));
}
function buildPublicInviteDocument(html, project, templateUrl, slug, renderId) {
    const base = templateUrl.replace(/&/g, '&amp;').replace(/"/g, '&quot;');
    const signal = '(function(){const origin=new URL(document.baseURI).origin,id=' + publicBootstrapJson(renderId ?? null) +
        ';function report(type){window.parent.postMessage({type,renderId:id},origin);}' +
        'window.EA_PUBLIC_RENDER_READY=()=>report("everafter:public-render-ready");' +
        'window.EA_PUBLIC_RENDER_FAILED=()=>report("everafter:public-render-failed");})();';
    const bootstrap = '<base href="' + base + '"><script>window.EA_PUBLIC_PROJECT=' + publicBootstrapJson(project) + ';window.EA_PUBLIC_SLUG=' + publicBootstrapJson(slug) + ';window.EA_RENDER_QUERY=' + publicBootstrapJson('?public=1&slug=' + encodeURIComponent(slug)) + ';' + signal + '<\/script>';
    const projectScene = project.id === 'a2036afb-6019-42cd-8fba-7070a6a421d6' &&
        project.template_id === 'lilac-vows' && project.status === 'published'
        ? '<script defer src="project-rishabh-ankita/scene.js"></script>'
        : '';
    if (!/<head(?:\s[^>]*)?>/i.test(html))
        throw new Error('This invitation renderer is unavailable.');
    return html.replace(/<head(?:\s[^>]*)?>/i, match => match + bootstrap + projectScene);
}
function PublicInvitationWatermark() {
    return React.createElement("div", { className: "public-invitation-watermark", role: "img", "aria-label": "Everafter invitation watermark", style: { position: 'fixed', inset: 0, zIndex: 2147483647, pointerEvents: 'none', userSelect: 'none', overflow: 'hidden', mixBlendMode: 'difference', opacity: .38 } },
        React.createElement("svg", { width: "100%", height: "100%", "aria-hidden": "true", focusable: "false", xmlns: "http://www.w3.org/2000/svg" },
            React.createElement("defs", null,
                React.createElement("pattern", { id: "ea-public-watermark-pattern", width: "310", height: "190", patternUnits: "userSpaceOnUse", patternTransform: "rotate(-22)" },
                    React.createElement("g", { fill: "#fff", textAnchor: "middle", fontFamily: "Georgia,serif" },
                        React.createElement("text", { x: "155", y: "90", fontSize: "24", fontStyle: "italic" }, "Invitation preview")))),
            React.createElement("rect", { width: "100%", height: "100%", fill: "url(#ea-public-watermark-pattern)" })));
}
function PublicInvite({ slug, studioAddress = false }) {
    const [result, setResult] = React.useState(null);
    const [retry, setRetry] = React.useState(0);
    const frame = React.useRef(null);
    const attempt = JSON.stringify([slug, studioAddress, retry]);
    const current = result?.attempt === attempt ? result : null;
    React.useEffect(() => {
        const previousTitle = document.title;
        return () => { document.title = previousTitle; };
    }, []);
    React.useEffect(() => {
        let cancelled = false;
        let waitingForRenderer = false;
        let fetchTimer;
        let renderTimer;
        const renderId = ++publicRenderSequence;
        const controller = new AbortController();
        const renderFailed = () => {
            waitingForRenderer = false;
            clearTimeout(renderTimer);
            setResult({ attempt, error: { unavailable: false, message: 'The invitation could not be loaded. Please try again.' } });
        };
        const onRenderMessage = event => {
            if (cancelled || !waitingForRenderer || !frame.current || event.source !== frame.current.contentWindow ||
                event.origin !== window.location.origin || event.data?.renderId !== renderId)
                return;
            if (event.data.type === 'everafter:public-render-failed') {
                renderFailed();
            }
            else if (event.data.type === 'everafter:public-render-ready') {
                waitingForRenderer = false;
                clearTimeout(renderTimer);
                const title = frame.current.contentDocument?.title;
                if (title)
                    document.title = title;
                setResult(value => value?.renderId === renderId ? { ...value, ready: true } : value);
            }
        };
        window.addEventListener('message', onRenderMessage);
        (async () => {
            try {
                if (!studioAddress && !slug)
                    throw new Error('This link is incomplete.');
                const { project } = studioAddress ? await window.EA.getStudioInvitation(slug) : await window.EA.getPublicProject(slug);
                if (cancelled)
                    return;
                const template = TemplateCatalog.get(project?.template_id);
                if (!project?.id || !template || project.status !== 'published')
                    throw new Error('This page is not available. Please check the link with the person who shared it.');
                const renderer = window.EA_APP?.path ? window.EA_APP.path(template.builderTemplatePath) : template.builderTemplatePath;
                const url = new URL(renderer, window.location.origin);
                if (url.origin !== window.location.origin)
                    throw new Error('Invalid invitation renderer.');
                fetchTimer = setTimeout(() => controller.abort(), PUBLIC_RENDER_TIMEOUT);
                const response = await fetch(url.href, { signal: controller.signal, credentials: 'same-origin', headers: { 'X-Everafter-Invitation': project.id } });
                if (!response.ok)
                    throw new Error('The page could not be loaded. Please try again.');
                let html = await response.text();
                if (cancelled)
                    return;
                if (project.template_id === 'pankhi' && project.id === '986565d0-f8a5-4227-b0ba-4d9a2bc179c5') {
                    const scene = await import(new URL('project-mausam-pankaj/scene.js', url).href);
                    if (cancelled)
                        return;
                    html = scene.mausamPankajArtwork(html, project);
                }
                const projectSlug = project.slug || slug;
                const documentHtml = buildPublicInviteDocument(html, project, url.href, projectSlug, renderId);
                const frameTitle = template.experienceType === 'apology' ? template.name + ' — a personal story'
                    : template.categories?.includes('engagement') ? 'Engagement invitation' : 'Wedding invitation';
                waitingForRenderer = true;
                renderTimer = setTimeout(() => {
                    if (!cancelled && waitingForRenderer)
                        setResult(value => value?.renderId === renderId ? { ...value, slow: true } : value);
                }, PUBLIC_RENDER_TIMEOUT);
                setResult({ attempt, renderId, documentHtml, frameTitle, watermarkEnabled: project.watermark_enabled === true });
                window.EA.track(project.id, 'view', { slug: projectSlug, source: 'direct' });
            }
            catch (err) {
                if (!cancelled) {
                    const unavailable = [400, 403, 404, 410].includes(err.status);
                    const message = unavailable ? 'Ask the person who invited you for their current invitation link.' :
                        (err.offline || err.name === 'TypeError' || err.name === 'AbortError') ? 'Check your connection and try opening the invitation again.' :
                            'The invitation could not be loaded. Please try again.';
                    setResult({ attempt, error: { unavailable, message } });
                }
            }
            finally {
                clearTimeout(fetchTimer);
            }
        })();
        return () => {
            cancelled = true;
            clearTimeout(fetchTimer);
            clearTimeout(renderTimer);
            controller.abort();
            window.removeEventListener('message', onRenderMessage);
        };
    }, [attempt, slug, studioAddress]);
    const error = current?.error;
    if (!error)
        return React.createElement(React.Fragment, null,
            current?.documentHtml && React.createElement("iframe", { key: current.renderId, ref: frame, title: current.frameTitle, srcDoc: current.documentHtml, "aria-hidden": current.ready ? undefined : true, tabIndex: current.ready ? undefined : -1, allow: "autoplay", sandbox: "allow-scripts allow-same-origin allow-popups allow-popups-to-escape-sandbox allow-downloads allow-forms", referrerPolicy: "strict-origin-when-cross-origin", style: { position: 'fixed', inset: 0, width: '100%', height: '100%', border: 0, background: '#f8f3e9', visibility: current.ready ? 'visible' : 'hidden' } }),
            current?.ready ? current.watermarkEnabled && React.createElement(PublicInvitationWatermark, null) :
                React.createElement("main", { className: "public-invite-state" },
                    React.createElement("div", null,
                        React.createElement(window.EverafterLoading.Status, { message: current?.slow ? 'Still opening your invitation. Please check your connection.' : 'Opening your invitation…' }),
                        current?.slow && React.createElement("button", { className: "btn btn-primary", onClick: () => setRetry(v => v + 1) }, "Try again"))));
    return React.createElement("main", { className: "public-invite-state" },
        React.createElement("div", null,
            React.createElement("div", { className: "signin-logo" },
                React.createElement(EverafterBrand, null),
                React.createElement("span", null,
                    "Invitations ",
                    React.createElement("small", null, "Digital wedding invitations"))),
            React.createElement("h1", { className: "serif" }, error.unavailable ? 'This invitation is unavailable' : 'Your invitation couldn’t open'),
            React.createElement("p", { role: "alert" }, error.message),
            !error.unavailable && React.createElement("button", { className: "btn btn-primary", onClick: () => setRetry(v => v + 1) }, "Try again")));
}
Object.assign(window, { PublicInvite, INVITE_CONFIG_KEYS });
