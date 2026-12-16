(function () {
    function PankhiFields(props) {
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
                return React.createElement("p", { className: "keepsake-editor-empty" }, "Drag the gold loop or tap it to reveal your portrait. Edit names and dates under Names and portrait, and the city under Venue and directions. Use Layers to style the lettering.");
            case 'couple':
                return React.createElement(React.Fragment, null,
                    group('Couple’s names', React.createElement(React.Fragment, null,
                        input('couple', 'bride', "Bride's name"),
                        input('couple', 'groom', "Groom's name")), pair),
                    input('invite', 'blessing', 'Portrait blessing'),
                    group('Wedding details', React.createElement(React.Fragment, null,
                        input('couple', 'date', 'Wedding date', { type: 'date' }),
                        input('couple', 'time', 'Ceremony time', time),
                        input('couple', 'ceremony', 'Ceremony name', { placeholder: 'Anand Karaj' }),
                        input('couple', 'timezone', 'Time zone', { hint: 'Used for the countdown and calendar downloads.' })), pair));
            case 'invite':
                return React.createElement(React.Fragment, null,
                    group('Family invitation', React.createElement(React.Fragment, null,
                        note('invite', 'text', 'Invitation wording'),
                        input('couple', 'ceremony', 'Ceremony name'),
                        input('invite', 'ending', 'After the ceremony name'),
                        note('invite', 'note', 'Family message'))),
                    group('Bride’s family', React.createElement(React.Fragment, null,
                        input('invite', 'brideSurname', 'Bride’s surname'),
                        input('invite', 'brideKinship', 'Bride’s family label'),
                        input('invite', 'brideFamily', 'Bride’s family'),
                        input('invite', 'brideParent2', 'Bride’s second parent'))),
                    group('Groom’s family', React.createElement(React.Fragment, null,
                        input('invite', 'groomSurname', 'Groom’s surname'),
                        input('invite', 'groomKinship', 'Groom’s family label'),
                        input('invite', 'groomFamily', 'Groom’s family'),
                        input('invite', 'groomParent2', 'Groom’s second parent'))));
            case 'events': {
                const artwork = { mehndi: 'Mehndi', jaggo: 'Jaggo', anand: 'Anand Karaj', reception: 'Reception' };
                const blank = () => ({
                    id: 'event-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)),
                    name: '', artwork: Object.keys(artwork)[draft.events.length % 4], date: '', time: '', venue: '',
                    address: '', mapsLink: '', desc: '', dress: '', durationMinutes: ''
                });
                return React.createElement(React.Fragment, null,
                    note('details', 'programmeNote', 'Programme note'),
                    items('events', 'Celebration', model.listLimits.events, blank, (path, row) => {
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
                    }, { title: 'Wedding celebrations', empty: 'Add the celebrations in the order guests should see them.' }));
            }
            case 'details':
                return React.createElement(React.Fragment, null,
                    group('What to wear', React.createElement(React.Fragment, null,
                        note('details', 'attire', 'Day dress code'),
                        note('details', 'eveningAttire', 'Evening dress code'),
                        note('details', 'stay', 'Guest guidance'))),
                    ['day', 'night'].map(period => {
                        const label = period === 'day' ? 'Day' : 'Evening';
                        return React.createElement(React.Fragment, { key: period }, group(label + ' colours', [1, 2, 3].map(index => {
                            const key = period + 'Color' + index;
                            return React.createElement("label", { key: key, className: "builder-field ap-builder-field" },
                                React.createElement("span", null,
                                    label,
                                    " ",
                                    ['silk', 'print', 'fringe'][index - 1]),
                                React.createElement("input", { type: "color", disabled: disabled, value: draft.details[key] || model.defaults.details[key], onChange: event => update(['details', key], event.target.value) }));
                        }), pair));
                    }));
            case 'venue':
                return group('Wedding venue', React.createElement(React.Fragment, null,
                    input('venue', 'name', 'Venue name'),
                    input('venue', 'city', 'City'),
                    input('venue', 'state', 'State or region'),
                    note('venue', 'address', 'Venue address'),
                    input('venue', 'mapsLink', 'Directions link (optional)', directions),
                    note('venue', 'note', 'Venue note')), pair);
            case 'closing':
                return React.createElement(React.Fragment, null,
                    note('closing', 'line', 'Closing note'),
                    input('closing', 'signoff', 'Family note (farewell only)', {
                        multiline: true, placeholder: 'Leave blank to show the venue city'
                    }));
            default:
                return WeddingKeepsakeFields(props);
        }
    }
    registerTemplateBuilder('pankhi', WeddingKeepsakeBuilder, { SectionFields: PankhiFields });
})();
