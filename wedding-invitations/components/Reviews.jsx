const previewReviewExamples = [
    { id: 'sample-art', display_name: 'Sample review', rating: 5, body: 'The invitation looked beautiful on our phones. We kept opening it just to watch the flowers appear again.', sample: true },
    { id: 'sample-share', display_name: 'Sample review', rating: 5, body: 'We sent one link to the family group and everyone had the ceremony details. Such a lovely way to invite them.', sample: true },
];
function ReviewCard({ review }) {
    const date = review.verified && new Date(review.created_at);
    return React.createElement("figure", { className: "review-card" },
        React.createElement("div", { className: "review-stars", "aria-label": review.rating + ' out of 5 stars' },
            '★'.repeat(review.rating),
            '☆'.repeat(5 - review.rating)),
        React.createElement("blockquote", null, '“' + review.body + '”'),
        React.createElement("figcaption", null,
            React.createElement("strong", null, review.display_name),
            React.createElement("small", null, review.sample ? 'Layout preview' : review.verified ? 'Verified invitation customer' : 'Shared with Everafter'),
            date && React.createElement("time", { dateTime: review.created_at }, date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' }))));
}
function WriteInvitationReview({ user, openSignIn, onSaved }) {
    const [record, setRecord] = React.useState(null);
    const [error, setError] = React.useState('');
    const [busy, setBusy] = React.useState(false);
    const [attempt, setAttempt] = React.useState(0);
    const [name, setName] = React.useState(user?.name || '');
    const [body, setBody] = React.useState('');
    const [rating, setRating] = React.useState('');
    const [consent, setConsent] = React.useState(false);
    React.useEffect(() => {
        if (!user)
            return;
        let active = true;
        window.EA.myReview().then(data => {
            if (!active)
                return;
            setRecord(data);
            if (data.review) {
                setName(data.review.display_name);
                setRating(String(data.review.rating));
                setBody(data.review.body);
            }
        }).catch(err => { if (active)
            setError(err.message); });
        return () => { active = false; };
    }, [user?.id, attempt]);
    if (!user)
        return React.createElement("div", { className: "review-compose" },
            React.createElement("p", null, "Sign in with the account you used to publish your invitation."),
            React.createElement("button", { className: "btn btn-primary", onClick: () => openSignIn() }, "Sign in to review"));
    if (!record)
        return React.createElement("div", { className: "review-compose" }, error ? React.createElement(React.Fragment, null,
            React.createElement("p", { role: "alert" }, error),
            React.createElement("button", { className: "btn btn-ghost", onClick: () => { setError(''); setAttempt(n => n + 1); } }, "Try again")) : React.createElement(window.EverafterLoading.Status, { compact: true, message: "Checking your invitation\u2026" }));
    if (!record.eligible)
        return React.createElement("p", { className: "review-compose" }, "Once you publish an invitation from this account, you can share your experience here.");
    async function submit(event) {
        event.preventDefault();
        if (busy)
            return;
        setBusy(true);
        setError('');
        try {
            await window.EA.saveReview({ accountId: user.id, display_name: name.trim(), body: body.trim(), rating: Number(rating), consent });
            onSaved();
        }
        catch (err) {
            setError(err.message);
        }
        finally {
            setBusy(false);
        }
    }
    return React.createElement("form", { className: "review-compose", onSubmit: submit },
        React.createElement("fieldset", { disabled: busy },
            React.createElement("legend", null, record.review ? 'Edit your review' : 'Write your review'),
            React.createElement("div", { className: "review-fields" },
                React.createElement("label", null,
                    "Public display name",
                    React.createElement("input", { required: true, maxLength: 100, value: name, onChange: e => setName(e.target.value) })),
                React.createElement("label", null,
                    React.createElement("span", { id: "review-rating-label" }, "Rating"),
                    React.createElement("select", { "aria-labelledby": "review-rating-label", required: true, value: rating, onChange: e => setRating(e.target.value) },
                        React.createElement("option", { value: "" }, "Select a rating"),
                        [5, 4, 3, 2, 1].map(n => React.createElement("option", { value: n, key: n },
                            n,
                            " ",
                            n === 1 ? 'star' : 'stars'))))),
            React.createElement("label", null,
                "Your review",
                React.createElement("textarea", { required: true, maxLength: 1200, rows: 4, value: body, onChange: e => setBody(e.target.value) })),
            React.createElement("label", { className: "review-consent" },
                React.createElement("input", { type: "checkbox", required: true, checked: consent, onChange: e => setConsent(e.target.checked) }),
                " Publish my display name, rating and review on Everafter."),
            error && React.createElement("p", { role: "alert" }, error),
            React.createElement("button", { className: "btn btn-primary", disabled: busy || !name.trim() || !body.trim() || !rating || !consent, "aria-busy": busy },
                React.createElement(window.EverafterLoading.BusyLabel, { busy: busy }, busy ? 'Saving…' : 'Publish review'))));
}
function CustomerReviews({ home = false, user, openSignIn }) {
    const limit = home ? 3 : 12;
    const [offset, setOffset] = React.useState(0);
    const [revision, refresh] = React.useReducer(n => n + 1, 0);
    const [data, setData] = React.useState(null);
    const [error, setError] = React.useState('');
    const [writing, setWriting] = React.useState(false);
    const [saved, setSaved] = React.useState(false);
    const writeButton = React.useRef(null);
    React.useEffect(() => {
        let active = true;
        setError('');
        setData(null);
        window.EA.reviews(limit, offset).then(result => {
            if (!active)
                return;
            if (offset && !result.reviews.length) {
                setOffset(0);
                return;
            }
            setData(result);
        }).catch(err => { if (active)
            setError(err.message); });
        return () => { active = false; };
    }, [offset, limit, revision]);
    const Heading = home ? 'h2' : 'h1';
    const Container = home ? 'section' : 'main';
    const samples = data && !offset && ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname)
        ? previewReviewExamples.slice(0, Math.max(0, 3 - data.reviews.length)) : [];
    return React.createElement(Container, { className: 'store-reviews ' + (home ? 'home-reviews' : 'reviews-page storefront-page'), id: home ? 'couple-reviews' : 'main-content', "aria-labelledby": "reviews-heading" },
        React.createElement("div", { className: "wrap" },
            home ? React.createElement("div", { className: "store-section-rule" },
                React.createElement("span", null, "Couples"),
                React.createElement("span", null, "Customer reviews"))
                : React.createElement("nav", { className: "reviews-breadcrumb", "aria-label": "Breadcrumb" },
                    React.createElement("a", { href: window.EA_APP.path('/') }, "Home"),
                    React.createElement("span", { "aria-hidden": "true" }, "/"),
                    React.createElement("span", { "aria-current": "page" }, "Reviews")),
            React.createElement("div", { className: "reviews-heading" },
                React.createElement("div", null,
                    React.createElement(Heading, { id: "reviews-heading", "data-reading": home ? 'copy' : undefined }, home ? 'Words from our couples.' : 'In our couples’ words.'),
                    !home && React.createElement("p", null, "Stories from the people who shared their invitations with Everafter.")),
                data?.total > 0 && React.createElement("div", { className: "review-average" },
                    React.createElement("strong", null, data.average.toFixed(1)),
                    React.createElement("span", null,
                        "out of 5",
                        React.createElement("br", null),
                        data.total,
                        " customer ",
                        data.total === 1 ? 'review' : 'reviews'))),
            !home && React.createElement("div", { className: "review-invitation" },
                React.createElement("div", { className: "review-invitation-row" },
                    React.createElement("p", null, "Published your invitation with Everafter?"),
                    React.createElement("button", { type: "button", className: "btn btn-ghost", ref: writeButton, "aria-controls": "write-customer-review", "aria-expanded": writing, onClick: () => { setWriting(!writing); setSaved(false); } },
                        writing ? 'Close review form' : 'Write a review',
                        " ",
                        React.createElement("span", { "aria-hidden": "true" }, writing ? '−' : '+'))),
                React.createElement("div", { id: "write-customer-review", hidden: !writing }, writing && React.createElement(WriteInvitationReview, { key: user?.id || 'guest', user: user, openSignIn: openSignIn, onSaved: () => { setWriting(false); setSaved(true); setOffset(0); refresh(); writeButton.current?.focus(); } }))),
            saved && React.createElement("p", { role: "status" }, "Your review is published. Thank you for sharing it."),
            !home && React.createElement("details", { className: "review-policy" },
                React.createElement("summary", null, "How we collect reviews"),
                React.createElement("p", null, "A verified reviewer has published an invitation from their Everafter account. Feedback sent directly to our team is labelled \u201CShared with Everafter\u201D. Each published rating counts once in the average. Your email stays private.")),
            error ? React.createElement("div", { className: "review-message", role: "alert" },
                "Reviews couldn\u2019t load. ",
                React.createElement("button", { className: "text-action", onClick: refresh }, "Try again"))
                : !data ? React.createElement(window.EverafterLoading.Status, { compact: true, className: "review-message", message: "Loading reviews\u2026" })
                    : React.createElement(React.Fragment, null,
                        !data.total && React.createElement("p", { className: "review-message" }, "Be the first to share your experience."),
                        React.createElement("div", { className: "review-grid" }, [...data.reviews, ...samples].map(review => React.createElement(ReviewCard, { key: review.id, review: review })))),
            home ? React.createElement("div", { className: "review-more" },
                React.createElement("a", { href: window.EA_APP.path('/reviews') },
                    "See all reviews ",
                    React.createElement("span", { "aria-hidden": "true" }, "\u2192")))
                : data && data.total > limit && React.createElement("nav", { className: "review-pagination", "aria-label": "Review pages" },
                    React.createElement("button", { className: "btn btn-ghost", disabled: !offset, onClick: () => setOffset(offset - limit) }, "Previous"),
                    React.createElement("span", null,
                        offset + 1,
                        "\u2013",
                        Math.min(offset + limit, data.total),
                        " of ",
                        data.total),
                    React.createElement("button", { className: "btn btn-ghost", disabled: offset + limit >= data.total, onClick: () => setOffset(offset + limit) }, "Next"))));
}
window.CustomerReviews = CustomerReviews;
