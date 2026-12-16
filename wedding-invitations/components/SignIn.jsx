function loadUser() { return window.EA?.currentUser?.() || null; }
function saveUser() { }
async function signOut() { if (window.EA?.logout)
    await window.EA.logout(); }
function SignInModal({ open, onClose, onSignedIn, profileUser }) {
    const designPreview = window.EA_UI_PREVIEW === true;
    const material = window.EverafterCustomerUI;
    const DialogSurface = material?.Dialog || 'div';
    const PrimaryButton = material?.Button || 'button';
    const Feedback = material?.Alert || 'div';
    const [mode, setMode] = React.useState("signin");
    const [codeStep, setStep] = React.useState("request");
    const [name, setName] = React.useState("");
    const [email, setEmail] = React.useState("");
    const [requestedEmail, setRequestedEmail] = React.useState("");
    const [verifiedUser, setVerifiedUser] = React.useState(null);
    const incompleteAccount = profileUser || verifiedUser;
    const step = incompleteAccount ? 'profile' : codeStep;
    const [otp, setOtp] = React.useState("");
    const [error, setError] = React.useState("");
    const [notice, setNotice] = React.useState("");
    const [activeRequest, setActiveRequest] = React.useState('');
    const busy = Boolean(activeRequest);
    const [cooldown, setCooldown] = React.useState(0);
    const dialogRef = React.useRef(null);
    const requestVersion = React.useRef(0);
    const busyRef = React.useRef(busy);
    const closeRef = React.useRef(onClose);
    closeRef.current = incompleteAccount ? null : onClose;
    function pending(action) { busyRef.current = Boolean(action); setActiveRequest(action || ''); }
    React.useEffect(() => {
        requestVersion.current++;
        if (open) {
            setMode("signin");
            setStep("request");
            setName("");
            setEmail("");
            setRequestedEmail("");
            setVerifiedUser(null);
            setOtp("");
            setError("");
            setNotice("");
            pending(false);
            setCooldown(0);
        }
        else {
            setMode("signin");
            setStep("request");
            setError("");
            setNotice("");
            setVerifiedUser(null);
            pending(false);
        }
        return () => { requestVersion.current++; };
    }, [open]);
    React.useEffect(() => {
        if (!open || material?.Dialog)
            return;
        const orig = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => { document.body.style.overflow = orig; };
    }, [open]);
    React.useEffect(() => {
        if (!open || material?.Dialog)
            return;
        const previous = document.activeElement;
        const onKey = event => {
            if (event.key === 'Escape' && !busyRef.current) {
                event.preventDefault();
                closeRef.current?.();
            }
            if (event.key !== 'Tab')
                return;
            const nodes = Array.from(dialogRef.current?.querySelectorAll('button:not([disabled]),input:not([disabled]),a[href]') || []).filter(node => !node.hidden);
            const first = nodes[0], last = nodes[nodes.length - 1];
            if (!first) {
                event.preventDefault();
                dialogRef.current?.focus();
                return;
            }
            if (event.shiftKey && (document.activeElement === first || !dialogRef.current?.contains(document.activeElement))) {
                event.preventDefault();
                last.focus();
            }
            else if (!event.shiftKey && (document.activeElement === last || !dialogRef.current?.contains(document.activeElement))) {
                event.preventDefault();
                first.focus();
            }
        };
        document.addEventListener('keydown', onKey);
        return () => { document.removeEventListener('keydown', onKey); previous?.focus?.(); };
    }, [open]);
    React.useEffect(() => {
        if (!open)
            return;
        const focus = setTimeout(() => (dialogRef.current?.querySelector('input:not([disabled])') || dialogRef.current?.querySelector('button:not([disabled])'))?.focus(), 0);
        return () => clearTimeout(focus);
    }, [open, mode, step]);
    React.useEffect(() => {
        if (!open || cooldown <= 0)
            return;
        const timer = setTimeout(() => setCooldown(value => Math.max(0, value - 1)), 1000);
        return () => clearTimeout(timer);
    }, [open, cooldown]);
    const validateEmail = (value) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value.trim());
    const isSignup = mode === "signup";
    const switchMode = (nextMode) => {
        if (busy)
            return;
        setMode(nextMode);
        setStep("request");
        setOtp("");
        setRequestedEmail("");
        setVerifiedUser(null);
        setError("");
        setNotice("");
    };
    const requestCode = async () => {
        if (designPreview || busyRef.current || (step === "verify" && cooldown > 0))
            return;
        const version = requestVersion.current;
        setError("");
        setNotice("");
        const cleanEmail = email.trim().toLowerCase();
        if (isSignup && !name.trim()) {
            setError("Please enter your name.");
            return;
        }
        if (!validateEmail(cleanEmail)) {
            setError("Please enter a valid email address.");
            return;
        }
        if (!window.EA) {
            setError("Sign-in is unavailable. Refresh the page and try again.");
            return;
        }
        pending(step === 'verify' ? 'resend' : 'request');
        try {
            const response = await window.EA.sendOTP({ email: cleanEmail });
            if (version !== requestVersion.current)
                return;
            setCooldown(60);
            setRequestedEmail(cleanEmail);
            setOtp("");
            setStep("verify");
            const isLocal = ['localhost', '127.0.0.1', '::1', '[::1]'].includes(window.location?.hostname);
            const localCode = isLocal && typeof response?.dev_otp === 'string' && /^\d{6}$/.test(response.dev_otp) ? response.dev_otp : null;
            setNotice(localCode ? `Local preview code: ${localCode}. Use this code to continue.` : `We sent a 6-digit code to ${cleanEmail}.`);
        }
        catch (err) {
            if (version === requestVersion.current) {
                if (err.status === 429) {
                    setRequestedEmail(cleanEmail);
                    setStep('verify');
                    setCooldown(Math.max(1, Number(err.retryAfter) || 60));
                    setNotice('If you already received a code at ' + cleanEmail + ', you can enter it now.');
                }
                setError(err.message || "Could not send the code. Please try again.");
            }
        }
        finally {
            if (version === requestVersion.current)
                pending(false);
        }
    };
    const saveName = async (account) => {
        if (!name.trim()) {
            setError("Please enter your name.");
            return;
        }
        const version = requestVersion.current;
        pending('profile');
        setError('');
        try {
            const { user } = await window.EA.updateProfile({ name: name.trim(), completeFor: account.id });
            if (version !== requestVersion.current)
                return;
            if (user?.id !== account.id || !user.name?.trim())
                throw new Error('Your name could not be confirmed. Please try again.');
            onSignedIn?.(user);
        }
        catch (err) {
            if (version !== requestVersion.current)
                return;
            if (err.status === 401) {
                setVerifiedUser(null);
                setStep('request');
                setOtp('');
            }
            setError(err.message || 'Could not save your name. Please try again.');
        }
        finally {
            if (version === requestVersion.current)
                pending(false);
        }
    };
    const verifyCode = async () => {
        if (designPreview || busyRef.current)
            return;
        const version = requestVersion.current;
        setError("");
        const cleanEmail = (requestedEmail || email).trim().toLowerCase();
        const cleanOtp = otp.replace(/\D/g, "").slice(0, 6);
        if (!validateEmail(cleanEmail)) {
            setError("Please enter a valid email address.");
            setStep("request");
            return;
        }
        if (cleanOtp.length !== 6) {
            setError("Enter the 6-digit code from your email.");
            return;
        }
        if (!window.EA) {
            setError("Sign-in is unavailable. Refresh the page and try again.");
            return;
        }
        pending('verify');
        try {
            const verified = await window.EA.verifyOTP(cleanEmail, cleanOtp);
            if (!verified?.user?.id)
                throw new Error('Your session could not be confirmed. Please try again.');
            if (version !== requestVersion.current)
                return;
            if (!verified.user.name?.trim()) {
                setVerifiedUser(verified.user);
                setNotice('');
                if (isSignup && name.trim())
                    await saveName(verified.user);
                return;
            }
            onSignedIn?.(verified.user);
        }
        catch (err) {
            if (version === requestVersion.current)
                setError(err.message || "Could not verify the code. Please try again.");
        }
        finally {
            if (version === requestVersion.current)
                pending(false);
        }
    };
    const submit = () => {
        if (busyRef.current || designPreview)
            return;
        if (incompleteAccount)
            return saveName(incompleteAccount);
        if (step === "verify")
            return verifyCode();
        return requestCode();
    };
    const leaveAccount = async () => {
        if (busyRef.current)
            return;
        const version = requestVersion.current;
        pending('logout');
        setError('');
        try {
            await window.EA.logout();
            if (version === requestVersion.current) {
                setVerifiedUser(null);
                onClose?.();
            }
        }
        catch (err) {
            if (version === requestVersion.current)
                setError(err.message || 'Could not sign out. Please try again.');
        }
        finally {
            if (version === requestVersion.current)
                pending(false);
        }
    };
    if (!open)
        return null;
    const title = designPreview ? "You’re in the design preview" : step === "profile" ? "Finish your account" : step === "verify"
        ? "Enter your code"
        : (isSignup ? "Create your account" : "Sign in to Everafter");
    const description = designPreview
        ? "Account sign-in is unavailable in this preview. You can keep exploring templates and editing your invitation, but changes are not saved to an account."
        : step === "profile"
            ? "What name should we use for your Everafter account?"
            : step === "verify"
                ? "Use your one-time code to continue."
                : (isSignup
                    ? "Enter your name and email. We’ll send a code to verify your email."
                    : "Enter your email to receive a one-time sign-in code.");
    const close = () => { if (!busyRef.current)
        closeRef.current?.(); };
    const pendingLabel = { request: 'Sending code…', resend: 'Resending code…', verify: 'Verifying…', profile: 'Saving your name…', logout: 'Signing out…' }[activeRequest];
    const dialogLabels = { 'aria-labelledby': 'signin-title', 'aria-describedby': 'signin-description' };
    const surfaceProps = material?.Dialog
        ? { open: true, onClose: close, ...dialogLabels, slotProps: { paper: { className: 'customer-auth-paper' } } }
        : { className: 'signin-overlay account-auth-overlay', onClick: event => { if (event.target === event.currentTarget)
                close(); } };
    const view = (React.createElement(DialogSurface, { ...surfaceProps },
        React.createElement("div", { ref: dialogRef, className: "signin-modal account-auth-modal", ...(!material?.Dialog ? { role: 'dialog', 'aria-modal': true, ...dialogLabels } : {}), tabIndex: -1 },
            !incompleteAccount && React.createElement("button", { type: "button", className: "signin-close", onClick: close, "aria-label": "Close sign-in", disabled: busy }, "\u00D7"),
            React.createElement("div", { className: "signin-logo" },
                React.createElement(EverafterBrand, null),
                React.createElement("span", null,
                    "Invitations",
                    React.createElement("small", { style: { display: "block", fontSize: 10 } }, "Digital wedding invitations"))),
            React.createElement("div", { className: "signin-step" },
                React.createElement("h2", { id: "signin-title", className: "serif", style: { fontSize: 30, fontWeight: 500, marginBottom: 6 } }, title),
                React.createElement("p", { id: "signin-description", className: "muted", style: { fontSize: 14, marginBottom: 24 } }, description),
                designPreview ? (React.createElement("button", { type: "button", className: "signin-btn-primary", onClick: onClose }, "Return to your preview")) : React.createElement(React.Fragment, null,
                    step === "request" && (React.createElement("div", { className: "signin-mode-switch", role: "group", "aria-label": "Account access" },
                        React.createElement("button", { type: "button", "aria-pressed": mode === "signin", disabled: busy, className: mode === "signin" ? "active" : "", onClick: () => switchMode("signin") }, "Sign in"),
                        React.createElement("button", { type: "button", "aria-pressed": mode === "signup", disabled: busy, className: mode === "signup" ? "active" : "", onClick: () => switchMode("signup") }, "Create account"))),
                    React.createElement("span", { className: "ea-loading-announcement", role: "status" }, pendingLabel),
                    React.createElement("form", { "aria-busy": busy, onSubmit: (e) => { e.preventDefault(); submit(); } },
                        step === "request" || step === "profile" ? (React.createElement(React.Fragment, null,
                            (isSignup || step === 'profile') && (React.createElement("label", { className: "signin-field" },
                                React.createElement("span", null, "Name"),
                                React.createElement("input", { type: "text", placeholder: "Your name", value: name, onChange: (e) => setName(e.target.value), disabled: busy, autoComplete: "name", maxLength: 100, required: true }))),
                            step === 'request' && React.createElement("label", { className: "signin-field" },
                                React.createElement("span", null, "Email"),
                                React.createElement("input", { type: "email", placeholder: "you@example.com", value: email, onChange: (e) => setEmail(e.target.value), disabled: busy, autoComplete: "email", inputMode: "email", autoCapitalize: "none", spellCheck: false, maxLength: 254, required: true })))) : (React.createElement(React.Fragment, null,
                            React.createElement("div", { className: "signin-code-target" },
                                React.createElement("span", null, requestedEmail),
                                React.createElement("button", { type: "button", className: "signin-inline-action", onClick: () => { setStep("request"); setOtp(""); setError(""); setNotice(""); }, disabled: busy }, "Change email")),
                            React.createElement("label", { className: "signin-field" },
                                React.createElement("span", null, "6-digit code"),
                                React.createElement("input", { className: "signin-otp-input", type: "text", inputMode: "numeric", pattern: "[0-9]*", maxLength: "6", placeholder: "000000", value: otp, onChange: (e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6)), disabled: busy, autoComplete: "one-time-code" })))),
                        notice && React.createElement(Feedback, { className: "signin-notice", ...(material?.Alert ? { severity: 'info' } : {}), role: "status" }, notice),
                        error && React.createElement(Feedback, { className: "signin-error", ...(material?.Alert ? { severity: 'error' } : {}), role: "alert" }, error),
                        React.createElement(PrimaryButton, { type: "submit", className: "signin-btn-primary", ...(material?.Button ? { variant: 'contained' } : {}), disabled: busy, "aria-busy": busy && activeRequest !== 'resend' },
                            React.createElement(window.EverafterLoading.BusyLabel, { busy: busy && activeRequest !== 'resend' }, busy && activeRequest !== 'resend' ? pendingLabel : (step === 'profile' ? 'Save name and continue' : step === "verify" ? "Verify and continue" : "Send email code")))),
                    step === 'profile' ? React.createElement("p", { className: "signin-fineprint" },
                        incompleteAccount.email,
                        " \u00B7 ",
                        React.createElement("button", { type: "button", className: "signin-inline-action", disabled: busy, onClick: leaveAccount }, "Sign out")) : step === "verify" ? (React.createElement("p", { className: "signin-fineprint" },
                        "Did not get the code?",
                        " ",
                        React.createElement("button", { type: "button", className: "signin-inline-action", onClick: requestCode, disabled: busy || cooldown > 0, "aria-busy": activeRequest === 'resend' },
                            React.createElement(window.EverafterLoading.BusyLabel, { busy: activeRequest === 'resend' }, activeRequest === 'resend' ? pendingLabel : cooldown > 0 ? `Resend in ${cooldown}s` : "Resend code")))) : null)))));
    return material?.ThemeProvider ? React.createElement(material.ThemeProvider, { theme: material.theme }, view) : view;
}
Object.assign(window, { SignInModal, loadUser, saveUser, signOut });
