function WeddingKeepsakeBuilder(props) {
    const model = window.WeddingKeepsakeModel?.models?.[props.template?.id];
    if (!model)
        return React.createElement("main", { className: "section builder-load-state" },
            React.createElement("div", { className: "wrap" },
                React.createElement("h1", null, "This invitation could not open"),
                React.createElement("p", null, "Refresh the page and try again.")));
    return React.createElement(ApologyEditor, { ...props, model: model, mode: "wedding" });
}
function WeddingKeepsakeFields({ model, section, draft, field, update, disabled, uploadScope, CustomFields }) {
    const text = (label, path, options = {}) => field(label, path.split('.'), options);
    const paragraph = (label, path, limit = 2000, hint = '') => text(label, path, { multiline: true, limit, hint, rows: 4 });
    const Action = window.EverafterWeddingStudio?.Button || 'button';
    const design = window.EverafterEditorFlow.definition(model.id)?.ui || {};
    const punjabi = design.punjabiCeremonyNames;
    const items = (path, label, limit, blank, render, { title, empty, includes }) => {
        const keys = path.split('.');
        const allRows = keys.reduce((value, key) => value?.[key], draft) || [];
        const positions = includes ? allRows.flatMap((row, index) => includes(row) ? [index] : []) : null;
        const rows = positions ? positions.map(index => allRows[index]) : allRows;
        const replaceRows = next => {
            if (!includes) {
                update(keys, next);
                return;
            }
            const remaining = next.slice();
            const merged = allRows.flatMap(row => !includes(row) ? [row] : remaining.length ? [remaining.shift()] : []);
            update(keys, [...merged, ...remaining]);
        };
        const remove = index => replaceRows(rows.filter((_, position) => position !== index));
        const move = (index, delta) => {
            const next = rows.slice();
            [next[index], next[index + delta]] = [next[index + delta], next[index]];
            replaceRows(next);
        };
        return React.createElement("section", { className: "keepsake-editor-list" },
            React.createElement("div", { className: "keepsake-field-heading" },
                React.createElement("h4", null, title),
                React.createElement("small", null,
                    rows.length,
                    " of ",
                    limit)),
            rows.length === 0 && React.createElement("p", { className: "keepsake-editor-empty" }, empty),
            rows.map((row, index) => React.createElement("section", { className: "keepsake-editor-item", key: row.id || index, "aria-label": label + ' ' + (index + 1) },
                React.createElement("div", { className: "keepsake-editor-item-heading" },
                    React.createElement("h5", null, row.name || row.title || (label + ' ' + (index + 1))),
                    React.createElement("div", null,
                        rows.length > 1 && React.createElement(React.Fragment, null,
                            React.createElement(Action, { type: "button", disabled: disabled || index === 0, onClick: () => move(index, -1), "aria-label": 'Move ' + label.toLowerCase() + ' ' + (index + 1) + ' earlier' }, "Move up"),
                            React.createElement(Action, { type: "button", disabled: disabled || index === rows.length - 1, onClick: () => move(index, 1), "aria-label": 'Move ' + label.toLowerCase() + ' ' + (index + 1) + ' later' }, "Move down")),
                        React.createElement(Action, { type: "button", disabled: disabled, onClick: () => remove(index), "aria-label": 'Remove ' + label.toLowerCase() + ' ' + (index + 1) }, "Remove"))),
                render(keys.concat(positions?.[index] ?? index), row, index))),
            React.createElement(Action, { className: "btn btn-secondary keepsake-add-entry", type: "button", disabled: disabled || rows.length >= limit, onClick: () => replaceRows([...rows, blank()]) },
                "Add ",
                label.toLowerCase()));
    };
    if (CustomFields)
        return React.createElement(CustomFields, { model, section, draft, field, update, disabled, items, uploadScope });
    const invitationWording = () => keepsakeFieldGroup('Invitation message', React.createElement(React.Fragment, null,
        text('Opening blessing', 'invite.blessing', { limit: 240, placeholder: 'Together with our families' }),
        paragraph('Invitation wording', 'invite.text')));
    switch (section.id) {
        case 'opening':
            return model.schema.couple.crestInitials ? keepsakeFieldGroup('Medallion engraving', text('Opening medallion initials (optional)', 'couple.crestInitials', { limit: 12, hint: 'Leave blank to use initials from your names.' })) : null;
        case 'photos': return null;
        case 'portraits': return null;
        case 'blessing': return invitationWording();
        case 'couple':
            return React.createElement(React.Fragment, null,
                keepsakeFieldGroup('Couple’s names', React.createElement(React.Fragment, null,
                    text("Bride's name", 'couple.bride', { limit: 80, placeholder: 'Bride’s name' }),
                    text("Groom's name", 'couple.groom', { limit: 80, placeholder: 'Groom’s name' }),
                    model.schema.couple.brideFullName && text("Bride's formal name (optional)", 'couple.brideFullName', { limit: 100 }),
                    model.schema.couple.groomFullName && text("Groom's formal name (optional)", 'couple.groomFullName', { limit: 100 })), { columns: true }),
                keepsakeFieldGroup('First-page details', React.createElement(React.Fragment, null,
                    text('Wedding date', 'couple.date', { type: 'date' }),
                    text('Ceremony time', 'couple.time', { type: 'time' }),
                    text('Time zone', 'couple.timezone', { limit: 80, placeholder: 'Asia/Kolkata', hint: 'Used for the countdown and calendar.' }),
                    model.schema.couple.ceremony && text('Ceremony name', 'couple.ceremony', { limit: model.schema.couple.ceremony, placeholder: 'Anand Karaj' }),
                    model.schema.couple.hashtag && text('Wedding hashtag (optional)', 'couple.hashtag', { limit: 100, placeholder: '#YourWedding' }),
                    design.invitationLinkText && text('Invitation link text', 'couple.invitationLabel', { limit: 180, placeholder: 'Our wedding invitation' })), { columns: true }));
        case 'date':
            return keepsakeFieldGroup('Countdown settings', React.createElement(React.Fragment, null,
                text('Wedding date', 'couple.date', { type: 'date' }),
                text('Ceremony time', 'couple.time', { type: 'time' }),
                text('Time zone', 'couple.timezone', { limit: 80, placeholder: 'Asia/Kolkata', hint: 'Use the time zone at your venue.' })), { columns: true });
        case 'welcome':
            return keepsakeFieldGroup('Welcome message', React.createElement(React.Fragment, null,
                text('Welcome heading', 'welcome.title', { limit: 180 }),
                paragraph('Welcome wording', 'welcome.text')));
        case 'blessings':
            return keepsakeFieldGroup('Wedding blessings', React.createElement(React.Fragment, null,
                text('Invocation', 'blessings.invocation', { limit: 240 }),
                paragraph('Wedding blessing wording', 'blessings.text')));
        case 'invite':
            return React.createElement(React.Fragment, null,
                !punjabi && invitationWording(),
                keepsakeFieldGroup('Family names', React.createElement(React.Fragment, null,
                    model.schema.invite.brideSurname && text('Bride’s surname on the family invitation (optional)', 'invite.brideSurname', { limit: model.schema.invite.brideSurname }),
                    model.schema.invite.groomSurname && text('Groom’s surname on the family invitation (optional)', 'invite.groomSurname', { limit: model.schema.invite.groomSurname }),
                    text('Bride’s family', 'invite.brideFamily', { limit: 240 }),
                    text('Groom’s family', 'invite.groomFamily', { limit: 240 })), { columns: true }));
        case 'venue':
            return React.createElement(React.Fragment, null,
                keepsakeFieldGroup('Location and directions', React.createElement(React.Fragment, null,
                    text('Venue name', 'venue.name', { limit: 180 }),
                    model.schema.venue.city && text('City / region', 'venue.city', { limit: 180 }),
                    paragraph('Venue address', 'venue.address', 500),
                    text('Directions link (optional)', 'venue.mapsLink', { type: 'url', limit: 2000, placeholder: 'https://maps.google.com/…' })), { columns: true }),
                (model.schema.venue.note || model.schema.venue.illustrationCaption) && keepsakeFieldGroup('Venue presentation', React.createElement(React.Fragment, null,
                    model.schema.venue.arrivalTime && text('Arrival time', 'venue.arrivalTime', { type: 'time' }),
                    model.schema.venue.note && paragraph('A note about the venue', 'venue.note'),
                    model.schema.venue.illustrationCaption && text('Illustration caption', 'venue.illustrationCaption', { limit: 240, hint: 'This caption appears with the template’s venue artwork.' }))),
                model.schema.venue.eveningName && keepsakeFieldGroup('Evening venue (optional)', React.createElement(React.Fragment, null,
                    text('Evening venue name', 'venue.eveningName', { limit: 180 }),
                    paragraph('Evening address', 'venue.eveningAddress', 500),
                    text('Evening date', 'venue.eveningDate', { type: 'date' }),
                    text('Evening time', 'venue.eveningTime', { type: 'time' }),
                    text('Evening directions link', 'venue.eveningMapsLink', { type: 'url', limit: 2000 }),
                    paragraph('Evening arrival note', 'venue.eveningNote', 500)), { columns: true }));
        case 'events':
        case 'wedding':
        case 'reception': {
            const openings = Object.entries(model.eventCeremonies || {}).filter(([phase]) => (model.eventSections?.[phase] || 'events') === section.id);
            const includes = model.eventSections && (row => (model.eventSections[row.ceremony] || 'events') === section.id);
            const usedOpening = (key, except) => draft.events.some(event => event !== except && event.ceremony === key);
            const groupedLocation = design.groupCelebrationLocation;
            const directionsField = path => field('Celebration directions link', [...path, 'mapsLink'], { type: 'url', limit: 2000 });
            const locationFields = path => React.createElement(React.Fragment, null,
                field('Celebration venue', [...path, 'venue'], model.eventVenueMultiline
                    ? { limit: 180, multiline: true, rows: 2, hint: 'Put the city on a separate line if you’d like.' }
                    : { limit: 180 }),
                model.eventFields?.address && field('Celebration address', [...path, 'address'], { multiline: true, limit: 500 }),
                groupedLocation && directionsField(path));
            const blank = () => {
                const row = { id: 'event-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2)), name: '', date: '', time: '', venue: '', desc: '', dress: '', mapsLink: '' };
                const next = openings.find(([phase]) => !usedOpening(phase)) || (model.repeatEventCeremonies && openings[0]);
                if (next)
                    row.ceremony = next[0];
                return row;
            };
            const editor = items('events', 'Celebration', model.repeatEventCeremonies ? model.listLimits.events : openings.length || model.listLimits.events, blank, (path, row) => React.createElement(React.Fragment, null,
                (openings.length > 1 || (!includes && openings.length > 0)) && React.createElement("label", { className: "builder-field ap-builder-field" },
                    React.createElement("span", null, "Celebration opening"),
                    React.createElement("select", { value: row.ceremony || '', disabled: disabled, onChange: event => update([...path, 'ceremony'], event.target.value) },
                        React.createElement("option", { value: "", disabled: true }, "Choose a celebration opening"),
                        openings.map(([phase, title]) => React.createElement("option", { key: phase, value: phase, disabled: !model.repeatEventCeremonies && usedOpening(phase, row) }, title)))),
                field('Celebration name', [...path, 'name'], { limit: 180, placeholder: design.rangMahal ? 'Mehndi, Jaggo, Anand Karaj…' : openings.length && !model.eventSections && !punjabi ? 'Mehndi, Nikah, Walima…' : 'Haldi, wedding ceremony, reception…' }),
                model.eventFields?.subtitle && field('Celebration subtitle (optional)', [...path, 'subtitle'], { limit: model.eventFields.subtitle }),
                model.eventFields?.punjabi && field('Ceremony name in Punjabi', [...path, 'punjabi'], { limit: model.eventFields.punjabi }),
                model.eventPhotos && React.createElement(BuildPhotoField, { label: "Celebration photo", value: row.image || '', uploadScope: uploadScope, slotKey: row.id, allowImageLink: false, preserveTransparency: true, onChange: image => update(previous => ({
                        ...previous, events: previous.events.map(event => event.id === row.id ? { ...event, image } : event)
                    })) }),
                React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" },
                    field('Celebration date', [...path, 'date'], { type: 'date' }),
                    field('Celebration time', [...path, 'time'], (openings.length || model.eventTimeInput) ? { type: 'time' } : { limit: 80, placeholder: '6:00 PM onwards' })),
                model.eventFields.endTime && field(model.timeWordingPath?.([...path, 'endTime']) ? 'End time (optional)' : 'Calendar end time (optional)', [...path, 'endTime'], { type: 'time' }),
                groupedLocation ? keepsakeFieldGroup('Location and directions', locationFields(path), {
                    hint: 'Enter the venue for this celebration. Leave the directions link blank to use the address in Maps.'
                }) : locationFields(path),
                field('Celebration details', [...path, 'desc'], { multiline: true, limit: 2000 }),
                field('Dress guidance', [...path, 'dress'], { multiline: true, limit: 500 }),
                !groupedLocation && directionsField(path),
                model.eventFields?.durationMinutes && field('Calendar duration in minutes (optional)', [...path, 'durationMinutes'], { limit: 4 })), { title: includes ? section.label : 'Wedding celebrations', empty: 'Add the ceremonies guests should see, in the order they take place.', includes });
            if (section.id !== 'wedding')
                return editor;
            return React.createElement(React.Fragment, null,
                editor,
                keepsakeFieldGroup('Wedding ceremony wording', React.createElement(React.Fragment, null,
                    text('Baraat and Varmala wording', 'wedding.ceremony', { limit: 180 }),
                    text('Dinner and pheras wording', 'wedding.rituals', { limit: 180 }))));
        }
        case 'story':
            return React.createElement(React.Fragment, null,
                keepsakeFieldGroup('Story introduction', React.createElement(React.Fragment, null,
                    text('Story heading', 'story.heading', { limit: 180 }),
                    model.schema.story.text && paragraph('Your story', 'story.text', 4000),
                    model.schema.story.ending && paragraph('Story ending', 'story.ending', 500),
                    design.storyLocket && text('Story locket initials (optional)', 'couple.locketInitials', { limit: 12, hint: 'Leave blank to use initials from your names.' }))),
                model.listLimits.storyItems && items('story.items', 'Story moment', model.listLimits.storyItems, () => ({ year: '', title: '', text: '' }), path => React.createElement(React.Fragment, null,
                    field('Moment date or year', [...path, 'year'], { limit: 80 }),
                    field('Moment title', [...path, 'title'], { limit: 180 }),
                    field('What happened', [...path, 'text'], { multiline: true, limit: 2000 })), { title: 'Story moments', empty: 'Add a date or milestone to create a timeline in your story.' }));
        case 'family':
            return ['groom', 'bride'].map(side => React.createElement(React.Fragment, { key: side }, items('family.' + side, 'Relative', model.listLimits.relatives, () => ({ name: '', role: '', image: '' }), (path, row, index) => React.createElement(React.Fragment, null,
                field('Relative name', [...path, 'name'], { limit: 80 }),
                field('Relationship', [...path, 'role'], { limit: 100 }),
                React.createElement(BuildPhotoField, { label: "Family portrait", value: row.image || '', uploadScope: uploadScope, slotKey: side + '-relative-' + index, allowImageLink: false, preserveTransparency: true, onChange: image => update([...path, 'image'], image) })), { title: side === 'groom' ? "Groom's family" : "Bride's family", empty: 'Add the relatives you want to introduce.' })));
        case 'details':
            if (design.rangMahal)
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Guest notes', React.createElement(React.Fragment, null,
                        paragraph('What to wear', 'details.attire'),
                        paragraph('At the Gurdwara', 'details.arrival'),
                        paragraph('Venue note', 'details.stay'),
                        paragraph('A message from the families', 'details.gifts'))),
                    ['day', 'evening'].map(period => {
                        const title = period === 'day' ? 'Day' : 'Evening';
                        return React.createElement(React.Fragment, { key: period }, keepsakeFieldGroup(title + ' colours', [1, 2, 3].map(index => {
                            const key = period + index;
                            return React.createElement(React.Fragment, { key: key },
                                text(title + ' shade ' + index, 'details.' + key, { limit: 35 }),
                                React.createElement("label", { className: "builder-field ap-builder-field" },
                                    React.createElement("span", null,
                                        title,
                                        " colour ",
                                        index),
                                    React.createElement("input", { type: "color", value: draft.details?.[key + 'Color'] || '#ffffff', disabled: disabled, onChange: event => update(['details', key + 'Color'], event.target.value) })));
                        }), { columns: true }));
                    }));
            if (model.schema.details.contact)
                return keepsakeFieldGroup('Stay and travel', React.createElement(React.Fragment, null,
                    paragraph('Stay and travel wording', 'details.stay'),
                    paragraph('Stay and travel contact (optional)', 'details.contact', 500)));
            return React.createElement(React.Fragment, null,
                (model.schema.details.arrival || model.schema.details.stay) && keepsakeFieldGroup('Arrival and stay', React.createElement(React.Fragment, null,
                    model.schema.details.arrival && paragraph('Arrival and transport', 'details.arrival'),
                    model.schema.details.stay && paragraph('Accommodation', 'details.stay'))),
                keepsakeFieldGroup('For your guests', React.createElement(React.Fragment, null,
                    paragraph('Attire guidance', 'details.attire'),
                    model.schema.details.gifts && paragraph('Gifts and other guest notes', 'details.gifts'))));
        case 'dress': return paragraph('Attire guidance', 'details.attire');
        case 'gifts': return paragraph('Gifts and blessings wording', 'details.gifts');
        case 'rsvp':
            return keepsakeFieldGroup('Response instructions', React.createElement(React.Fragment, null,
                text('Reply heading', 'rsvp.heading', { limit: 180 }),
                paragraph('Reply invitation', 'rsvp.subtext', 1000),
                text('Reply deadline (optional)', 'rsvp.deadline', { type: 'date' })), { hint: 'Live replies appear in your dashboard after you publish.' });
        case 'wishes':
            return items('wishes', 'Wish', model.listLimits.wishes, () => ({ name: '', role: '', message: '' }), path => React.createElement(React.Fragment, null,
                field('Sender name', [...path, 'name'], { limit: 80 }),
                field('Sender relationship', [...path, 'role'], { limit: 100 }),
                field('Wish message', [...path, 'message'], { multiline: true, limit: 600 })), { title: 'Published wishes', empty: 'Add the messages you want to share on your invitation.' });
        case 'contact':
            return ['groom', 'bride'].map(side => React.createElement(React.Fragment, { key: side }, keepsakeFieldGroup(side === 'groom' ? "Groom's family contact" : "Bride's family contact", React.createElement(React.Fragment, null,
                text('Contact name', 'contact.' + side + 'Name', { limit: 80 }),
                text('Contact relationship', 'contact.' + side + 'Role', { limit: 100 }),
                text('Phone number', 'contact.' + side + 'Phone', { type: 'tel', limit: 40, placeholder: '+91 …' })), { columns: true })));
        case 'timeline':
            return items('timeline', 'Wedding-day moment', model.listLimits.timeline, () => ({ time: '', title: '', ...(model.timelineFields && !model.timelineFields.note ? {} : { note: '' }) }), path => React.createElement(React.Fragment, null,
                field('Moment time', [...path, 'time'], model.timelineFields?.time === 5 ? { type: 'time' } : { limit: 80 }),
                field('Moment name', [...path, 'title'], { limit: 180 }),
                (!model.timelineFields || model.timelineFields.note) && field('Moment details', [...path, 'note'], { multiline: true, limit: 2000 })), { title: 'Day programme', empty: 'Add a time and a short description for each moment in the programme.' });
        case 'brunch':
            return keepsakeFieldGroup('Next-day gathering', React.createElement(React.Fragment, null,
                text('Brunch date', 'brunch.date', { type: 'date' }),
                text('Brunch time', 'brunch.time', { type: 'time' }),
                text('Brunch venue', 'brunch.place', { limit: 180 }),
                paragraph('Brunch address', 'brunch.address', 500),
                text('Brunch directions link', 'brunch.mapsLink', { type: 'url', limit: 2000 })), { columns: true });
        case 'closing': return paragraph('Closing note', 'closing.line', 500);
        default: return React.createElement("p", null, "Choose a section to edit your invitation.");
    }
}
Object.assign(window, { WeddingKeepsakeBuilder, WeddingKeepsakeFields });
