const invitationCreationSteps = [
    { title: 'Choose your design', description: 'Explore the full invitations, from the opening moment to the final detail. Choose a style you would love your guests to receive.' },
    { title: 'Make it personal', description: 'Add your names, photographs, events and music. Keep the sections you love and preview as you go. Sign in to save your draft.' },
    { title: 'Publish and share', description: 'When everything feels right, pay once to publish. Send your invitation link through WhatsApp or anywhere you like.' }
];
const invitationQuestions = [
    ['Can I try a design before paying?', 'Yes. Open a full demo to see how it feels on your phone. You can personalise and preview a draft for free. The price shown for your chosen design is the one-time charge to publish it.'],
    ['What can I personalise?', 'Start with your names, wedding date and venue. Depending on the design, you can add event timings, photographs, music and a guest reply option. The builder shows the sections available for your invitation.'],
    ['Can I come back to my draft?', 'Yes. Sign in and save the draft to your account. Open My invitations with the same account to continue editing or preview it again.'],
    ['How do I share the invitation with guests?', 'Publish your invitation, copy its link and send it by WhatsApp, text or email. Your guests can open it in their browser without installing an app.'],
    ['How do guests RSVP?', 'If your design offers RSVP, set up the reply option in the builder before publishing. Guests can then follow that option from your invitation.'],
    ['Can I change the venue or time after publishing?', 'Yes. Open the invitation in your dashboard, edit the details and publish the changes. Guests can use the same link to see the update.'],
    ['When does the music start?', 'On phones that require a tap before playing sound, guests can open the invitation or use its music control to start playback. They can pause it whenever they like.']
];
function InvitationFaqList() {
    const { Accordion, AccordionSummary, AccordionDetails } = window.EverafterCustomerUI;
    const [expanded, setExpanded] = React.useState(null);
    return React.createElement("div", { className: "invitation-faq-list" }, invitationQuestions.map(([question, answer], index) => React.createElement(Accordion, { key: question, disableGutters: true, elevation: 0, square: true, expanded: expanded === index, onChange: (_, open) => setExpanded(open ? index : null) },
        React.createElement(AccordionSummary, { id: 'faq-question-' + index, "aria-controls": 'faq-answer-' + index, expandIcon: React.createElement("span", { className: "faq-plus", "aria-hidden": "true" }, "+") }, question),
        React.createElement(AccordionDetails, null,
            React.createElement("p", null, answer)))));
}
function LandingQuestions() {
    return React.createElement("section", { id: "faq", className: "landing-section landing-faq", "aria-labelledby": "questions-heading" },
        React.createElement("div", { id: "frequently-asked-questions", className: "wrap landing-faq-layout" },
            React.createElement("div", null,
                React.createElement("h2", { id: "questions-heading" }, "Frequently asked questions"),
                React.createElement("p", null, "Still have a question about your invitation?"),
                React.createElement("a", { className: "store-link", href: "mailto:support@tallyonmob.com" }, "Contact support")),
            React.createElement(InvitationFaqList, null)));
}
function HowItWorksPage() {
    const { Button } = window.EverafterCustomerUI;
    const app = window.EA_APP;
    return React.createElement("main", { id: "main-content", className: "storefront-page invitation-help", "aria-labelledby": "help-title" },
        React.createElement("div", { className: "wrap help-guide" },
            React.createElement("nav", { className: "reviews-breadcrumb", "aria-label": "Breadcrumb" },
                React.createElement("a", { href: app.path('/') }, "Home"),
                React.createElement("span", { "aria-hidden": "true" }, "/"),
                React.createElement("span", { "aria-current": "page" }, "How it works")),
            React.createElement("header", { className: "help-intro" },
                React.createElement("div", null,
                    React.createElement("h1", { id: "help-title" },
                        "Your invitation,",
                        React.createElement("br", null),
                        React.createElement("em", null, "from draft to wedding day.")),
                    React.createElement("p", null, "Find a design you love, fill it with your wedding details and see exactly what your guests will open. Pay once when you\u2019re ready to share."),
                    React.createElement(Button, { component: "a", variant: "contained", size: "large", href: app.path('/templates') }, "Explore invitation designs")),
                React.createElement(EverafterBrand, { className: "help-messenger" })),
            React.createElement("ol", { className: "help-steps", "aria-label": "How to create your invitation" }, invitationCreationSteps.map(step => React.createElement("li", { key: step.title },
                React.createElement("h2", null, step.title),
                React.createElement("p", null, step.description))))),
        React.createElement(LandingQuestions, null));
}
Object.assign(window, { invitationCreationSteps, HowItWorksPage, LandingQuestions });
