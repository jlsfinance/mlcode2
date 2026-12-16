(function () {
    function PatangFields(props) {
        const { section, model, draft, field, items, update, disabled, uploadScope } = props;
        const group = keepsakeFieldGroup;
        const pair = { columns: true };
        function input(group, key, label, options = {}) {
            return field(label, [group, key], { limit: model.schema[group][key], ...options });
        }
        const note = (group, key, label) => input(group, key, label, { multiline: true });
        const time = { type: 'time' };
        const directions = { type: 'url', placeholder: 'https://maps.google.com/…' };
        switch (section.id) {
            case 'opening':
                return React.createElement("p", { className: "keepsake-editor-empty" }, "Select Let it fly to reveal your rooftop portrait. Change the names and date under Names and portrait, and the city under Venues. Use Layers to style the lettering.");
            case 'couple':
                return React.createElement(React.Fragment, null,
                    group('Couple’s names', React.createElement(React.Fragment, null,
                        input('couple', 'bride', "Bride's name"),
                        input('couple', 'groom', "Groom's name")), pair),
                    group('Wedding details', React.createElement(React.Fragment, null,
                        input('couple', 'date', 'Wedding date', { type: 'date' }),
                        input('couple', 'time', 'Ceremony time', time),
                        input('couple', 'ceremony', 'Ceremony name', { placeholder: 'Anand Karaj' }),
                        input('couple', 'timezone', 'Time zone', { hint: 'Used for calendar downloads.' })), pair));
            case 'invite':
                return React.createElement(React.Fragment, null,
                    group('Family invitation', React.createElement(React.Fragment, null,
                        input('invite', 'blessing', 'Letter greeting'),
                        note('invite', 'text', 'Invitation wording'))),
                    group('Family names', React.createElement(React.Fragment, null,
                        input('invite', 'brideSurname', 'Bride’s surname'),
                        input('invite', 'groomSurname', 'Groom’s surname'),
                        note('invite', 'brideFamily', 'Bride’s family'),
                        note('invite', 'groomFamily', 'Groom’s family')), pair));
            case 'events': {
                const artwork = { mehndi: 'Mehndi', jaggo: 'Jaggo', anand: 'Anand Karaj', reception: 'Reception' };
                const blank = () => ({
                    id: 'event-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)),
                    name: '', artwork: Object.keys(artwork)[draft.events.length % 4], date: '', time: '', venue: '',
                    address: '', mapsLink: '', desc: '', dress: '', durationMinutes: ''
                });
                return items('events', 'Celebration', model.listLimits.events, blank, (path, row) => {
                    const edit = (key, label, options) => field(label, [...path, key], { limit: model.eventFields[key], ...options });
                    return React.createElement(React.Fragment, null,
                        edit('name', 'Celebration name', { placeholder: 'Mehndi, Jaggo, Anand Karaj…' }),
                        React.createElement("label", { className: "builder-field ap-builder-field" },
                            React.createElement("span", null, "Celebration artwork"),
                            React.createElement("select", { disabled: disabled, value: row.artwork || 'mehndi', onChange: event => update([...path, 'artwork'], event.target.value) }, Object.entries(artwork).map(([key, title]) => React.createElement("option", { key: key, value: key }, title)))),
                        React.createElement(BuildPhotoField, { label: "Celebration photo", value: row.image || '', uploadScope: uploadScope, slotKey: row.id, allowImageLink: false, preserveTransparency: true, onChange: image => update(previous => ({
                                ...previous, events: previous.events.map(item => item.id === row.id ? { ...item, image } : item)
                            })) }),
                        React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" },
                            edit('date', 'Celebration date', { type: 'date' }),
                            edit('time', 'Celebration time', time)),
                        edit('durationMinutes', 'Calendar duration in minutes (optional)'),
                        edit('venue', 'Celebration venue'),
                        edit('address', 'Celebration address', { multiline: true }),
                        edit('mapsLink', 'Celebration directions link (optional)', directions),
                        edit('desc', 'Celebration details', { multiline: true }),
                        edit('dress', 'Dress guidance', { multiline: true }));
                }, { title: 'Wedding celebrations', empty: 'Add the celebrations in the order guests should see them.' });
            }
            case 'details':
                return React.createElement(React.Fragment, null,
                    group('What to wear', React.createElement(React.Fragment, null,
                        note('details', 'attire', 'Day dress code'),
                        note('details', 'eveningAttire', 'Evening dress code'),
                        note('details', 'stay', 'At the Gurdwara'))),
                    ['day', 'night'].map(period => {
                        const label = period === 'day' ? 'Day' : 'Evening';
                        return React.createElement(React.Fragment, { key: period }, group(label + ' colours', [1, 2, 3].map(index => {
                            const key = period + 'Color' + index;
                            return React.createElement("label", { key: key, className: "builder-field ap-builder-field" },
                                React.createElement("span", null,
                                    label,
                                    " colour ",
                                    index),
                                React.createElement("input", { type: "color", disabled: disabled, value: draft.details[key] || model.defaults.details[key], onChange: event => update(['details', key], event.target.value) }));
                        }), pair));
                    }));
            case 'venue':
                return React.createElement(React.Fragment, null,
                    group('First gathering (optional)', React.createElement(React.Fragment, null,
                        input('prelude', 'name', 'First venue name'),
                        input('prelude', 'ceremony', 'First celebration'),
                        note('prelude', 'address', 'First address'),
                        input('prelude', 'hours', 'First hours', { hint: 'Leave blank to use the schedule.' }),
                        input('prelude', 'mapsLink', 'First directions link', directions)), pair),
                    group('Wedding venue', React.createElement(React.Fragment, null,
                        input('venue', 'name', 'Venue name'),
                        input('venue', 'city', 'City'),
                        input('venue', 'state', 'State or region'),
                        note('venue', 'address', 'Venue address'),
                        input('venue', 'hours', 'Wedding hours', { hint: 'Leave blank to use the schedule.' }),
                        input('venue', 'mapsLink', 'Directions link (optional)', directions),
                        note('venue', 'note', 'Venue note')), pair),
                    group('Evening venue (optional)', React.createElement(React.Fragment, null,
                        input('evening', 'name', 'Evening venue name'),
                        input('evening', 'ceremony', 'Evening celebration'),
                        note('evening', 'address', 'Evening address'),
                        input('evening', 'hours', 'Evening hours', { hint: 'Leave blank to use the schedule.' }),
                        input('evening', 'mapsLink', 'Evening directions link', directions)), pair));
            default:
                return WeddingKeepsakeFields(props);
        }
    }
    registerTemplateBuilder('patang', WeddingKeepsakeBuilder, { SectionFields: PatangFields });
})();
