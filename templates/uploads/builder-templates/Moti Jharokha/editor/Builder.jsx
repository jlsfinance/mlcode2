(function () {
    const motiGuestActionSettings = {
        opening: { key: 'opening', label: 'Require a click to open the envelope?', automatic: 'Start on the first page' },
        story: { key: 'portrait', label: 'Require a click or scratch to reveal the portrait?', automatic: 'Show the portrait already revealed' },
        venue: { key: 'directions', label: 'Show directions as a button?', automatic: 'Show a text link' },
        transport: { key: 'transport', label: 'Show the transportation link as a button?', automatic: 'Show a text link' },
        gift: { key: 'gift', label: 'Require a click to read the gift note?', automatic: 'Show the note already open' },
        rsvp: { key: 'rsvp', label: 'Require a click to open the RSVP form?', automatic: 'Show the form already open', hint: 'Guests always choose and send their own reply.' },
        music: { key: 'music', label: 'Require a click to start music?', automatic: 'Start automatically when allowed', hint: 'Guests can play or pause the soundtrack. Their browser may require a tap before sound starts.' }
    };
    function MotiGuestActionChoice({ setting, label, automatic, value, onChange, disabled }) {
        return React.createElement("label", { className: "builder-field ap-builder-field" },
            React.createElement("span", null, label),
            React.createElement("select", { "data-moti-action-setting": setting, value: value === false ? 'no' : 'yes', disabled: disabled, onChange: event => onChange(event.target.value === 'yes') },
                React.createElement("option", { value: "yes" }, "Yes"),
                React.createElement("option", { value: "no" },
                    "No \u00B7 ",
                    automatic)));
    }
    function MotiGuestActionSettings({ section, draft, update, disabled }) {
        const settings = motiGuestActionSettings[section];
        if (!settings)
            return null;
        const { key, label, automatic, hint } = settings;
        return keepsakeFieldGroup('Guest interaction', React.createElement(MotiGuestActionChoice, { setting: key, label: label, automatic: automatic, value: draft.buttonActions?.[key], onChange: value => update(['buttonActions', key], value), disabled: disabled }), { hint });
    }
    function MotiLogoEditor({ model, logos = [], selected, onSelect, onUpdate, onRemove, onUpload, uploading, disabled, isVisible, onPlace }) {
        const Action = window.EverafterWeddingStudio?.Button || 'button';
        const limit = model.maxLogos;
        const slider = (label, key, min, max) => React.createElement("label", { className: "builder-field moti-logo-slider" },
            React.createElement("span", null, label),
            React.createElement("input", { type: "range", min: min, max: max, step: key === 'width' ? 1 : .01, value: selected[key], disabled: disabled, onChange: event => onUpdate({ [key]: Number(event.target.value) }) }),
            React.createElement("output", { "aria-hidden": "true" },
                Math.round(selected[key]),
                "%"));
        return React.createElement("div", { className: "moti-logo-settings" },
            React.createElement("label", { className: "ap-builder-upload", "aria-busy": uploading || undefined },
                React.createElement("input", { type: "file", "aria-label": "Upload logo", accept: "image/png,image/webp,image/jpeg", disabled: disabled || logos.length >= limit || window.EA_UI_PREVIEW === true, onChange: onUpload }),
                React.createElement("span", null, uploading ? React.createElement(BuilderActionLabel, { full: "Uploading logo\u2026", busy: true }) : 'Upload logo')),
            React.createElement("small", { className: "ap-builder-upload-note" },
                logos.length,
                " of ",
                limit,
                " images \u00B7 PNG, WebP or JPG \u00B7 Up to 20 MB each"),
            selected && keepsakeFieldGroup('Place your logo', React.createElement(React.Fragment, null,
                logos.length > 1 && React.createElement("label", { className: "builder-field" },
                    React.createElement("span", null, "Logo to edit"),
                    React.createElement("select", { value: selected.id, disabled: disabled, onChange: event => onSelect(event.target.value) }, logos.map((logo, index) => React.createElement("option", { key: logo.id, value: logo.id }, logo.alt || 'Logo ' + (index + 1))))),
                React.createElement("label", { className: "builder-field" },
                    React.createElement("span", null, "Logo section"),
                    React.createElement("select", { value: selected.section, disabled: disabled, onChange: event => onUpdate({ section: event.target.value }) }, model.logoSections.map(({ id, label }) => React.createElement("option", { key: id, value: id },
                        label,
                        !isVisible(id) ? ' · Hidden from guests' : '')))),
                React.createElement("label", { className: "builder-field" },
                    React.createElement("span", null, "Logo description"),
                    React.createElement("input", { value: selected.alt, maxLength: 180, disabled: disabled, placeholder: "Describe the image for screen readers", onChange: event => onUpdate({ alt: event.target.value }) })),
                slider('Logo size', 'width', 8, 70),
                slider('Horizontal position', 'x', 0, 100),
                slider('Vertical position', 'y', 0, 100),
                !isVisible(selected.section) && React.createElement("p", { className: "ap-builder-quiet-note" }, "This logo appears when its section is visible to guests."),
                React.createElement("div", { className: "ap-builder-photo-actions" },
                    React.createElement(Action, { type: "button", variant: "outlined", disabled: disabled || !isVisible(selected.section), onClick: onPlace }, "Place in preview"),
                    React.createElement(Action, { type: "button", variant: "text", disabled: disabled, onClick: onRemove }, "Remove logo"))), { hint: 'Drag the selected image in the live preview, or use the position sliders.' }));
    }
    function MotiJharokhaFields({ model, section, draft, field, update, disabled, items }) {
        const text = (label, key, options = {}) => {
            const path = key.split('.');
            const limit = model.schema?.[path[0]]?.[path[1]];
            return field(label, path, { limit, ...options });
        };
        const paragraph = (label, key, options = {}) => text(label, key, { multiline: true, ...options });
        const initials = (label, key) => text(label + ' (optional)', key, { hint: 'Leave blank to use the initials from your names.' });
        const coupleDate = () => React.createElement(React.Fragment, null,
            text('Wedding date', 'couple.date', { type: 'date' }),
            text('Ceremony time', 'couple.time', { type: 'time' }),
            text('Time zone', 'couple.timezone', { placeholder: 'Asia/Kolkata', hint: 'Use the time zone at your venue.' }));
        const makeId = prefix => prefix + '-' + (globalThis.crypto?.randomUUID?.() || Date.now().toString(36) + Math.random().toString(36).slice(2));
        const dressColours = [['', 'Automatic'], ['haldi', 'Haldi gold'], ['mehendi', 'Mehendi green'], ['pheras', 'Wedding rose'], ['reception', 'Reception blue']];
        switch (section.id) {
            case 'opening':
                return keepsakeFieldGroup('Wax seal', initials('Seal initials', 'couple.crestInitials'));
            case 'transition':
                return null;
            case 'couple':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Names and invitation wording', React.createElement(React.Fragment, null,
                        text("Bride's name", 'couple.bride'),
                        text("Groom's name", 'couple.groom'),
                        paragraph('Opening blessing', 'invite.blessing', { rows: 2 })), { columns: true }),
                    keepsakeFieldGroup('Wedding date and time', coupleDate(), { columns: true }),
                    keepsakeFieldGroup('First-page display overrides', React.createElement(React.Fragment, null,
                        text('Date display (optional)', 'copy.coverDateLabel'),
                        text('Venue display (optional)', 'copy.coverVenueLabel'),
                        text('City display (optional)', 'copy.coverCityLabel')), { columns: true, hint: 'Custom wording stays on the first page. Blank fields use the details from your included Countdown and Venue sections.' }));
            case 'invite':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Invitation wording', React.createElement(React.Fragment, null,
                        text('Invitation heading', 'invite.heading'),
                        paragraph('Invitation message', 'invite.text', { rows: 4 }))),
                    keepsakeFieldGroup('Family details', React.createElement(React.Fragment, null,
                        paragraph("Bride's family label", 'invite.brideLabel', { rows: 2 }),
                        paragraph("Bride's parents", 'invite.brideFamily', { rows: 2 }),
                        paragraph("Groom's family label", 'invite.groomLabel', { rows: 2 }),
                        paragraph("Groom's parents", 'invite.groomFamily', { rows: 2 })), { columns: true, hint: 'Enter parents’ names in their own field or on a new line in the family label. A default label by itself stays hidden.' }));
            case 'date':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Wedding date and time', coupleDate(), { columns: true }),
                    keepsakeFieldGroup('Countdown wording', React.createElement(React.Fragment, null,
                        text('Countdown heading', 'date.heading'),
                        paragraph('Countdown note', 'date.note'))));
            case 'story':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Portrait wording', React.createElement(React.Fragment, null,
                        text('Portrait heading', 'story.heading'),
                        paragraph('Portrait note', 'story.text'),
                        paragraph('Portrait closing line', 'story.ending'))),
                    keepsakeFieldGroup('Portrait reveal', React.createElement(React.Fragment, null,
                        initials('Portrait initials', 'story.initials'),
                        text('Scratch instruction', 'story.instruction'),
                        text('Reveal button wording', 'story.revealLabel'))));
            case 'venue':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Location', React.createElement(React.Fragment, null,
                        text('Venue heading', 'venue.heading'),
                        text('Venue name', 'venue.name'),
                        text('City / region', 'venue.city'),
                        paragraph('Venue address', 'venue.address'),
                        paragraph('Venue note', 'venue.note'),
                        text('Illustration caption', 'venue.illustrationCaption')), { columns: true }),
                    keepsakeFieldGroup('Directions', React.createElement(React.Fragment, null,
                        text('Directions link', 'venue.mapsLink', { type: 'url', placeholder: 'https://maps.google.com/…' }),
                        text('Directions button wording', 'venue.directionsLabel'))));
            case 'events':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Celebrations introduction', React.createElement(React.Fragment, null,
                        paragraph('Celebrations heading', 'copy.eventsHeading', { rows: 2 }),
                        paragraph('Celebrations introduction', 'copy.eventsIntro'))),
                    items('events', 'Celebration', model.listLimits.events, () => ({ id: makeId('event'), name: '', date: '', time: '', desc: '', ceremony: '' }), (path, row, index) => {
                        const Studio = window.EverafterWeddingStudio;
                        const label = 'Accent colour for celebration ' + (index + 1);
                        const changeColour = value => update([...path, 'ceremony'], value);
                        return React.createElement(React.Fragment, null,
                            field('Celebration name', [...path, 'name'], { limit: 180, placeholder: 'Haldi, wedding ceremony, reception…' }),
                            React.createElement("div", { className: "keepsake-field-grid keepsake-field-grid--pair" },
                                field('Celebration date', [...path, 'date'], { type: 'date' }),
                                field('Celebration time', [...path, 'time'], { limit: 80, placeholder: '6:00 pm' })),
                            field('Celebration details', [...path, 'desc'], { multiline: true, limit: 2000 }),
                            Studio ? React.createElement(Studio.Choice, { label: label, value: row.ceremony || '', options: dressColours, disabled: disabled, onChange: changeColour }) :
                                React.createElement("label", { className: "builder-field" },
                                    React.createElement("span", null, label),
                                    React.createElement("select", { value: row.ceremony || '', disabled: disabled, onChange: event => changeColour(event.target.value) }, dressColours.map(([value, name]) => React.createElement("option", { key: value, value: value }, name)))));
                    }, { title: 'Wedding celebrations', empty: 'Add the ceremonies in the order they take place.' }));
            case 'dress':
                return keepsakeFieldGroup('Dress code', React.createElement(React.Fragment, null,
                    text('Dress code heading', 'dress.heading'),
                    text('Attire subtitle', 'dress.subtitle'),
                    paragraph('Dress guidance', 'dress.text'),
                    initials('Dress code seal initials', 'dress.initials')));
            case 'transport':
                return keepsakeFieldGroup('Getting there', React.createElement(React.Fragment, null,
                    text('Transportation heading', 'transport.heading'),
                    paragraph('Arrival by air or train', 'transport.arrival'),
                    paragraph('Travel to the venue', 'transport.departures'),
                    text('Transportation link', 'transport.mapsLink', { type: 'url' }),
                    text('Transportation button wording', 'transport.linkLabel')));
            case 'stay':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Accommodation introduction', React.createElement(React.Fragment, null,
                        text('Where to stay heading', 'stay.heading'),
                        paragraph('Accommodation introduction', 'stay.intro'))),
                    items('stay.items', 'Stay', model.listLimits.stays, () => ({ id: makeId('stay'), name: '', area: '', address: '', note: '', mapsLink: '', linkLabel: 'View stay', linkAction: true }), (path, stay, index) => React.createElement(React.Fragment, null,
                        field('Stay name', [...path, 'name'], { limit: 180 }),
                        field('Area or proximity', [...path, 'area'], { limit: 180 }),
                        field('Stay address', [...path, 'address'], { multiline: true, limit: 500 }),
                        field('Stay note', [...path, 'note'], { multiline: true, limit: 1000 }),
                        field('Stay link', [...path, 'mapsLink'], { type: 'url', limit: 2000 }),
                        field('Stay button wording', [...path, 'linkLabel'], { limit: 80 }),
                        React.createElement(MotiGuestActionChoice, { setting: 'stay-link-' + (index + 1), label: "Show the stay link as a button?", automatic: "Show a text link", value: stay.linkAction, onChange: value => update([...path, 'linkAction'], value), disabled: disabled })), { title: 'Recommended stays', empty: 'Add hotels or other places your guests can book.' }));
            case 'gift':
                return keepsakeFieldGroup('Wedding gift', React.createElement(React.Fragment, null,
                    paragraph('Gift heading', 'gift.heading', { rows: 2 }),
                    paragraph('Gift introduction', 'gift.intro'),
                    text('Gift note button wording', 'gift.label'),
                    paragraph('Gift note', 'gift.note')));
            case 'rsvp':
                return React.createElement(React.Fragment, null,
                    keepsakeFieldGroup('Reply instructions', React.createElement(React.Fragment, null,
                        text('RSVP heading', 'rsvp.heading'),
                        paragraph('Reply invitation', 'rsvp.subtext'),
                        text('Reply deadline (optional)', 'rsvp.deadline', { type: 'date' })), { hint: 'Replies to your published invitation appear in your dashboard.' }),
                    keepsakeFieldGroup('RSVP buttons', React.createElement(React.Fragment, null,
                        text('Open RSVP wording', 'rsvp.openLabel'),
                        text('Close RSVP wording', 'rsvp.closeLabel'),
                        text('Send RSVP wording', 'rsvp.submitLabel')), { columns: true }));
            case 'closing':
                return keepsakeFieldGroup('Sign-off', React.createElement(React.Fragment, null,
                    paragraph('Closing note', 'closing.line'),
                    text('Salutation', 'closing.salutation'),
                    text('Signature (optional)', 'closing.signature', { hint: 'Leave blank to sign with both names from the first page.' }),
                    initials('Closing seal initials', 'closing.initials')));
            default:
                return null;
        }
    }
    registerTemplateBuilder('moti-jharokha', WeddingKeepsakeBuilder, {
        SectionFields: MotiJharokhaFields, GuestActions: MotiGuestActionSettings, LogoEditor: MotiLogoEditor,
    });
})();
