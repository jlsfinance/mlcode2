(function () {
    function RoyalGatewayBuilder(props) {
        const model = window.RoyalGatewayModel?.models?.[props.template?.id];
        if (!model)
            return React.createElement("main", { className: "section" },
                React.createElement("h1", null, "This invitation could not open"),
                React.createElement("p", null, "Please refresh and try again."));
        return React.createElement(ApologyEditor, { ...props, model: model, mode: "royal" });
    }
    function RoyalGatewayFields({ model, section, draft, field, update, disabled }) {
        const contract = window.RoyalGatewayModel;
        const Action = window.EverafterWeddingStudio?.Button || 'button';
        const labels = { groom: 'Groom’s name', bride: 'Bride’s name', groomFull: 'Groom’s full name', brideFull: 'Bride’s full name', groomFamily: 'Groom’s family line', brideFamily: 'Bride’s family line', date: 'Date', time: 'Time', timezone: 'Time zone', hashtag: 'Wedding hashtag', venueSummary: 'Main venue (date plaque)', mapsLink: 'Directions link', desc: 'Invitation note', dress: 'Dress guidance', group: 'Family group heading', phone: 'Phone (with country code)', whatsapp: 'WhatsApp (with country code)' };
        const fields = (schema, path = []) => Object.entries(schema).filter(([key]) => key !== 'id' && key !== 'show').map(([key, max]) => field(labels[key] || key.replace(/([A-Z])/g, ' $1').replace(/^./, c => c.toUpperCase()), [...path, key], { limit: max, type: (key === 'date' && path[0] !== 'story') || key === 'deadline' ? 'date' : key === 'time' && path[0] === 'couple' ? 'time' : key === 'mapsLink' ? 'url' : key === 'phone' || key === 'whatsapp' ? 'tel' : 'text', multiline: max >= 300, rows: 3 }));
        const collections = {
            events: ['Celebrations', 'ceremony', 'Add a ceremony with its date, venue and directions.'],
            story: ['Story moments', 'story moment', 'Add a milestone to build the story timeline.'],
            families: ['Family members', 'family member', 'Add relatives and group them using matching family headings.'],
            venues: ['Venues', 'venue', 'Add a venue and link it to the ceremony held there.'],
            wishes: ['Public wishes', 'wish', 'Add a message and its sender to the wishes wall.'],
            contacts: ['Guest contacts', 'contact', 'Add a phone or WhatsApp number guests can use for questions.']
        };
        const list = key => {
            const rows = draft[key] || [], schema = contract.lists[key];
            const [title, item, empty] = collections[key];
            const move = (index, delta) => {
                const next = rows.slice();
                [next[index], next[index + delta]] = [next[index + delta], next[index]];
                update([key], next);
            };
            const add = () => update([key], [...rows, Object.fromEntries(Object.keys(schema.fields).map(name => [name, name === 'id' ? key + '-' + crypto.randomUUID() : '']))]);
            return React.createElement("section", { className: "keepsake-editor-list" },
                React.createElement("div", { className: "keepsake-field-heading" },
                    React.createElement("h4", null, title),
                    React.createElement("small", null,
                        rows.length,
                        " of ",
                        schema.max)),
                !rows.length && React.createElement("p", { className: "keepsake-editor-empty" }, empty),
                rows.map((row, index) => React.createElement("section", { className: "keepsake-editor-item", key: row.id || index },
                    React.createElement("div", { className: "keepsake-editor-item-heading" },
                        React.createElement("h5", null, row.name || row.title || ('New ' + item)),
                        React.createElement("div", null,
                            rows.length > 1 && [-1, 1].map(delta => React.createElement(Action, { key: delta, type: "button", disabled: disabled || index + delta < 0 || index + delta >= rows.length, "aria-label": 'Move ' + item + ' ' + (index + 1) + (delta < 0 ? ' earlier' : ' later'), onClick: () => move(index, delta) }, delta < 0 ? 'Move up' : 'Move down')),
                            React.createElement(Action, { type: "button", "aria-label": 'Remove ' + item + ' ' + (index + 1), disabled: disabled, onClick: () => update([key], rows.filter((_, i) => i !== index)) }, "Remove"))),
                    React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" }, fields(schema.fields, [key, index])))),
                React.createElement(Action, { className: "btn btn-secondary keepsake-add-entry", type: "button", disabled: disabled || rows.length >= schema.max, onClick: add },
                    "Add ",
                    item));
        };
        const celebrationWording = {
            eventsEyebrow: ['celebrations-eyebrow', 'Celebrations introduction'],
            eventsTitle: ['celebrations-heading', 'Celebrations heading']
        };
        const wording = section.id === 'events'
            ? Object.entries(celebrationWording).map(([key, [slot, label]]) => {
                const path = Object.hasOwn(draft.presentation?.[slot] || {}, 'text') ? ['presentation', slot, 'text'] : ['copy', key];
                return field(label, path, { limit: 240 });
            })
            : fields(Object.fromEntries((section.copyKeys || []).map(key => [key, 240])), ['copy']);
        const headings = wording.length ? keepsakeFieldGroup('Section wording', wording) : null;
        if (section.id === 'opening')
            return keepsakeFieldGroup('Gateway wording', wording, { hint: 'Set gateway-only names in Customize text & photos. The first-page names are used by default.' });
        if (section.id === 'hero')
            return React.createElement(React.Fragment, null,
                keepsakeFieldGroup('Couple’s names', fields({ groom: 80, bride: 80 }, ['couple']), { columns: true }),
                headings);
        if (section.id === 'date')
            return keepsakeFieldGroup('Date and venue', fields({ date: 10, time: 5, timezone: 80, venueSummary: 180 }, ['couple']), { columns: true });
        if (section.id === 'closing')
            return keepsakeFieldGroup('Farewell', React.createElement(React.Fragment, null,
                fields(contract.groups.closing, ['closing']),
                fields({ hashtag: 100 }, ['couple'])));
        if (section.id === 'couple')
            return React.createElement(React.Fragment, null,
                keepsakeFieldGroup('Introductions', fields({ groomFull: 120, brideFull: 120, groomFamily: 240, brideFamily: 240 }, ['couple']), { columns: true }),
                headings);
        if (contract.lists[section.id])
            return React.createElement(React.Fragment, null,
                list(section.id),
                headings);
        return React.createElement(React.Fragment, null,
            contract.groups[section.id] && keepsakeFieldGroup(section.id === 'rsvp' ? 'Reply settings' : 'Invitation message', fields(contract.groups[section.id], [section.id])),
            headings);
    }
    function RoyalGatewayPhotoPlacement({ draft, index, update }) {
        const roles = [['gallery', 'Royal Gallery'], ['groom', 'Groom portrait'], ['bride', 'Bride portrait'], ...(draft.families || []).map(f => ['family:' + f.id, (f.name || 'Family member') + ' — ' + (f.relation || 'portrait')])];
        return React.createElement("label", { className: "builder-field" },
            React.createElement("span", null, "Photo placement"),
            React.createElement("select", { "aria-label": 'Photo ' + (index + 1) + ' placement', value: draft.photos[index].role || 'gallery', onChange: e => update(['photos', index, 'role'], e.target.value) }, roles.map(([value, label]) => React.createElement("option", { key: value, value: value }, label))));
    }
    registerTemplateBuilder('royal-gateway', RoyalGatewayBuilder, {
        SectionFields: RoyalGatewayFields, PhotoPlacement: RoyalGatewayPhotoPlacement,
    });
})();
