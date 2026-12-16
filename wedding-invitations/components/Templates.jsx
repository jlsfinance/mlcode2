const TEMPLATE_LIBRARY = TemplateCatalog.all;
const TEMPLATE_CATEGORIES = TemplateCatalog.categories;
function templateCategoryIds(tpl) {
    return Array.isArray(tpl?.categories) && tpl.categories.length ? tpl.categories : ["shaadi"];
}
function templateMatchesCategory(tpl, categoryId) {
    const category = TemplateCatalog.normalizeCategoryId(categoryId);
    return category === "all" || templateCategoryIds(tpl).includes(category);
}
function getTemplateCategory(categoryId) {
    const category = TemplateCatalog.normalizeCategoryId(categoryId);
    return TEMPLATE_CATEGORIES.find(cat => cat.id === category) || TEMPLATE_CATEGORIES[0];
}
function templateMatchesCommunity(template, community) {
    const id = TemplateCatalog.normalizeCommunityId(community);
    return id === 'all' || template.community === id;
}
function TemplateCommunityFilter({ value, onChange }) {
    return React.createElement("label", { className: "template-community-filter" },
        React.createElement("span", null, "Wedding community"),
        React.createElement("select", { value: value, onChange: event => onChange(event.target.value) },
            React.createElement("option", { value: "all" }, "All communities"),
            TemplateCatalog.communities.map(community => React.createElement("option", { key: community.id, value: community.id }, community.label))));
}
function TemplateCategoryTabs({ active = "all", onChange, templates = TEMPLATE_LIBRARY }) {
    const available = TEMPLATE_CATEGORIES.filter(cat => cat.id === 'all' || templates.some(tpl => templateMatchesCategory(tpl, cat.id)));
    const selectedCategory = TemplateCatalog.normalizeCategoryId(active);
    return (React.createElement("div", { className: "template-category-wrap", "aria-label": "Template categories" },
        React.createElement("div", { className: "template-category-scroll", role: "group", "aria-label": "Filter template designs" }, available.map((cat) => {
            const selected = selectedCategory === cat.id;
            return (React.createElement("button", { key: cat.id, type: "button", className: "template-category-pill" + (selected ? " is-active" : ""), "aria-pressed": selected, onClick: () => onChange && onChange(cat.id) }, cat.label));
        })),
        React.createElement("div", { className: "template-category-note" },
            "Make it yours with ",
            React.createElement("span", null, "Your words"),
            React.createElement("span", null, "Photographs"),
            React.createElement("span", null, "A shareable link"),
            React.createElement("span", null, "Dashboard"))));
}
function TemplateCategoryEmpty({ category }) {
    const cat = category || TEMPLATE_CATEGORIES[0];
    return (React.createElement("div", { className: "template-category-empty" },
        React.createElement("h3", null, cat.label),
        React.createElement("p", null, "No designs are available in this category. Choose All designs to explore the collection.")));
}
Object.assign(window, {
    TEMPLATE_LIBRARY,
    TEMPLATE_CATEGORIES,
    templateMatchesCategory,
    templateMatchesCommunity,
    getTemplateCategory,
    TemplateCommunityFilter,
    TemplateCategoryTabs,
    TemplateCategoryEmpty,
});
