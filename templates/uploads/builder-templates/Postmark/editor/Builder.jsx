(function () {
    function PostmarkFields({ model, section, field }) {
        const input = (part, key, label, options) => field(label, [part, key], { limit: model.schema[part][key], ...options });
        switch (section.id) {
            case 'opening':
                return React.createElement("p", { className: "keepsake-editor-empty" }, "In Layers, change the envelope title, opening prompt and postcard message. Choose Postcard illustration to replace the seaside scene or Couple portrait to add your photo.");
            case 'couple':
                return React.createElement(React.Fragment, null,
                    input('invite', 'coverLabel', 'Card heading'),
                    keepsakeFieldGroup('Couple’s names', React.createElement(React.Fragment, null,
                        input('couple', 'bride', 'Bride’s name'),
                        input('couple', 'groom', 'Groom’s name')), { columns: true }),
                    input('invite', 'greeting', 'Greeting'),
                    input('invite', 'text', 'Invitation wording'),
                    input('couple', 'ceremony', 'Occasion'),
                    input('invite', 'note', 'Short note (optional)', { placeholder: 'Sunset drinks by the sea' }));
            case 'date':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Engagement', React.createElement(React.Fragment, null,
                        input('couple', 'date', 'Date', { type: 'date' }),
                        input('couple', 'time', 'Start time', { type: 'time' })), { columns: true }),
                    input('couple', 'timezone', 'Time zone', { hint: 'Use the local time zone of the venue.' }));
            case 'venue':
                return React.createElement(React.Fragment, null,
                    input('venue', 'name', 'Venue name'),
                    input('venue', 'address', 'Address', { multiline: true, rows: 2 }),
                    input('venue', 'mapsLink', 'Map link (optional)', { type: 'url', placeholder: 'https://maps.google.com/…' }));
            default:
                return null;
        }
    }
    registerTemplateBuilder('postmark', WeddingKeepsakeBuilder, { SectionFields: PostmarkFields });
})();
