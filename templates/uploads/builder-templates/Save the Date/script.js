/**
 * ============================================================
 * SAVE THE DATE — LUXURY ASSET-BASED WEDDING INVITATION
 * Interactive Cinematic Experience, Synchronized Progressive Wipe & Asset-Based Opening
 * ============================================================
 */

(function () {
    'use strict';

    const Runtime = window.EASaveTheDateRuntime;
    const Model = window.SaveTheDateModel;
    let context = null;
    let state = {};
    let currentConfig = null;
    let audioRequest = 0;
    let activeModal = null;
    let modalTrigger = null;
    let isPlaying = false;
    const JOURNEY_DURATION_MS = 13200;
    const JOURNEY_START_Y = -45;
    const JOURNEY_END_Y = 63;
    const MOTION = Runtime?.view.staticMode ? { matches: true, addEventListener() {} } : window.matchMedia('(prefers-reduced-motion: reduce)');
    let journeyFrameId = null;
    const openingTimers = new Set();
    const openingCueAnimations = new Set();
    let openingFrameId = null;
    let openingVersion = 0;
    let refreshPetalMotion = () => {};
    let journeyRevealTimer = null;
    let journeyVersion = 0;
    let experienceStarted = false;
    let audioFadeInterval = null;
    let nativeMusic = null;

    // Pointer coordinates for interactive petals
    let pointer = { x: -1000, y: -1000, active: false };

    // DOM Elements
    const elements = {
        audio: document.getElementById('bgAudio'),
        audioToggleBtn: document.getElementById('audioToggleBtn'),
        soundWave: document.getElementById('soundWave'),
        mutedIcon: document.getElementById('mutedIcon'),
        openingCurtain: document.getElementById('openingCurtain'),
        stage: document.getElementById('stageViewport'),
        invitationLetter: document.getElementById('invitationLetter'),
        startExperienceBtn: document.getElementById('startExperienceBtn'),
        sealCardCouple: document.getElementById('sealCardCouple'),
        envelopeMonogram: document.getElementById('envelopeMonogram'),
        carWrapper: document.getElementById('carWrapper'),
        scriptLayer: document.getElementById('scriptLayer'),
        textLayer: document.getElementById('textLayer'),
        petalsCanvas: document.getElementById('petalsCanvas'),
        displayQuote: document.getElementById('displayQuote'),
        displayDay: document.getElementById('displayDay'),
        displayMonth: document.getElementById('displayMonth'),
        displayYear: document.getElementById('displayYear'),
        displayGroom: document.getElementById('displayGroom'),
        displaySep: document.getElementById('displaySep'),
        displayBride: document.getElementById('displayBride'),
        displayFooter: document.getElementById('displayFooter'),
        displayDateContainer: document.getElementById('displayDateContainer'),
        displayNames: document.getElementById('displayNames'),
        calendarQuickBtn: document.getElementById('calendarQuickBtn'),
        calendarModal: document.getElementById('calendarModal'),
        photoModal: document.getElementById('photoModal'),
        keepsakePhoto: document.getElementById('keepsakePhoto'),
        polaroidCaption: document.getElementById('polaroidCaption'),
        googleCalLink: document.getElementById('googleCalLink'),
        icalBtn: document.getElementById('icalBtn')
    };

    // ================= 1. INITIALIZATION & URL PARAMS =================
    function init() {
        if (!Runtime || !Model) { Runtime?.fail(); return; }
        document.documentElement.classList.toggle('save-date-static', Runtime.view.staticMode);
        context = Runtime.mount(applyConfig, showPreviewSection, elements.audioToggleBtn);
        if (!context) return;
        initCopyFitting();
        initInteractivePetals();
        bindEvents();
        if (context.view.publicRequest) {
            nativeMusic = window.EverafterDemoMusic?.attach({
                enabled: currentConfig.music?.enabled !== false && !!elements.audio.getAttribute('src'),
                control: elements.audioToggleBtn,
                play: playAudioWithFadeIn,
                pause: stopNativeMusic,
                isPlaying: () => !elements.audio.paused,
                onState: syncAudioControl
            });
        }
        if (!nativeMusic) window.EAMusic?.registerNative(stopNativeMusic);
        if (context.view.skipIntro || !currentConfig.sections.opening) {
            experienceStarted = true;
            completeOpening(true);
        }
        for (const id of ['roadImg', 'carImg', 'scriptImg']) {
            document.getElementById(id)?.decode?.().catch(() => {});
        }
        if (context.view.section) showPreviewSection(context.view.section);
        context.ready();
    }

    function applyConfig(config) {
        currentConfig = config;
        const day = Model.dayParts(config.couple.date);
        const invitation = Model.models['save-the-date'];
        const showWords = invitation.isSectionEnabled(config, 'words');
        const showPhoto = invitation.isSectionEnabled(config, 'photos');
        state = {
            groom: config.couple.groom || 'Your name', bride: config.couple.bride || 'Partner name',
            sep: config.separator, day: day ? Model.ordinalDay(config.couple.date) : '',
            month: day?.month || '', year: day?.year || '', quote: showWords ? config.quote : '',
            footer: showWords ? config.footer : '', accentColor: config.accentColor,
            customPhoto: showPhoto ? config.photos[0]?.src || '' : '', caption: config.photos[0]?.caption || ''
        };
        elements.scriptLayer.hidden = !showWords;
        elements.displayGroom.textContent = state.groom;
        elements.displaySep.textContent = state.sep;
        elements.displayBride.textContent = state.bride;
        const ordinal = String(state.day).match(/^(\d{1,2})(st|nd|rd|th)$/i);
        elements.displayDay.textContent = ordinal ? ordinal[1] : state.day;
        if (ordinal) {
            const suffix = document.createElement('span'); suffix.className = 'date-ordinal';
            suffix.textContent = ordinal[2]; elements.displayDay.append(suffix);
        }
        elements.displayMonth.textContent = state.month;
        elements.displayYear.textContent = state.year;
        elements.displayQuote.textContent = state.quote;
        elements.displayQuote.hidden = !showWords || (!state.quote && !config.presentation?.['letter-message']?.text);
        elements.displayFooter.textContent = state.footer;
        elements.displayFooter.hidden = !showWords || (!state.footer && !config.presentation?.['letter-closing']?.text);
        elements.displayDateContainer.hidden = !day;
        const names = `${state.groom} ${state.sep} ${state.bride}`;
        elements.sealCardCouple.textContent = names;
        const segmenter = typeof Intl.Segmenter === 'function' ? new Intl.Segmenter(undefined, { granularity: 'grapheme' }) : null;
        const initial = name => segmenter ? (segmenter.segment(name.trim())[Symbol.iterator]().next().value?.segment || '') : (Array.from(name.trim())[0] || '');
        const monogramParts = [initial(state.groom), state.sep, initial(state.bride)].map((value, index) => {
            const part = document.createElement('span');
            part.className = ['seal-first-initial', 'seal-name-separator', 'seal-second-initial'][index];
            part.textContent = value;
            return part;
        });
        elements.envelopeMonogram.replaceChildren(...monogramParts);
        document.querySelectorAll('.date-part').forEach(el => el.style.color = state.accentColor);
        const hasPhoto = Boolean(state.customPhoto);
        elements.polaroidCaption.textContent = state.caption || names;
        if (hasPhoto) elements.keepsakePhoto.src = window.EA_APP?.mediaUrl?.(state.customPhoto) || state.customPhoto;
        else { elements.keepsakePhoto.removeAttribute('src'); closeModal(elements.photoModal); }
        elements.keepsakePhoto.alt = state.caption || 'Our photograph';
        elements.displayNames.toggleAttribute('tabindex', hasPhoto);
        if (hasPhoto) {
            elements.displayNames.tabIndex = 0;
            elements.displayNames.setAttribute('role', 'button');
            elements.displayNames.setAttribute('aria-haspopup', 'dialog');
            elements.displayNames.title = 'Our photograph';
        } else {
            elements.displayNames.removeAttribute('role'); elements.displayNames.removeAttribute('aria-haspopup');
            elements.displayNames.removeAttribute('title');
        }
        document.title = 'Save the Date · ' + names;
        document.querySelector('meta[property="og:title"]')?.setAttribute('content', document.title);
        document.querySelector('meta[property="og:description"]')?.setAttribute('content', [state.quote, config.couple.date, state.footer].filter(Boolean).join(' · '));
        document.querySelector('meta[name="description"]')?.setAttribute('content', [state.quote, state.footer].filter(Boolean).join(' '));
        updateCalendarLinks();
        fitInvitationCopy();
        if (context && !config.sections.opening && !experienceStarted) { experienceStarted = true; completeOpening(true); }
    }

    function showPreviewSection(id) {
        if (!Runtime.view.preview) return;
        closeModal(activeModal);
        if (id === 'opening' && currentConfig.sections.opening) {
            cancelOpening(); cancelJourney(); stopNativeMusic();
            experienceStarted = false;
            elements.stage.classList.add('is-resetting');
            elements.stage.classList.remove('is-unsealing', 'is-extracting', 'is-open');
            elements.invitationLetter.style.transition = 'none';
            elements.invitationLetter.setAttribute('inert', '');
            document.querySelector('.top-nav-bar').setAttribute('inert', '');
            elements.openingCurtain.removeAttribute('inert');
            elements.openingCurtain.removeAttribute('aria-hidden');
            elements.startExperienceBtn.disabled = false;
            elements.startExperienceBtn.setAttribute('aria-expanded', 'false');
            for (const node of elements.startExperienceBtn.querySelectorAll('.seal-medallion, .seal-hand-gesture')) node.removeAttribute('style');
            elements.textLayer.classList.remove('visible');
            elements.carWrapper.classList.remove('parked', 'driving');
            elements.carWrapper.parentElement.style.transform = `translateY(${JOURNEY_START_Y}%)`;
            elements.scriptLayer.style.clipPath = 'inset(0)';
            void elements.invitationLetter.offsetWidth;
            elements.invitationLetter.style.removeProperty('transition');
            elements.stage.classList.remove('is-resetting');
            refreshPetalMotion();
        } else {
            experienceStarted = true; completeOpening(true);
            if (id === 'photos' && state.customPhoto) openModal(elements.photoModal);
        }
    }

    function fitInvitationCopy() {
        const recipientCopy = elements.openingCurtain.querySelector('.envelope-recipient-copy');
        const recipient = recipientCopy?.parentElement;
        if (recipient?.clientHeight && recipientCopy.offsetHeight) {
            // Preserve the envelope's fixed recipient slot and scale its full
            // inscription together; long names cannot climb into the seal.
            const scale = Math.min(1, recipient.clientHeight / recipientCopy.offsetHeight);
            recipientCopy.style.transform = scale < 1 ? `scale(${scale})` : '';
        }
        const card = elements.textLayer.querySelector('.text-content-card');
        const scene = elements.textLayer.parentElement;
        if (!card || !scene.clientHeight || !card.offsetHeight) return;
        const top = parseFloat(getComputedStyle(elements.textLayer).paddingTop) || 0;
        const available = scene.clientHeight * JOURNEY_END_Y / 100 - top - scene.clientWidth * 0.04;
        if (available <= 0) return;
        // Scale the complete letter only when its natural layout reaches the car.
        // offsetHeight remains unscaled, so repeated edits cannot compound it.
        const scale = Math.min(1, available / card.offsetHeight);
        card.style.transform = scale < 1 ? `scale(${scale})` : '';
    }

    function initCopyFitting() {
        const scene = elements.textLayer.parentElement;
        if (typeof ResizeObserver === 'function') {
            const observer = new ResizeObserver(fitInvitationCopy);
            const targets = [
                scene,
                elements.textLayer.querySelector('.text-content-card'),
                elements.openingCurtain.querySelector('.envelope-recipient-copy')
            ].filter(Boolean);
            const observe = () => targets.forEach(target => observer.observe(target));
            observe();
            window.addEventListener('pagehide', () => observer.disconnect());
            window.addEventListener('pageshow', () => {
                observe();
                fitInvitationCopy();
            });
        } else {
            window.addEventListener('resize', fitInvitationCopy);
        }
        if (document.fonts) {
            document.fonts.ready.then(fitInvitationCopy);
            document.fonts.addEventListener('loadingdone', fitInvitationCopy);
        }
    }

    // ================= 2. CINEMATIC DRIVE & PROGRESSIVE WIPE =================
    function releaseOpeningCue() {
        // Freeze the actual idle/pressed pose before disabling the button. Resetting
        // its looping CSS animation would jump to a different hand and wax pose.
        const unit = elements.stage.clientWidth / 100;
        const parts = [
            { selector: '.seal-medallion', y: -1.6 * unit, scale: 1.025, duration: 480 },
            { selector: '.seal-hand-gesture', y: 2.4 * unit, scale: 1, duration: 420 }
        ].map(part => {
            const node = elements.startExperienceBtn.querySelector(part.selector);
            const pose = getComputedStyle(node);
            return { ...part, node, transform: pose.transform, translate: pose.translate,
                scaleValue: pose.scale, opacity: pose.opacity };
        });
        for (const part of parts) {
            Object.assign(part.node.style, {
                transform: part.transform, translate: part.translate, scale: part.scaleValue,
                opacity: part.opacity, animation: 'none', transition: 'none'
            });
            if (MOTION.matches || !part.node.animate || !window.DOMMatrixReadOnly) continue;
            const destination = new DOMMatrixReadOnly(part.transform)
                .translate(0, part.y).scale(part.scale).toString();
            const animation = part.node.animate(
                [{ transform: part.transform }, { transform: destination }],
                { duration: part.duration, easing: 'cubic-bezier(.2, 0, .2, 1)', fill: 'forwards' }
            );
            openingCueAnimations.add(animation);
        }
    }

    function cancelOpening() {
        openingVersion++;
        if (openingFrameId !== null) cancelAnimationFrame(openingFrameId);
        openingFrameId = null;
        for (const timer of openingTimers) clearTimeout(timer);
        openingTimers.clear();
        for (const animation of openingCueAnimations) animation.cancel();
        openingCueAnimations.clear();
    }

    function completeOpening(immediate = false) {
        cancelOpening();
        if (immediate) elements.invitationLetter?.style.setProperty('transition', 'none');
        // The extraction's 2.3s transform ends around 3.52s. Only after that do
        // controls become available and the car begin on the stationary letter.
        elements.stage.classList.add('is-unsealing', 'is-extracting', 'is-open');
        elements.invitationLetter?.removeAttribute('inert');
        document.querySelector('.top-nav-bar')?.removeAttribute('inert');
        elements.openingCurtain.setAttribute('aria-hidden', 'true');
        elements.openingCurtain.setAttribute('inert', '');
        refreshPetalMotion();
        fitInvitationCopy();
        if (immediate) {
            cancelJourney();
            parkCar();
            elements.textLayer.classList.add('visible');
        } else {
            playJourneyAnimation();
        }
    }

    function startExperience() {
        if (experienceStarted) return;
        experienceStarted = true;
        releaseOpeningCue();
        elements.startExperienceBtn.disabled = true;
        elements.startExperienceBtn.setAttribute('aria-expanded', 'true');
        elements.stage.classList.add('is-unsealing');
        if (!nativeMusic) playAudioWithFadeIn();
        if (MOTION.matches) {
            completeOpening(true);
            return;
        }
        const version = ++openingVersion;
        // Some browsers update the media query before dispatching its change
        // event. During the brief opening, stop motion on that very next frame.
        const watchOpeningMotion = () => {
            openingFrameId = null;
            if (version !== openingVersion) return;
            if (MOTION.matches) completeOpening(true);
            else openingFrameId = requestAnimationFrame(watchOpeningMotion);
        };
        openingFrameId = requestAnimationFrame(watchOpeningMotion);
        const schedule = (callback, delay) => {
            const timer = setTimeout(() => {
                openingTimers.delete(timer);
                if (version === openingVersion) callback();
            }, delay);
            openingTimers.add(timer);
        };
        schedule(() => {
            elements.stage.classList.add('is-extracting');
            refreshPetalMotion();
        }, 1220);
        schedule(() => {
            // A busy browser may start the CSS transition a frame late. Wait
            // for that actual extraction rather than moving the car with it.
            const transitions = elements.invitationLetter?.getAnimations?.().filter(
                animation => animation.transitionProperty === 'transform' && animation.playState !== 'finished'
            ) || [];
            if (transitions.length) {
                Promise.allSettled(transitions.map(animation => animation.finished)).then(() => {
                    if (version === openingVersion) completeOpening(false);
                });
            } else {
                completeOpening(false);
            }
        }, 3540);
    }

    function cancelJourney() {
        journeyVersion++;
        if (journeyFrameId !== null) cancelAnimationFrame(journeyFrameId);
        clearTimeout(journeyRevealTimer);
        journeyFrameId = journeyRevealTimer = null;
    }

    function parkCar() {
        elements.carWrapper.parentElement.style.transform = `translateY(${JOURNEY_END_Y}%)`;
        elements.carWrapper.parentElement.style.removeProperty('will-change');
        elements.carWrapper.classList.remove('driving');
        elements.carWrapper.classList.add('parked');
        elements.scriptLayer.style.clipPath = 'inset(100% 0 0 0)';
    }

    function playJourneyAnimation() {
        cancelJourney();
        const version = journeyVersion;
        const layer = elements.carWrapper.parentElement;
        elements.carWrapper.classList.remove('parked', 'driving');
        elements.carWrapper.style.transition = 'none';
        elements.carWrapper.style.top = '0';
        layer.style.transform = `translateY(${JOURNEY_START_Y}%)`;
        elements.scriptLayer.style.clipPath = 'inset(0 0 0 0)';
        elements.textLayer.classList.remove('visible');

        if (MOTION.matches) {
            parkCar();
            elements.textLayer.classList.add('visible');
            return;
        }

        layer.style.willChange = 'transform';
        elements.carWrapper.classList.add('driving');
        let startTime = null;
        function drive(now) {
            if (version !== journeyVersion) return;
            if (MOTION.matches) {
                completeOpening(true);
                return;
            }
            if (startTime === null) startTime = now;
            const progress = Math.min(1, (now - startTime) / JOURNEY_DURATION_MS);
            // Uniform distance per elapsed second for the entire journey.
            // There is no easing, acceleration, idle drift or replay affordance.
            layer.style.transform = `translateY(${JOURNEY_START_Y + (JOURNEY_END_Y - JOURNEY_START_Y) * progress}%)`;

            // Read the composited car after positioning, not its old layout top.
            // Current bounds keep the lettering wipe aligned through rotation.
            const car = elements.carWrapper.getBoundingClientRect();
            const script = elements.scriptLayer.getBoundingClientRect();
            const bumperInset = script.width * (20 / 480);
            const wiped = Math.max(0, Math.min(script.height, car.bottom - script.top - bumperInset));
            elements.scriptLayer.style.clipPath = `inset(${wiped}px 0 0 0)`;

            if (progress < 1) {
                journeyFrameId = requestAnimationFrame(drive);
            } else {
                journeyFrameId = null;
                parkCar();
                journeyRevealTimer = setTimeout(() => {
                    if (version === journeyVersion) elements.textLayer.classList.add('visible');
                    journeyRevealTimer = null;
                }, 250);
            }
        }
        journeyFrameId = requestAnimationFrame(drive);
    }

    // ================= 3. AUDIO MANAGEMENT =================
    function syncAudioControl() {
        if (window.EAMusic?.suppressesNative()) return;
        isPlaying = !elements.audio.paused;
        elements.audioToggleBtn.classList.toggle('muted', !isPlaying);
        elements.audioToggleBtn.setAttribute('aria-pressed', String(isPlaying));
        elements.audioToggleBtn.setAttribute('aria-label', isPlaying ? 'Pause music' : 'Play music');
    }
    function stopNativeMusic() {
        audioRequest++;
        clearInterval(audioFadeInterval); audioFadeInterval = null;
        elements.audio.pause(); syncAudioControl();
    }
    function playAudioWithFadeIn() {
        if (Runtime.view.silent || window.EAMusic?.suppressesNative() || document.hidden) return;
        clearInterval(audioFadeInterval);
        const request = ++audioRequest;
        elements.audio.volume = 0.05;
        return elements.audio.play().then(() => {
            if (request !== audioRequest || document.hidden || window.EAMusic?.suppressesNative()) { elements.audio.pause(); return; }
            syncAudioControl();
            audioFadeInterval = setInterval(() => {
                elements.audio.volume = Math.min(0.65, elements.audio.volume + 0.04);
                if (elements.audio.volume >= 0.65) { clearInterval(audioFadeInterval); audioFadeInterval = null; }
            }, 80);
        }).catch(() => { if (request === audioRequest) syncAudioControl(); });
    }
    function toggleAudio() {
        if (window.EAMusic?.suppressesNative()) return;
        if (nativeMusic) nativeMusic.toggle();
        else if (elements.audio.paused) playAudioWithFadeIn(); else stopNativeMusic();
    }

    // ================= 4. INTERACTIVE FALLING PETALS SIMULATION =================
    function initInteractivePetals() {
        const canvas = elements.petalsCanvas;
        const interactionSurface = canvas.parentElement;
        const ctx = canvas.getContext('2d');
        if (!ctx) return;
        let width = canvas.width = canvas.parentElement.clientWidth;
        let height = canvas.height = canvas.parentElement.clientHeight;
        let petalFrameId = null;
        let previousFrameTime = null;

        window.addEventListener('resize', () => {
            width = canvas.width = canvas.parentElement.clientWidth;
            height = canvas.height = canvas.parentElement.clientHeight;
            syncPetalMotion();
        });

        // Touch & Mouse Interaction Listeners
        const getCanvasCoords = (e) => {
            const rect = canvas.getBoundingClientRect();
            const clientX = e.touches ? e.touches[0].clientX : e.clientX;
            const clientY = e.touches ? e.touches[0].clientY : e.clientY;
            return {
                x: clientX - rect.left,
                y: clientY - rect.top
            };
        };

        interactionSurface.addEventListener('mousemove', (e) => {
            const coords = getCanvasCoords(e);
            pointer.x = coords.x;
            pointer.y = coords.y;
            pointer.active = true;
        });

        interactionSurface.addEventListener('mouseleave', () => {
            pointer.active = false;
        });

        interactionSurface.addEventListener('touchmove', (e) => {
            const coords = getCanvasCoords(e);
            pointer.x = coords.x;
            pointer.y = coords.y;
            pointer.active = true;
        }, { passive: true });

        interactionSurface.addEventListener('touchend', () => {
            pointer.active = false;
        });

        // Petal Particle configuration
        const petalCount = 32;
        const petals = [];

        // Realistic soft romantic pink tones
        const petalColors = [
            { r: 236, g: 178, b: 188, a: 0.85 },
            { r: 246, g: 198, b: 206, a: 0.88 },
            { r: 222, g: 156, b: 170, a: 0.80 },
            { r: 254, g: 222, b: 226, a: 0.92 },
            { r: 210, g: 142, b: 154, a: 0.75 }
        ];

        function createPetal(initialY) {
            const color = petalColors[Math.floor(Math.random() * petalColors.length)];
            return {
                x: Math.random() * width,
                y: initialY !== undefined ? initialY : -20 - Math.random() * 50,
                vx: 0,
                vy: 0,
                size: 7.5 + Math.random() * 9.5,
                speedY: 0.85 + Math.random() * 1.35,
                speedX: -0.3 + Math.random() * 0.7,
                swaySpeed: 0.014 + Math.random() * 0.026,
                swayAngle: Math.random() * Math.PI * 2,
                swayDist: 16 + Math.random() * 26,
                rotationX: Math.random() * 360,
                rotationY: Math.random() * 360,
                rotationZ: Math.random() * 360,
                rotSpeedX: -0.8 + Math.random() * 1.6,
                rotSpeedY: -1.2 + Math.random() * 2.4,
                rotSpeedZ: -0.6 + Math.random() * 1.2,
                color: color
            };
        }

        for (let i = 0; i < petalCount; i++) {
            petals.push(createPetal(Math.random() * height));
        }

        function drawPetal(p) {
            ctx.save();
            ctx.translate(p.x, p.y);

            // 3D scale transformation projection
            const radX = p.rotationX * Math.PI / 180;
            const radY = p.rotationY * Math.PI / 180;
            const radZ = p.rotationZ * Math.PI / 180;

            ctx.rotate(radZ);
            ctx.scale(Math.cos(radX), Math.cos(radY));

            // Draw organic rose petal curve
            ctx.beginPath();
            ctx.moveTo(0, -p.size);
            ctx.bezierCurveTo(p.size * 0.9, -p.size * 0.7, p.size * 0.9, p.size * 0.5, 0, p.size);
            ctx.bezierCurveTo(-p.size * 0.9, p.size * 0.5, -p.size * 0.9, -p.size * 0.7, 0, -p.size);
            ctx.closePath();

            // Gradient shading on petal
            const grad = ctx.createRadialGradient(-2, -3, 1, 0, 0, p.size);
            grad.addColorStop(0, `rgba(${p.color.r + 20}, ${p.color.g + 20}, ${p.color.b + 20}, ${p.color.a})`);
            grad.addColorStop(1, `rgba(${p.color.r - 20}, ${p.color.g - 20}, ${p.color.b - 20}, ${p.color.a * 0.9})`);

            ctx.fillStyle = grad;
            ctx.fill();

            ctx.restore();
        }

        function animate(now) {
            petalFrameId = null;
            if (document.hidden || !elements.stage.classList.contains('is-extracting')) return;
            const step = previousFrameTime === null ? 1 : Math.min(2, (now - previousFrameTime) / (1000 / 60));
            previousFrameTime = now;
            ctx.clearRect(0, 0, width, height);

            for (let i = 0; i < petals.length; i++) {
                const p = petals[i];

                // Interactive repulsion from mouse / finger touch
                if (!MOTION.matches && pointer.active) {
                    const dx = p.x - pointer.x;
                    const dy = p.y - pointer.y;
                    const dist = Math.sqrt(dx * dx + dy * dy);
                    const maxDist = 90;

                    if (dist < maxDist && dist > 1) {
                        const force = (1 - dist / maxDist) * 3.5;
                        p.vx += (dx / dist) * force * step;
                        p.vy += (dy / dist) * force * step;
                        p.rotationZ += 4 * step;
                    }
                }

                if (!MOTION.matches) {
                    // Match the petal pace across high-refresh-rate devices.
                    p.vx *= Math.pow(0.92, step);
                    p.vy *= Math.pow(0.92, step);
                    p.y += (p.speedY + p.vy) * step;
                    p.swayAngle += p.swaySpeed * step;
                    p.x += (Math.sin(p.swayAngle) * (p.swayDist * 0.04) + p.speedX + p.vx) * step;
                    p.rotationX += p.rotSpeedX * step;
                    p.rotationY += p.rotSpeedY * step;
                    p.rotationZ += p.rotSpeedZ * step;
                }

                // Recycle petal when it leaves screen
                if (p.y > height + 25 || p.x < -30 || p.x > width + 30) {
                    petals[i] = createPetal(-20);
                }

                drawPetal(p);
            }

            if (!MOTION.matches) petalFrameId = requestAnimationFrame(animate);
        }

        function syncPetalMotion() {
            if (petalFrameId !== null) cancelAnimationFrame(petalFrameId);
            petalFrameId = null;
            previousFrameTime = null;
            if (!document.hidden) animate(performance.now());
        }
        refreshPetalMotion = syncPetalMotion;
        document.addEventListener('visibilitychange', syncPetalMotion);
        MOTION.addEventListener('change', syncPetalMotion);
        window.addEventListener('pagehide', () => {
            if (petalFrameId !== null) cancelAnimationFrame(petalFrameId);
            petalFrameId = null;
        });
        window.addEventListener('pageshow', syncPetalMotion);
        syncPetalMotion();
    }

    // ================= 5. ALL-DAY CALENDAR & GUEST CONTROLS =================
    function updateCalendarLinks() {
        const event = Model.calendarEvent(currentConfig);
        elements.calendarQuickBtn.hidden = !event;
        if (event) {
            elements.displayDateContainer.setAttribute('role', 'button');
            elements.displayDateContainer.tabIndex = 0;
            elements.displayDateContainer.setAttribute('aria-haspopup', 'dialog');
            elements.displayDateContainer.title = 'Save to your calendar';
        } else {
            for (const attribute of ['role', 'tabindex', 'aria-haspopup', 'title']) elements.displayDateContainer.removeAttribute(attribute);
        }
        if (!event) { elements.googleCalLink.removeAttribute('href'); closeModal(elements.calendarModal); return; }
        const params = new URLSearchParams({ action: 'TEMPLATE', text: event.title, dates: event.start + '/' + event.end, details: event.description });
        elements.googleCalLink.href = 'https://calendar.google.com/calendar/render?' + params;
    }
    function downloadCalendar() {
        const content = Model.calendarFile(currentConfig, { uid: String(context?.project?.id || 'preview') + '@everafter.makebiodata.shop' });
        if (!content) return;
        const href = URL.createObjectURL(new Blob([content], { type: 'text/calendar;charset=utf-8' }));
        const link = document.createElement('a'); link.href = href; link.download = 'save-the-date.ics';
        document.body.append(link); link.click(); link.remove();
        setTimeout(() => URL.revokeObjectURL(href), 1000);
    }
    function bindEvents() {
        elements.startExperienceBtn.addEventListener('click', startExperience);
        const syncVisibility = () => {
            elements.stage.classList.toggle('is-backgrounded', document.hidden);
            if (document.hidden && !nativeMusic) stopNativeMusic();
        };
        document.addEventListener('visibilitychange', syncVisibility); syncVisibility();
        elements.audioToggleBtn.addEventListener('click', toggleAudio);
        ['playing', 'pause', 'error', 'ended'].forEach(event => elements.audio.addEventListener(event, syncAudioControl));
        const showCalendar = () => { if (Model.calendarEvent(currentConfig)) openModal(elements.calendarModal); };
        const showPhoto = () => { if (state.customPhoto) openModal(elements.photoModal); };
        elements.displayDateContainer.addEventListener('click', showCalendar);
        elements.displayNames.addEventListener('click', showPhoto);
        for (const [node, action] of [[elements.displayDateContainer, showCalendar], [elements.displayNames, showPhoto]]) {
            node.addEventListener('keydown', event => { if (['Enter', ' '].includes(event.key)) { event.preventDefault(); action(); } });
        }
        elements.calendarQuickBtn.addEventListener('click', showCalendar);
        elements.icalBtn.addEventListener('click', downloadCalendar);
        elements.keepsakePhoto.addEventListener('error', () => { elements.keepsakePhoto.hidden = true; elements.polaroidCaption.textContent = 'This photograph could not load. Please try again later.'; });
        elements.keepsakePhoto.addEventListener('load', () => { elements.keepsakePhoto.hidden = false; });
        document.querySelectorAll('[data-close]').forEach(button => button.addEventListener('click', () => closeModal(document.getElementById(button.dataset.close))));
        document.querySelectorAll('.modal-backdrop').forEach(modal => modal.addEventListener('click', event => { if (event.target === modal) closeModal(modal); }));
        document.addEventListener('keydown', event => {
            if (!activeModal) return;
            if (event.key === 'Escape') { event.preventDefault(); closeModal(activeModal); return; }
            if (event.key !== 'Tab') return;
            const items = [...activeModal.querySelectorAll('button:not([disabled]), a[href], [tabindex="0"]')].filter(node => !node.hidden);
            const first = items[0], last = items[items.length - 1];
            if (event.shiftKey && document.activeElement === first) { event.preventDefault(); last?.focus(); }
            else if (!event.shiftKey && document.activeElement === last) { event.preventDefault(); first?.focus(); }
        });
        MOTION.addEventListener('change', () => { if (MOTION.matches && experienceStarted) completeOpening(true); });
        window.addEventListener('pagehide', () => { cancelOpening(); cancelJourney(); if (!nativeMusic) stopNativeMusic(); });
        window.addEventListener('pageshow', event => { if (event.persisted && experienceStarted) completeOpening(true); });
    }
    function openModal(modal) {
        if (!modal || !elements.stage.classList.contains('is-open')) return;
        if (activeModal === modal) return;
        closeModal(activeModal);
        modalTrigger = document.activeElement;
        activeModal = modal;
        document.getElementById('inviteApp').inert = true;
        modal.inert = false; modal.setAttribute('aria-hidden', 'false');
        modal.classList.add('open'); modal.querySelector('button, a[href]')?.focus();
    }
    function closeModal(modal) {
        if (!modal) return;
        modal.classList.remove('open'); modal.inert = true; modal.setAttribute('aria-hidden', 'true');
        if (activeModal === modal) {
            document.getElementById('inviteApp').inert = false;
            activeModal = null; modalTrigger?.focus?.(); modalTrigger = null;
        }
    }

    // Run when DOM ready
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => { try { init(); } catch (_) { Runtime?.fail(); } });
    } else {
        try { init(); } catch (_) { Runtime?.fail(); }
    }
})();
