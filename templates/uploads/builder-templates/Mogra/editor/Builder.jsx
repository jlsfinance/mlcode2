(function () {
    function MograFields(props) {
        const { model, section, draft, items, field, update, disabled, uploadScope } = props;
        const group = keepsakeFieldGroup;
        const pair = { columns: true };
        const input = (part, key, label, options) => field(label, [part, key], { limit: model.schema[part][key], ...options });
        const note = (part, key, label, options) => input(part, key, label, { multiline: true, ...options });
        const directions = { type: 'url', placeholder: 'https://maps.google.com/…' };
        const ceremony = () => group('Wedding details', React.createElement(React.Fragment, null,
            input('couple', 'date', 'Wedding date', { type: 'date' }),
            input('couple', 'time', 'Ceremony time', { type: 'time' }),
            input('couple', 'ceremony', 'Ceremony name', { hint: 'Shown on the wedding calendar entry.' }),
            input('couple', 'timezone', 'Time zone', { hint: 'Use the time zone at your venue for calendar downloads.' })), pair);
        switch (section.id) {
            case 'opening':
                return React.createElement(React.Fragment, null,
                    input('invite', 'coverLabel', 'Envelope heading'),
                    group('Ganesh blessing', React.createElement(React.Fragment, null,
                        input('invite', 'invocation', 'Invocation', { hint: 'Also shown on the family invitation.' }),
                        note('invite', 'blessing', 'Opening blessing', { rows: 2 }),
                        input('invite', 'openingLine', 'Line below the names'))));
            case 'couple':
                return React.createElement(React.Fragment, null,
                    group('Couple’s names', React.createElement(React.Fragment, null,
                        input('couple', 'bride', "Bride's name"),
                        input('couple', 'groom', "Groom's name")), pair),
                    input('couple', 'tagline', 'Portrait heading'),
                    group('Place on the portrait', React.createElement(React.Fragment, null,
                        input('venue', 'city', 'City'),
                        input('venue', 'state', 'State or region')), pair),
                    ceremony());
            case 'invite':
                return React.createElement(React.Fragment, null,
                    input('invite', 'invocation', 'Invocation', { hint: 'Also shown on the opening card.' }),
                    note('invite', 'text', 'Invitation wording'),
                    group('Bride’s family', React.createElement(React.Fragment, null,
                        input('invite', 'brideSurname', 'Bride’s surname'),
                        input('invite', 'brideFamily', 'Bride’s family', { placeholder: 'Daughter of…' }))),
                    group('Groom’s family', React.createElement(React.Fragment, null,
                        input('invite', 'groomSurname', 'Groom’s surname'),
                        input('invite', 'groomFamily', 'Groom’s family', { placeholder: 'Son of…' }))),
                    note('invite', 'note', 'Family sign-off'));
            case 'date':
                return ceremony();
            case 'events': {
                const artworks = { mehndi: 'Mehndi', sangeet: 'Sangeet', haldi: 'Haldi', wedding: 'Wedding' };
                const blank = () => {
                    const initial = model.defaults.events[draft.events.length % model.defaults.events.length];
                    return {
                        id: 'event-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)),
                        name: '', short: '', artwork: initial.artwork, date: '', time: '', venue: '', address: '',
                        mapsLink: '', desc: '', durationMinutes: '', dress: '', palette: '',
                        color1: initial.color1, color2: initial.color2, color3: initial.color3
                    };
                };
                return items('events', 'Celebration', model.listLimits.events, blank, (path, row) => {
                    const edit = (key, label, options) => field(label, [...path, key], { limit: model.eventFields[key], ...options });
                    const example = model.defaults.events.find(item => item.artwork === row.artwork) || model.defaults.events[0];
                    return React.createElement(React.Fragment, null,
                        edit('name', 'Celebration name', { placeholder: 'Mehndi, Haldi, Pheras…' }),
                        edit('short', 'Short name (optional)', { hint: 'Use a shorter name for the outfit guide and replies.' }),
                        React.createElement("label", { className: "builder-field ap-builder-field" },
                            React.createElement("span", null, "Celebration artwork"),
                            React.createElement("select", { disabled: disabled, value: row.artwork || 'mehndi', onChange: event => update([...path, 'artwork'], event.target.value) }, Object.entries(artworks).map(([id, label]) => React.createElement("option", { key: id, value: id }, label)))),
                        React.createElement(BuildPhotoField, { label: "Celebration photo", value: row.image || '', uploadScope: uploadScope, slotKey: row.id, allowImageLink: false, preserveTransparency: true, onChange: image => update(previous => ({
                                ...previous, events: previous.events.map(item => item.id === row.id ? { ...item, image } : item)
                            })) }),
                        React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" },
                            edit('date', 'Celebration date', { type: 'date' }),
                            edit('time', 'Celebration time', { type: 'time' })),
                        edit('durationMinutes', 'Calendar duration in minutes (optional)', { hint: 'Choose between 1 and 1440 minutes.' }),
                        edit('venue', 'Celebration venue'),
                        edit('address', 'Celebration address', { multiline: true }),
                        edit('mapsLink', 'Celebration directions link (optional)', directions),
                        edit('desc', 'Celebration details', { multiline: true }),
                        edit('dress', 'Dress guidance', { multiline: true }),
                        edit('palette', 'Colour names', { placeholder: 'Mint, peach & rani pink' }),
                        React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" }, [1, 2, 3].map(index => {
                            const key = 'color' + index;
                            return React.createElement("label", { className: "builder-field ap-builder-field", key: key },
                                React.createElement("span", null,
                                    "Outfit colour ",
                                    index),
                                React.createElement("input", { type: "color", disabled: disabled, value: row[key] || example[key], onChange: event => update([...path, key], event.target.value) }));
                        })));
                }, { title: 'Wedding celebrations', empty: 'Add the celebrations in the order guests should see them.' });
            }
            case 'photos':
                return React.createElement(React.Fragment, null,
                    input('album', 'kicker', 'Album overline'),
                    input('album', 'hint', 'Photo swipe instructions'));
            case 'details':
                return React.createElement(React.Fragment, null,
                    group('By day', React.createElement(React.Fragment, null,
                        input('details', 'dayLabel', 'Day heading'),
                        note('details', 'dayNote', 'Day dress code'))),
                    group('After dusk', React.createElement(React.Fragment, null,
                        input('details', 'eveningLabel', 'Evening heading'),
                        note('details', 'eveningNote', 'Evening dress code'))),
                    group('Footwear', React.createElement(React.Fragment, null,
                        input('details', 'footwearLabel', 'Footwear heading'),
                        note('details', 'footwearNote', 'Footwear advice'))),
                    group('Arrival', React.createElement(React.Fragment, null,
                        input('details', 'arrivalLabel', 'Arrival heading'),
                        note('details', 'arrivalNote', 'Arrival advice', { hint: 'Leave blank to use your wedding date and ceremony time.' }))));
            case 'venue':
                return React.createElement(React.Fragment, null,
                    input('venue', 'heading', 'Venue heading'),
                    input('venue', 'name', 'Venue name'),
                    input('venue', 'area', 'Neighbourhood or landmark'),
                    group('Place on the portrait', React.createElement(React.Fragment, null,
                        input('venue', 'city', 'City'),
                        input('venue', 'state', 'State or region')), pair),
                    note('venue', 'address', 'Venue address'),
                    input('venue', 'mapsLink', 'Directions link (optional)', directions),
                    note('venue', 'note', 'Venue note'));
            case 'closing':
                return React.createElement(React.Fragment, null,
                    note('closing', 'line', 'Closing note'),
                    input('closing', 'invocation', 'Closing blessing'));
            default:
                return WeddingKeepsakeFields(props);
        }
    }
    registerTemplateBuilder('mogra', WeddingKeepsakeBuilder, { SectionFields: MograFields });
})();
