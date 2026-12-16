(function () {
    function SaveTheDateBuilder(props) {
        const model = window.SaveTheDateModel?.models?.[props.template?.id];
        if (!model)
            return React.createElement("main", { className: "section builder-load-state" },
                React.createElement("div", { className: "wrap" },
                    React.createElement("h1", null, "This Save the Date could not open"),
                    React.createElement("p", null, "Refresh the page and try again.")));
        return React.createElement(ApologyEditor, { ...props, model: model, mode: "save-the-date" });
    }
    function SaveTheDateFields({ section, field, draft }) {
        const reversed = draft?.presentation?.nameOrder?.reversed;
        switch (section.id) {
            case 'couple': return keepsakeFieldGroup('Names on the announcement', React.createElement(React.Fragment, null,
                field('First name', ['couple', reversed ? 'bride' : 'groom'], { limit: 80, placeholder: 'Your name' }),
                field('Second name', ['couple', reversed ? 'groom' : 'bride'], { limit: 80, placeholder: 'Your partner’s name' })), { columns: true });
            case 'date': return keepsakeFieldGroup('Calendar date', field('Wedding date', ['couple', 'date'], {
                type: 'date', hint: 'Guests can save this as an all-day event in their calendar.'
            }));
            case 'words': return React.createElement(React.Fragment, null,
                field('Invitation wording', ['quote'], { multiline: true, limit: 240, rows: 4 }),
                field('Closing note', ['footer'], { multiline: true, limit: 180, rows: 2 }));
            case 'style': return keepsakeFieldGroup('Letter details', React.createElement(React.Fragment, null,
                field('Between your names', ['separator'], { limit: 8, hint: 'For example: &, + or and.' }),
                field('Date ink colour', ['accentColor'], { type: 'color' })), { columns: true });
            case 'opening': return null;
            case 'photos': return null;
            default: return null;
        }
    }
    registerTemplateBuilder('save-the-date', SaveTheDateBuilder, { SectionFields: SaveTheDateFields });
})();
