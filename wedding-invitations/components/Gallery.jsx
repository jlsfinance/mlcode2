const galleryDescriptions = {
    sargam: "Pearl arches & a personal letter",
    patjhad: "An autumn garden celebration",
    amethyst: "Enchanted doors & lilac gardens",
    neelangan: "Painted florals & lapis blue",
    "haveli-dusk": "A candlelit haveli at dusk",
    "royal-pichwai": "Pichwai art & a royal reveal",
    "moonlit-mehfil": "A celebration beneath the stars",
    vivaha: "Your story as a wedding film",
    "dear-you": "A personal letter & memories"
};
function galleryMatchesSearch(template, query) {
    const normalize = value => value.toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "").replace(/[-_]/g, " ");
    const occasionSearchAliases = {
        shaadi: "shaadi wedding weddings",
        "girlfriend-boyfriend-sorry": "sorry apology apologies for her girlfriend for him boyfriend"
    };
    const occasions = templateCategoryIds(template).flatMap(id => [getTemplateCategory(id).label, occasionSearchAliases[id]]);
    const community = TemplateCatalog.communities.find(item => item.id === template.community)?.label;
    const terms = normalize([template.id, template.name, template.style, template.tagline, galleryDescriptions[template.id],
        community, ...(template.tags || []), ...(template.features || []), ...occasions].filter(Boolean).join(" "));
    return normalize(query).trim().split(/\s+/).every(word => terms.includes(word));
}
function galleryFiltersFromUrl() {
    const params = new URLSearchParams(window.location.search);
    const category = TemplateCatalog.normalizeCategoryId(params.get("occasion"));
    const community = category === 'shaadi' ? TemplateCatalog.normalizeCommunityId(params.get('community')) : 'all';
    return { query: params.get("q") || "", category, community };
}
function gallerySearch(filters) {
    const params = new URLSearchParams();
    if (filters.query)
        params.set("q", filters.query);
    if (filters.category !== 'all')
        params.set('occasion', filters.category);
    if (filters.community !== 'all')
        params.set('community', filters.community);
    return params.size ? '?' + params.toString() : '';
}
function galleryDetailUrl(id, search = '') {
    const path = "/templates/" + encodeURIComponent(id) + search;
    return window.EA_APP?.path ? window.EA_APP.path(path) : path;
}
function useCollectionFilters() {
    const [filters, setFilters] = React.useState(galleryFiltersFromUrl);
    React.useEffect(() => {
        const restore = () => setFilters(galleryFiltersFromUrl());
        window.addEventListener("popstate", restore);
        return () => window.removeEventListener("popstate", restore);
    }, []);
    function changeFilters(next) {
        setFilters(next);
        const url = new URL(window.location.href);
        if (next.query)
            url.searchParams.set("q", next.query);
        else
            url.searchParams.delete("q");
        if (next.category !== "all")
            url.searchParams.set("occasion", next.category);
        else
            url.searchParams.delete("occasion");
        if (next.community !== 'all')
            url.searchParams.set('community', next.community);
        else
            url.searchParams.delete('community');
        window.history.replaceState(window.history.state, "", url);
    }
    return [filters, changeFilters];
}
function Gallery({ goTo, openInviteTab, focusedTemplateId, openingDemo }) {
    const { Button, TextField } = window.EverafterCustomerUI;
    const templates = TemplateCatalog.list("demo");
    const [filters, changeFilters] = useCollectionFilters();
    const fromGallery = React.useRef(window.history.state?.galleryParent || null);
    const searchRef = React.useRef(null);
    const detail = focusedTemplateId && templates.find(tpl => tpl.id === TemplateCatalog.normalizeId(focusedTemplateId));
    const visible = templates.filter(tpl => templateMatchesCategory(tpl, filters.category) &&
        templateMatchesCommunity(tpl, filters.community) && galleryMatchesSearch(tpl, filters.query));
    const filtered = Boolean(filters.query || filters.category !== "all" || filters.community !== 'all');
    React.useLayoutEffect(() => {
        const restoreDemo = () => {
            const { galleryDemo, ...state } = window.history.state || {};
            if (!galleryDemo)
                return;
            window.history.replaceState(state, '');
            const card = document.getElementById('gallery-card-' + galleryDemo);
            const button = card?.querySelector('.sc-secondary-btn');
            if (!button)
                return;
            const rect = button.getBoundingClientRect();
            if (rect.top < 0 || rect.bottom > window.innerHeight) {
                button.scrollIntoView({ block: 'center', behavior: 'instant' });
            }
        };
        restoreDemo();
        window.addEventListener('pageshow', restoreDemo);
        return () => window.removeEventListener('pageshow', restoreDemo);
    }, []);
    function clearFilters() {
        changeFilters({ query: "", category: "all", community: 'all' });
        searchRef.current?.focus();
    }
    function openDetails(event, template) {
        if (event.button !== 0 || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey)
            return;
        event.preventDefault();
        fromGallery.current = template.id;
        goTo("gallery", { template, preserveScroll: true, gallerySearch: gallerySearch(filters) });
    }
    function closeDetails() {
        if (detail && fromGallery.current === detail.id)
            return window.history.back();
        goTo("gallery", { replace: true, preserveScroll: true, gallerySearch: gallerySearch(filters) });
        if (detail)
            requestAnimationFrame(() => document.getElementById("gallery-design-" + detail.id)?.focus());
    }
    function demo(template) {
        if (!detail && template.demoPath) {
            window.history.replaceState({ ...window.history.state, galleryDemo: template.id }, '');
        }
        if (openInviteTab)
            return openInviteTab(template);
        if (template.demoPath)
            window.location.assign(window.EA_APP?.path ? window.EA_APP.path(template.demoPath) : template.demoPath);
    }
    const customize = template => goTo("builder", { template, projectId: null });
    return React.createElement("main", { className: "gallery-page storefront-page", id: "main-content" },
        React.createElement("section", { className: "gallery-heading" },
            React.createElement("div", { className: "wrap" },
                React.createElement("h1", { className: "display" }, "अपना इनविटेशन चुनिए।"),
                React.createElement("p", null, "डिज़ाइन देखिए, लाइव डेमो खोलिए और अपने पसंदीदा को पर्सनलाइज़ कीजिए।"))),
        React.createElement("section", { className: "section gallery-cards-section", "aria-label": "इनविटेशन टेम्पलेट्स" },
            React.createElement("div", { className: "wrap" },
                focusedTemplateId && !detail && React.createElement("div", { className: "gallery-unavailable", role: "alert" },
                    "यह डिज़ाइन अभी उपलब्ध नहीं है। ",
                    React.createElement(Button, { onClick: closeDetails }, "कलेक्शन देखिए")),
                templates.length > 0 && React.createElement("div", { className: "gallery-discovery" },
                    React.createElement("div", { className: "gallery-search" },
                        React.createElement("label", { htmlFor: "ea-gallery-search" }, "डिज़ाइन खोजिए"),
                        React.createElement(TextField, { id: "ea-gallery-search", type: "search", inputRef: searchRef, placeholder: "नाम, स्टाइल या मौके से खोजिए", value: filters.query, onChange: event => changeFilters({ ...filters, query: event.target.value }), size: "small", fullWidth: true })),
                    React.createElement(TemplateCategoryTabs, { active: filters.category, onChange: category => changeFilters({ ...filters, category, community: category === 'shaadi' ? filters.community : 'all' }), templates: templates }),
                    filters.category === 'shaadi' && React.createElement(TemplateCommunityFilter, { value: filters.community, onChange: community => changeFilters({ ...filters, community }) })),
                templates.length > 0 && React.createElement("div", { className: "gallery-results-bar" },
                    React.createElement("p", { className: "collection-count", role: "status" },
                        visible.length,
                        " ",
                        "डिज़ाइन"),
                    filtered && visible.length > 0 && React.createElement(Button, { size: "small", onClick: clearFilters }, "फ़िल्टर हटाइए")),
                visible.length ? React.createElement("div", { className: "showcase-grid" }, visible.map(template => React.createElement(ShowcaseCard, { key: template.id, template: template, waitForPoster: !detail, search: gallerySearch(filters), onOpenDetails: openDetails, onOpenDemo: () => demo(template), onBuild: () => customize(template) }))) : React.createElement("div", { className: "template-category-empty" },
                    React.createElement("h2", null, templates.length ? "कोई मैचिंग डिज़ाइन नहीं" : "डिज़ाइन अभी उपलब्ध नहीं हैं"),
                    React.createElement("p", null, templates.length ? "दूसरा नाम या मौका आज़माइए, या फ़िल्टर हटाकर पूरा कलेक्शन देखिए।" : "कृपया बाद में फिर देखिए।"),
                    templates.length > 0 && React.createElement(Button, { variant: "outlined", onClick: clearFilters }, "सभी डिज़ाइन देखिए")))),
        detail && React.createElement(GalleryDesignDialog, { template: detail, onClose: closeDetails, onOpenDemo: () => demo(detail), onBuild: () => customize(detail), opening: openingDemo === detail.name }));
}
function ShowcaseCard({ template, search, onOpenDetails, onOpenDemo, onBuild, waitForPoster }) {
    return React.createElement("article", { id: "gallery-card-" + template.id, className: "showcase-card showcase-card--" + template.id, "aria-labelledby": "gallery-design-" + template.id },
        React.createElement("div", { className: "sc-phone-stage" },
            React.createElement(TemplateShowcasePhone, { template: template, waitForPoster: waitForPoster, onOpenDemo: onOpenDemo })),
        React.createElement("div", { className: "sc-meta" },
            React.createElement("h2", { className: "sc-title" },
                React.createElement("a", { id: "gallery-design-" + template.id, href: galleryDetailUrl(template.id, search), onClick: event => onOpenDetails(event, template) }, template.name)),
            React.createElement("p", { className: "sc-desc" }, galleryDescriptions[template.id] || template.style),
            React.createElement("div", { className: "sc-price" },
                React.createElement("span", { className: "sc-price-now" }, storefrontTemplatePrice(template)),
                TemplateCatalog.pricingReady !== false && React.createElement("span", { className: "sc-price-note" }, "पब्लिश करने के लिए वन-टाइम")),
            React.createElement("div", { className: "sc-card-actions" },
                TemplateCatalog.canCreate(template.id) && React.createElement("button", { type: "button", className: "sc-cta-btn", onClick: onBuild, "aria-label": "पर्सनलाइज़ करें " + template.name }, "पर्सनलाइज़ करें"),
                React.createElement("button", { type: "button", className: "sc-secondary-btn", onClick: onOpenDemo, "aria-label": "डेमो देखिए " + template.name }, "डेमो देखिए"))));
}
function GalleryDesignDialog({ template, onClose, onOpenDemo, onBuild, opening }) {
    const { Dialog, DialogTitle, DialogContent, DialogActions, Button } = window.EverafterCustomerUI;
    const features = template.features?.length ? template.features : template.tags;
    return React.createElement(Dialog, { open: true, onClose: onClose, fullWidth: true, maxWidth: "sm", "aria-labelledby": "gallery-detail-title", slotProps: { paper: { className: "gallery-design-dialog" } } },
        React.createElement(DialogTitle, { id: "gallery-detail-title" }, template.name),
        React.createElement(Button, { className: "gallery-detail-close", onClick: onClose, "aria-label": "डिज़ाइन डिटेल्स बंद कीजिए" }, "बंद करें"),
        React.createElement(DialogContent, { className: "gallery-detail-content" },
            React.createElement("div", { className: "gallery-detail-art" },
                React.createElement(InvitationPoster, { template: template, announce: true })),
            React.createElement("div", { className: "gallery-detail-copy" },
                React.createElement("p", null, template.tagline || galleryDescriptions[template.id] || template.style),
                features?.length > 0 && React.createElement("ul", null, features.map(feature => React.createElement("li", { key: feature }, feature))),
                React.createElement("p", { className: "gallery-detail-price" },
                    React.createElement("strong", null, storefrontTemplatePrice(template)),
                    TemplateCatalog.pricingReady !== false && React.createElement("small", null, "पब्लिश करने के लिए वन-टाइम")))),
        React.createElement(DialogActions, null,
            React.createElement(Button, { variant: "outlined", onClick: onOpenDemo, disabled: opening, "aria-busy": opening || undefined }, opening ? React.createElement(window.EverafterLoading.BusyLabel, { busy: true }, "डेमो खुल रहा है\u2026") : 'डेमो देखिए'),
            TemplateCatalog.canCreate(template.id) && React.createElement(Button, { variant: "contained", onClick: onBuild, disabled: opening }, "डिज़ाइन पर्सनलाइज़ कीजिए")));
}
Object.assign(window, { Gallery, ShowcaseCard, galleryMatchesSearch, useCollectionFilters });
