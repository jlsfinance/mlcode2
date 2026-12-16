(function () {
    function PhuljhariFields({ model, section, field }) {
        const input = (part, key, label, options) => field(label, [part, key], { limit: model.schema[part][key], ...options });
        switch (section.id) {
            case 'opening':
                return React.createElement(React.Fragment, null,
                    input('invite', 'coverLabel', 'Opening title'),
                    input('invite', 'text', 'Sparkler message', { hint: 'This line appears when the sparkler completes the heart.' }),
                    React.createElement("p", { className: "keepsake-editor-empty" }, "In Layers, edit the opening prompt or choose Lake backdrop to change the view behind the sparkler."));
            case 'couple':
                return React.createElement(React.Fragment, null,
                    input('invite', 'greeting', 'Card heading'),
                    keepsakeFieldGroup('Couple’s names', React.createElement(React.Fragment, null,
                        input('couple', 'bride', 'Bride’s name'),
                        input('couple', 'groom', 'Groom’s name')), { columns: true }),
                    input('couple', 'ceremony', 'Occasion'),
                    input('invite', 'note', 'Short note (optional)', { placeholder: 'Dinner & dancing to follow' }),
                    React.createElement("p", { className: "keepsake-editor-empty" }, "To use your own photo, choose Couple portrait in Layers."));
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
    registerTemplateBuilder('phuljhari', WeddingKeepsakeBuilder, { SectionFields: PhuljhariFields });
})();
