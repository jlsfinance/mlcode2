(function () {
    function KaleeraFields(props) {
        const { model, section, draft, items, field, update, disabled } = props;
        const group = keepsakeFieldGroup;
        const pair = { columns: true };
        const input = (part, key, label, options) => field(label, [part, key], { limit: model.schema[part][key], ...options });
        const note = (part, key, label, options) => input(part, key, label, { multiline: true, ...options });
        const directions = { type: 'url', placeholder: 'https://maps.google.com/…' };
        const dateFields = () => group('Wedding details', React.createElement(React.Fragment, null,
            input('couple', 'date', 'Wedding date', { type: 'date' }),
            input('couple', 'time', 'Ceremony time', { type: 'time' }),
            input('couple', 'ceremony', 'Ceremony name', { hint: 'Shown on the wedding calendar entry.' }),
            input('couple', 'timezone', 'Time zone', { hint: 'Use the local time zone of your venue.' })), pair);
        switch (section.id) {
            case 'opening':
                return input('invite', 'coverLabel', 'Cover heading', {
                    hint: 'Edit your names and city in Names and portrait. Change the swing prompt in Layers.'
                });
            case 'couple':
                return React.createElement(React.Fragment, null,
                    group('Couple’s names', React.createElement(React.Fragment, null,
                        input('couple', 'bride', "Bride's name"),
                        input('couple', 'groom', "Groom's name")), pair),
                    input('invite', 'invocation', 'Ganesh blessing'),
                    input('venue', 'city', 'City'),
                    dateFields());
            case 'invite':
                return React.createElement(React.Fragment, null,
                    input('invite', 'greeting', 'Greeting'),
                    note('invite', 'text', 'Invitation wording'),
                    group('Bride’s family', React.createElement(React.Fragment, null,
                        input('invite', 'brideSurname', 'Bride’s surname'),
                        input('invite', 'brideKinship', 'Bride’s family label', { placeholder: 'Daughter of' }),
                        note('invite', 'brideFamily', 'Bride’s family', { rows: 2 }))),
                    group('Groom’s family', React.createElement(React.Fragment, null,
                        input('invite', 'groomSurname', 'Groom’s surname'),
                        input('invite', 'groomKinship', 'Groom’s family label', { placeholder: 'Son of' }),
                        note('invite', 'groomFamily', 'Groom’s family', { rows: 2 }))),
                    input('invite', 'signoff', 'Closing words'),
                    note('invite', 'note', 'Family signature', { rows: 2 }));
            case 'date':
                return dateFields();
            case 'events': {
                const artwork = Object.entries(window.EverafterEditorFlow.definition(model.id).ui.jewelIcons);
                const motif = position => artwork[position % artwork.length][0];
                const blank = () => ({
                    id: 'event-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)),
                    name: '', artwork: motif(draft.events.length), date: '', time: '', durationMinutes: '',
                    venue: '', address: '', mapsLink: '', desc: '', dress: ''
                });
                return items('events', 'Celebration', model.listLimits.events, blank, (path, row, index) => {
                    const edit = (key, label, options) => field(label, [...path, key], { limit: model.eventFields[key], ...options });
                    return React.createElement(React.Fragment, null,
                        edit('name', 'Celebration name', { placeholder: 'Mehndi, Sangeet, Haldi, Pheras…' }),
                        React.createElement("label", { className: "builder-field ap-builder-field" },
                            React.createElement("span", null, "Celebration motif"),
                            React.createElement("select", { disabled: disabled, value: row.artwork || motif(index), onChange: e => update([...path, 'artwork'], e.target.value) }, artwork.map(([id, label]) => React.createElement("option", { key: id, value: id }, label)))),
                        React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" },
                            edit('date', 'Celebration date', { type: 'date' }),
                            edit('time', 'Celebration time', { type: 'time' })),
                        edit('durationMinutes', 'Calendar duration in minutes (optional)', { hint: 'Choose between 1 and 1440 minutes.' }),
                        edit('venue', 'Celebration venue'),
                        edit('address', 'Celebration address', { multiline: true }),
                        edit('mapsLink', 'Celebration directions link (optional)', directions),
                        edit('desc', 'Celebration details', { multiline: true }),
                        edit('dress', 'Dress guidance', { multiline: true }));
                }, { title: 'Wedding celebrations', empty: 'Add celebrations in the order your guests should see them.' });
            }
            case 'details':
                return React.createElement(React.Fragment, null,
                    group('Wedding colours', [1, 2, 3, 4, 5].map(index => {
                        const key = 'color' + index;
                        return React.createElement("label", { className: "builder-field ap-builder-field", key: key },
                            React.createElement("span", null,
                                "Colour ",
                                index),
                            React.createElement("input", { type: "color", disabled: disabled, value: draft.details[key] || model.defaults.details[key], onChange: event => update(['details', key], event.target.value) }));
                    }), pair),
                    group('By day', React.createElement(React.Fragment, null,
                        input('details', 'dayLabel', 'Day heading'),
                        note('details', 'dayNote', 'Day dress code'))),
                    group('By night', React.createElement(React.Fragment, null,
                        input('details', 'eveningLabel', 'Evening heading'),
                        note('details', 'eveningNote', 'Evening dress code'))));
            case 'venue':
                return React.createElement(React.Fragment, null,
                    input('venue', 'heading', 'Words before the city'),
                    input('venue', 'city', 'City'),
                    input('venue', 'name', 'Venue name'),
                    note('venue', 'address', 'Venue address'),
                    input('venue', 'mapsLink', 'Directions link (optional)', directions),
                    note('venue', 'note', 'Arrival note', { hint: 'Tell guests which entrance to use and when to arrive.' }));
            case 'closing':
                return note('closing', 'line', 'Closing note');
            default:
                return WeddingKeepsakeFields(props);
        }
    }
    registerTemplateBuilder('kaleera', WeddingKeepsakeBuilder, { SectionFields: KaleeraFields });
})();
