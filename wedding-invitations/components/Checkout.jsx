let razorpayLoader;
const projectCheckoutLocks = new Map();
const pendingPaymentConfirmations = new Map();
function loadRazorpayCheckout() {
    if (typeof window.Razorpay === 'function')
        return Promise.resolve(window.Razorpay);
    if (razorpayLoader)
        return razorpayLoader;
    razorpayLoader = new Promise((resolve, reject) => {
        const script = document.createElement('script');
        script.src = 'https://checkout.razorpay.com/v1/checkout.js';
        script.async = true;
        const timer = setTimeout(() => fail(), 20000);
        function fail() { clearTimeout(timer); script.remove(); razorpayLoader = null; reject(new Error('Payment checkout could not load. Please check your connection and try again.')); }
        script.onerror = fail;
        script.onload = () => { clearTimeout(timer); if (typeof window.Razorpay !== 'function')
            return fail(); resolve(window.Razorpay); };
        document.head.appendChild(script);
    });
    return razorpayLoader;
}
const checkoutMoney = value => new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', minimumFractionDigits: Number(value) % 100 ? 2 : 0 }).format(Number(value) / 100);
function validCheckoutQuote(quote) {
    return quote && quote.currency === 'INR' && ['subtotal_paise', 'discount_paise', 'amount_paise'].every(key => Number.isSafeInteger(quote[key]) && quote[key] >= 0)
        && quote.subtotal_paise - quote.discount_paise === quote.amount_paise;
}
function CheckoutReview({ projectId, templateId, initialQuote, initialError, onComplete, onCancel, returnLabel = 'Back to editing' }) {
    const material = window.EverafterCustomerUI;
    const ReviewDialog = material?.Dialog || 'dialog';
    const Button = material?.Button || 'button';
    const Feedback = material?.Alert || 'p';
    const { BusyLabel } = window.EverafterLoading;
    const [quote, setQuote] = React.useState(initialQuote);
    const [code, setCode] = React.useState(initialQuote?.promo_code || '');
    const [busy, setBusy] = React.useState('');
    const [error, setError] = React.useState(initialError || '');
    const [message, setMessage] = React.useState('');
    const [posterFailed, setPosterFailed] = React.useState(false);
    const lock = React.useRef(false), alive = React.useRef(true), dialog = React.useRef(null);
    const appliedCode = quote?.promo_code || '';
    const dirtyCode = code.trim().toUpperCase() !== appliedCode;
    const template = TemplateCatalog.get(templateId);
    const poster = window.templateCardPoster?.(template);
    React.useEffect(() => {
        alive.current = true;
        const element = dialog.current;
        element?.showModal();
        return () => { alive.current = false; element?.close(); };
    }, []);
    async function refreshQuote(promoCode, action) {
        if (lock.current)
            return;
        lock.current = true;
        setBusy(action);
        setError('');
        setMessage('');
        try {
            const result = await window.EA.quoteOrder(projectId, promoCode);
            if (!alive.current)
                return;
            if (result.alreadyPaid === true) {
                onComplete(result);
                return;
            }
            if (!validCheckoutQuote(result.quote))
                throw new Error('The price could not be checked. Please try again.');
            setQuote(result.quote);
            setCode(result.quote.promo_code || '');
            setMessage(result.quote.promo_code ? 'Promo code applied. You save ' + checkoutMoney(result.quote.discount_paise) + '.' : 'The invitation price has been updated.');
        }
        catch (err) {
            if (alive.current)
                setError(err.message || 'This promo code could not be applied.');
        }
        finally {
            lock.current = false;
            if (alive.current)
                setBusy('');
        }
    }
    async function proceed(event) {
        event.preventDefault();
        if (lock.current || !validCheckoutQuote(quote))
            return;
        if (dirtyCode) {
            setError('Apply your promo code, or remove it, before continuing.');
            return;
        }
        lock.current = true;
        setBusy('payment');
        setError('');
        setMessage('');
        try {
            const result = await window.EA.createOrder(templateId, projectId, { promo_code: appliedCode, expected_amount_paise: quote.amount_paise });
            if (alive.current)
                onComplete(result);
        }
        catch (err) {
            if (!alive.current)
                return;
            setError(err.message || 'Checkout could not start. Please try again.');
            if (err.code === 'PRICE_CHANGED' || String(err.code || '').startsWith('PROMO_'))
                setQuote(null);
        }
        finally {
            lock.current = false;
            if (alive.current)
                setBusy('');
        }
    }
    const close = () => { if (!lock.current)
        onCancel(); };
    const dialogProps = material?.Dialog
        ? { open: true, onClose: close, slotProps: { paper: { className: 'checkout-review customer-checkout-paper' } } }
        : { className: 'checkout-review', ref: dialog, onCancel: event => { event.preventDefault(); close(); } };
    return React.createElement(ReviewDialog, { ...dialogProps, "aria-labelledby": "checkout-review-title", "aria-describedby": "checkout-review-description" },
        React.createElement("header", { className: "checkout-review-header" },
            React.createElement("span", null, "Everafter"),
            React.createElement("button", { type: "button", className: "checkout-review-close", "aria-label": "Close checkout", disabled: Boolean(busy), onClick: close }, "\u00D7")),
        React.createElement("div", { className: "checkout-review-body" },
            React.createElement("h1", { id: "checkout-review-title" }, "Review your invitation price"),
            React.createElement("p", { id: "checkout-review-description" }, "Check your total before publishing."),
            React.createElement("div", { className: "checkout-review-product" },
                poster?.src && !posterFailed && React.createElement("img", { className: "checkout-review-cover", alt: "", src: poster.src, srcSet: poster.srcSet, sizes: "52px", width: "52", height: "68", onError: () => setPosterFailed(true) }),
                React.createElement("div", null,
                    React.createElement("h2", null, template?.name || 'Your invitation'),
                    template?.style && React.createElement("p", null, template.style))),
            React.createElement("form", { className: "checkout-promo", onSubmit: event => { event.preventDefault(); refreshQuote(code.trim(), 'apply'); } },
                React.createElement("label", { htmlFor: "checkout-promo-code" }, "Have a promo code?"),
                React.createElement("div", { className: "checkout-promo-input" },
                    React.createElement("input", { id: "checkout-promo-code", value: code, onChange: event => { setCode(event.target.value.toUpperCase()); setError(''); setMessage(''); }, placeholder: "Enter code", maxLength: 40, autoComplete: "off", autoCapitalize: "characters", spellCheck: "false", disabled: Boolean(busy), "aria-describedby": "checkout-promo-feedback" }),
                    React.createElement("button", { type: "submit", disabled: Boolean(busy) || !code.trim(), "aria-busy": busy === 'apply' },
                        React.createElement(BusyLabel, { busy: busy === 'apply' }, busy === 'apply' ? 'Checking…' : 'Apply'))),
                (code || appliedCode) && React.createElement("button", { type: "button", className: "checkout-promo-remove", disabled: Boolean(busy), "aria-busy": busy === 'remove', onClick: () => refreshQuote('', 'remove') },
                    React.createElement(BusyLabel, { busy: busy === 'remove' }, busy === 'remove' ? 'Removing…' : 'Remove code'))),
            React.createElement("div", { id: "checkout-promo-feedback" },
                error && React.createElement(Feedback, { className: "checkout-review-error", ...(material?.Alert ? { severity: 'error' } : {}), role: "alert" }, error),
                message && React.createElement(Feedback, { className: "checkout-review-success", ...(material?.Alert ? { severity: 'success' } : {}), role: "status" }, message),
                dirtyCode && !error && !busy && React.createElement("p", { className: "checkout-review-hint", role: "status" }, "Apply or remove the promo code to continue.")),
            validCheckoutQuote(quote) ? React.createElement("dl", { className: "checkout-review-price", "aria-live": "polite" },
                React.createElement("div", null,
                    React.createElement("dt", null, "Invitation price"),
                    React.createElement("dd", null, checkoutMoney(quote.subtotal_paise))),
                quote.discount_paise > 0 && React.createElement("div", { className: "checkout-review-discount" },
                    React.createElement("dt", null,
                        "Discount ",
                        React.createElement("span", null, quote.promo_code)),
                    React.createElement("dd", null,
                        "\u2212",
                        checkoutMoney(quote.discount_paise))),
                React.createElement("div", { className: "checkout-review-total" },
                    React.createElement("dt", null, "Total to pay"),
                    React.createElement("dd", null, checkoutMoney(quote.amount_paise)))) : React.createElement("button", { type: "button", className: "checkout-refresh", disabled: Boolean(busy), "aria-busy": busy === 'price', onClick: () => refreshQuote(code.trim(), 'price') },
                React.createElement(BusyLabel, { busy: busy === 'price' }, busy === 'price' ? 'Checking price…' : 'Check price again')),
            React.createElement("form", { onSubmit: proceed },
                React.createElement(Button, { className: "checkout-review-pay", type: "submit", ...(material?.Button ? { variant: 'contained' } : {}), disabled: Boolean(busy) || !validCheckoutQuote(quote) || dirtyCode, "aria-busy": busy === 'payment' },
                    React.createElement(BusyLabel, { busy: busy === 'payment' }, busy === 'payment' ? 'Preparing checkout…' : quote?.amount_paise === 0 ? 'Unlock invitation' : 'Continue to pay' + (validCheckoutQuote(quote) ? ' ' + checkoutMoney(quote.amount_paise) : '')),
                    busy !== 'payment' && React.createElement("svg", { width: "18", height: "18", viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.7", "aria-hidden": "true" },
                        React.createElement("path", { d: "M5 12h14m-6-6 6 6-6 6" })))),
            React.createElement("p", { className: "checkout-review-assurance" }, quote?.amount_paise === 0 ? 'No payment details needed.' : 'One-time payment through Razorpay.'),
            React.createElement("button", { className: "checkout-review-back", type: "button", disabled: Boolean(busy), onClick: close }, returnLabel)));
}
let activeCheckoutReview = false;
function checkoutCancelled() {
    return Object.assign(new Error('Checkout closed. Your invitation is still saved.'), { code: 'PUBLISH_CANCELLED' });
}
function requestCheckoutOrder({ projectId, templateId, quote, initialError, returnLabel }) {
    if (activeCheckoutReview)
        return Promise.reject(new Error('Finish the open checkout before starting another.'));
    activeCheckoutReview = true;
    return new Promise((resolve, reject) => {
        const previousFocus = document.activeElement;
        const mount = document.createElement('div');
        mount.className = 'checkout-review-mount';
        document.body.appendChild(mount);
        const root = ReactDOM.createRoot(mount);
        const account = window.EA.currentUser()?.id;
        let finished = false;
        const finish = (fn, result) => {
            if (finished)
                return;
            finished = true;
            window.removeEventListener('everafter:session', changed);
            window.removeEventListener('popstate', cancel);
            window.removeEventListener('pagehide', pageHide);
            Promise.resolve(entry?.close()).then(() => {
                root.unmount();
                mount.remove();
                activeCheckoutReview = false;
                if (previousFocus?.isConnected)
                    previousFocus.focus({ preventScroll: true });
                fn(result);
            });
        };
        const changed = () => { if (window.EA.currentUser()?.id !== account)
            finish(reject, new Error('Your account changed. Reopen checkout to continue.')); };
        const cancel = () => finish(reject, checkoutCancelled());
        const entry = window.EA_DIALOG_HISTORY?.open('checkout', cancel);
        const pageHide = () => { entry?.dispose(); cancel(); };
        window.addEventListener('everafter:session', changed);
        if (!entry)
            window.addEventListener('popstate', cancel);
        window.addEventListener('pagehide', pageHide);
        const ui = window.EverafterCustomerUI;
        const review = React.createElement(CheckoutReview, { projectId: projectId, templateId: templateId, initialQuote: quote, initialError: initialError, onComplete: result => finish(resolve, result), onCancel: cancel, returnLabel: returnLabel });
        root.render(ui?.ThemeProvider ? React.createElement(ui.ThemeProvider, { theme: ui.theme }, review) : review);
    });
}
async function checkoutProject({ projectId, templateId, onProgress, returnLabel }) {
    if (!projectId || !window.EA?.isLoggedIn())
        throw new Error('Sign in and save this invitation before paying.');
    const account = window.EA.currentUser?.()?.id || null;
    const purchaseKey = JSON.stringify([account, projectId]);
    if (projectCheckoutLocks.has(purchaseKey))
        return projectCheckoutLocks.get(purchaseKey);
    const originPage = window.location?.href;
    const assertStillHere = () => {
        if (window.location?.href !== originPage)
            throw checkoutCancelled();
    };
    const assertAccount = () => { if (!window.EA.isLoggedIn() || (window.EA.currentUser?.()?.id || null) !== account)
        throw new Error('Your account changed. Reopen checkout to continue.'); };
    async function confirmPayment(receipt) {
        assertAccount();
        onProgress?.('Confirming payment…');
        let verified;
        try {
            verified = await window.EA.verifyOrder(receipt.orderId, receipt.payment);
        }
        catch (error) {
            assertAccount();
            if (error.status === 400 || error.status === 404) {
                pendingPaymentConfirmations.delete(purchaseKey);
                throw new Error('The payment receipt could not be verified. Check Payments in your dashboard before trying another payment.');
            }
            throw new Error('Payment confirmation could not be checked. Retry publishing here to recheck the same payment, or check Payments in your dashboard.');
        }
        assertAccount();
        if (verified.entitled !== true)
            throw new Error('Payment confirmation is pending. Retry publishing here to recheck the same payment.');
        pendingPaymentConfirmations.delete(purchaseKey);
        return verified.project;
    }
    const task = (async () => {
        let preview, initialError;
        try {
            onProgress?.('Checking price…');
            preview = await window.EA.quoteOrder(projectId);
        }
        catch (error) {
            assertAccount();
            if (error.status && error.status < 500)
                throw error;
            initialError = 'The invitation price could not be loaded. Check your connection and try again.';
        }
        assertAccount();
        assertStillHere();
        if (preview?.alreadyPaid === true) {
            pendingPaymentConfirmations.delete(purchaseKey);
            return preview.project;
        }
        const pending = pendingPaymentConfirmations.get(purchaseKey);
        if (pending)
            return confirmPayment(pending);
        if (!initialError && !validCheckoutQuote(preview?.quote))
            throw new Error('The price could not be checked. Please try again.');
        onProgress?.('');
        const result = await window.requestCheckoutOrder({ projectId, templateId, quote: preview?.quote, initialError, returnLabel });
        assertAccount();
        assertStillHere();
        if (result.alreadyPaid === true)
            return result.project;
        const orderId = result.order?.id;
        if (!orderId || !result.key_id || !result.razorpay_order_id || !Number.isSafeInteger(result.amount) || result.amount <= 0 || result.currency !== 'INR')
            throw new Error('The payment service returned an incomplete order. Please try again.');
        onProgress?.('Opening payment…');
        const Razorpay = await loadRazorpayCheckout();
        assertAccount();
        assertStillHere();
        onProgress?.('');
        const payment = await new Promise((resolve, reject) => {
            let settled = false;
            const finish = (fn, value) => { if (!settled) {
                settled = true;
                window.removeEventListener?.('everafter:session', changed);
                fn(value);
            } };
            const changed = () => { try {
                assertAccount();
            }
            catch (error) {
                finish(reject, error);
                checkout.close();
            } };
            const checkout = new Razorpay({
                key: result.key_id, order_id: result.razorpay_order_id, amount: result.amount, currency: result.currency,
                name: 'Wedding invitation', description: (TemplateCatalog.get(templateId)?.name || 'Wedding invitation') + ' · one-time invitation payment',
                handler: response => finish(resolve, response),
                modal: { ondismiss: () => finish(reject, checkoutCancelled()) },
                theme: { color: '#294E45' }
            });
            checkout.on('payment.failed', response => { finish(reject, new Error(response?.error?.description || 'Payment failed. Please try again.')); checkout.close(); });
            window.addEventListener?.('everafter:session', changed);
            try {
                checkout.open();
            }
            catch (error) {
                finish(reject, error);
            }
        });
        const receipt = { orderId, payment };
        pendingPaymentConfirmations.set(purchaseKey, receipt);
        return confirmPayment(receipt);
    })();
    projectCheckoutLocks.set(purchaseKey, task);
    try {
        return await task;
    }
    finally {
        projectCheckoutLocks.delete(purchaseKey);
        onProgress?.('');
    }
}
Object.assign(window, { checkoutProject, requestCheckoutOrder });
