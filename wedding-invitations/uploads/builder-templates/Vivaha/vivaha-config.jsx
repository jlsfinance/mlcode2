(function () {
    const VIVAHA_DEFAULTS = {
        couple: {
            bride: "Diya",
            brideDevanagari: "\u0926\u0940\u092f\u093e",
            groom: "Aarav",
            groomDevanagari: "\u0906\u0930\u0935",
            date: "2026-12-18",
            timeRaw: "11:42:00+05:30",
            timeLabel: "11:42 AM",
            weekday: "Friday",
            venue: "Banyan Courtyard, by the lake",
            venueShort: "Banyan Courtyard · Udaipur",
            city: "Udaipur",
            country: "India",
            locationLabel: "Udaipur · India · 2026",
            cityTz: "Asia/Kolkata",
            cityTzLabel: "Udaipur · IST",
            mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
            hashtag: "#DiyaAarav",
            yearTag: "2026 · With our families, in joy",
            eventDateRange: "18 . 12 . 2026",
            shortDate: "18 . 12 . 26",
            rsvpDeadline: "thirtieth of November",
        },
        hero: {
            eyebrow: "The wedding of",
            subtitle: "An invitation, with our families",
            scrollHint: "Scroll to walk through our story",
        },
        story: {
            laptop: {
                chapter: "Chapter One",
                title: "How it began — at a desk.",
                intro: "Aarav was twenty-three, two cups of chai deep, and writing the function that would one day find her.",
                codeFile: "~/aarav/findHer.ts",
                codeTime: "2018 · 02:41 AM",
                codeSnippet: `// findHer.ts — written somewhere between Pune and forever
import { rain, courage, prema } from "../life";
import { Diya } from "../soulmate";

async function findHer() {
  let attempts = 0;
  while (!found) {
    attempts++;
    const letter = await write(rain, courage);
    const reply  = await send(letter, Diya);
    if (reply.smile) return reply;
    await sleep("until next monsoon");
  }
}

// Status: pending since June 2018
// Result: scheduled for 18.12.2026, Udaipur`,
                groomAge: "28",
                groomRoleLabel: "Software Engineer, Pune",
                scrollLabel: "Scroll into the screen ↓",
            },
            boy: {
                chapterLabel: "Chapter II · The Groom",
                quote: "I rehearsed my vows on the 4:42 local — and forgot them all when she walked in.",
                indexLabel: "01 / 02",
            },
            girl: {
                chapterLabel: "Chapter III · The Bride",
                quote: "He proposed on a postcard. I said yes on a voice note. We've been clumsy and certain ever since.",
                indexLabel: "02 / 02",
            },
            countdown: {
                numerals: ["7", "4", "1"],
                finalText: "And then their orbits met.",
            },
            together: {
                caption: "The world rearranged itself.",
                subtext: "Two cities, two grandmothers, two stubborn hearts — kept finding each other until they stopped needing to.",
            },
            photos: {
                groomLaptop: "",
                groomPortrait: "",
                bridePortrait: "",
            },
            extraPortraits: [],
            photoStrip: {
                kicker: "Seven Years · Six Frames",
                title: "How they got here.",
                frames: [
                    { src: "assets/photos/couple.jpg", year: "2018", caption: "A monsoon, an inbox." },
                    { src: "assets/photos/couple-2.jpg", year: "2019", caption: "A train station that smelled like rain." },
                    { src: "assets/photos/bride-portrait.jpg", year: "2021", caption: "A postcard from Kasol." },
                    { src: "assets/photos/groom.jpg", year: "2024", caption: "A voice note that ended in yes." },
                    { src: "assets/photos/sangeet-1.jpg", year: "2026", caption: "Rehearsing the rooms we will fill." },
                    { src: "assets/photos/mehendi.jpg", year: "2026", caption: "And then — December." },
                ],
            },
        },
        marquee: ["Diya", "Aarav", "18 . 12 . 2026", "Udaipur", "with our families", "in joy", "by the lake"],
        scratch: {
            eyebrow: "An interactive moment",
            title: "Scratch to find the auspicious date.",
            instruction: "The pandit chose this wedding. Brush away the gold to see the day the seven steps begin.",
            revealEyebrow: "The Sacred Date",
            revealTime: "Friday · Wedding 11:42 AM",
            revealVenue: "Banyan Courtyard · Udaipur",
            afterLine: "The day is set. Now meet the rituals.",
        },
        events: [
            {
                id: "mehendi",
                label: "01 · Mehendi & Tilak",
                title: "The hands begin to remember him.",
                subtitle: "Henna takes its time. So does Diya. Family-only, low candles, songs only the dadis still know.",
                date: "16 Dec · 5:30 PM",
                venue: "Saffron Terrace · Diya's home",
                mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
                photos: [
                    { src: "assets/photos/mehendi.jpg", alt: "Mehendi hands", span: "col-span-6 sm:col-span-7 row-span-2", caption: "The artist begins at the fingertips." },
                    { src: "assets/photos/bride-portrait.jpg", alt: "Mehendi detail", span: "col-span-6 sm:col-span-5 row-span-1", caption: "A small heart hidden in the design." },
                    { src: "assets/photos/groom.jpg", alt: "Tilak", span: "col-span-6 sm:col-span-5 row-span-1", caption: "A drop of saffron from her father." },
                ],
            },
            {
                id: "haldi",
                label: "02 · Haldi & Sangeet",
                title: "Turmeric mornings, neon nights.",
                subtitle: "Yellow hands at noon, choreographed bhangra by midnight. Bring soft shoes and a louder voice.",
                date: "17 Dec · 11 AM + 7:30 PM",
                venue: "Lawns + Mirror Hall, hotel",
                mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
                photos: [
                    { src: "assets/photos/couple-2.jpg", alt: "Haldi", span: "col-span-6 sm:col-span-5 row-span-2", caption: "A grandmother's palm, yellow all afternoon." },
                    { src: "assets/photos/sangeet-1.jpg", alt: "Sangeet", span: "col-span-6 sm:col-span-7 row-span-1", caption: "The cousins have been rehearsing for months." },
                    { src: "assets/photos/couple.jpg", alt: "Haldi pots", span: "col-span-6 sm:col-span-3 row-span-1" },
                    { src: "assets/photos/sangeet-2.jpg", alt: "Lights", span: "col-span-6 sm:col-span-4 row-span-1", caption: "Dress to dance." },
                ],
            },
            {
                id: "pheras",
                label: "03 · Pheras & Vidaai",
                title: "Seven steps around the fire.",
                subtitle: "On the morning of the eighteenth, by the lake, with our families holding their breath — we will take the steps her grandparents took fifty years ago.",
                date: "18 Dec · Wedding 11:42 AM",
                venue: "Banyan Courtyard, by the lake",
                mapsLink: "https://maps.app.goo.gl/gZBDMec4ipVWYYxJA",
                photos: [
                    { src: "assets/photos/pheras-1.jpg", alt: "Mandap", span: "col-span-6 sm:col-span-8 row-span-2", caption: "The mandap, dressed in jasmine." },
                    { src: "assets/photos/bride.jpg", alt: "Pheras", span: "col-span-6 sm:col-span-4 row-span-1", caption: "The fire takes us round." },
                    { src: "assets/photos/pheras-3.jpg", alt: "Vidaai", span: "col-span-6 sm:col-span-4 row-span-1", caption: "Vidaai · by four in the afternoon." },
                ],
            },
        ],
        pause: { label: "a small breath, before the patakhe" },
        pullRope: {
            eyebrow: "Light the sky",
            title: "Pull the rope, set off the patakhe.",
            before: "Every Indian celebration begins with a sound. Drag the bell down and let the patakhe sing.",
            after: "There. You've lit the whole sky. Save that feeling — we'll be doing this for real come December.",
            blessing: "॥ शुभ विवाह ॥",
        },
        closing: {
            eyebrow: "An invitation",
            invite: "We would be honoured to have you stand with us as the seven steps are taken. Kindly reply by the thirtieth of November so the kitchens, the cars, and the priests can hold a space for you.",
            countdownLabel: "Until the pheras",
            cta: "Accept with joy",
            ctaHref: "",
            whatsapp: "",
            blessingLine: "Your blessing means the world to us.",
        },
        visibility: {
            laptop: true,
            boy: true,
            girl: true,
            extraPortraits: true,
            countdown: true,
            together: true,
            marquee: true,
            photoStrip: true,
            scratch: true,
            events: true,
            pause: true,
            pullRope: true,
            closing: true,
        },
    };
    function deepMerge(target, source) {
        if (source == null)
            return target;
        const out = Array.isArray(target) ? target.slice() : Object.assign({}, target);
        Object.keys(source).forEach((k) => {
            const sv = source[k];
            const tv = target ? target[k] : undefined;
            if (Array.isArray(sv)) {
                out[k] = sv.slice();
            }
            else if (sv && typeof sv === "object" && tv && typeof tv === "object" && !Array.isArray(tv)) {
                out[k] = deepMerge(tv, sv);
            }
            else if (sv !== undefined && sv !== null && sv !== "") {
                out[k] = sv;
            }
            else if (sv === "" && typeof tv === "string") {
                out[k] = "";
            }
        });
        return out;
    }
    function readConfigJSON(id) {
        const el = document.getElementById(id);
        if (!el)
            return null;
        try {
            return JSON.parse(el.textContent || "null");
        }
        catch (_) {
            return null;
        }
    }
    const saved = readConfigJSON("wedding-config") || {};
    const merged = deepMerge(VIVAHA_DEFAULTS, saved);
    function computeWeddingDate(cp) {
        if (!cp.date || !cp.timeRaw)
            return null;
        const t = new Date(`${cp.date}T${cp.timeRaw}`).getTime();
        return Number.isFinite(t) ? t : null;
    }
    function deriveDisplay(cfg) {
        const cp = cfg.couple;
        const venueParts = String(cp.venue || "").split(",").map((part) => part.trim()).filter(Boolean);
        const inferredCity = venueParts.length > 1 ? venueParts[venueParts.length - 1] : cp.city;
        if ((!cp.city || cp.city === "Udaipur") && inferredCity && inferredCity !== "Udaipur") {
            cp.city = inferredCity;
        }
        if (!cp._venueShortCustom) {
            const venue = String(cp.venue || "").trim();
            const city = String(cp.city || "").trim();
            cp.venueShort = !venue ? city : (!city || venue.toLowerCase().includes(city.toLowerCase()) ? venue : `${venue} \u00b7 ${city}`);
        }
        const offset = /([+-]\d\d:\d\d|Z)$/.exec(cp.timeRaw || cp.cityTz)?.[1];
        if (offset)
            cp.cityTz = offset === '+05:30' ? 'Asia/Kolkata' : offset === 'Z' ? '+00:00' : offset;
        if (!cp._cityTzLabelCustom) {
            const zone = cp.cityTz === 'Asia/Kolkata' ? 'IST' : /^[+-]/.test(cp.cityTz) ? 'UTC' + cp.cityTz : cp.cityTz;
            cp.cityTzLabel = [cp.city, zone].filter(Boolean).join(' · ');
        }
        const d = new Date(cp.date + "T00:00:00");
        if (Number.isFinite(d.getTime())) {
            const dd = String(d.getDate()).padStart(2, "0");
            const mm = String(d.getMonth() + 1).padStart(2, "0");
            const yyyy = d.getFullYear();
            const yy = String(yyyy).slice(-2);
            if (!cp._eventDateRangeCustom)
                cp.eventDateRange = `${dd} . ${mm} . ${yyyy}`;
            if (!cp._shortDateCustom)
                cp.shortDate = `${dd} . ${mm} . ${yy}`;
            if (!cp._yearTagCustom)
                cp.yearTag = `${yyyy} · With our families, in joy`;
            if (!cp._weekdayCustom) {
                try {
                    cp.weekday = d.toLocaleString("en", { weekday: "long" });
                }
                catch (_) { }
            }
            if (!cp._locationLabelCustom) {
                cp.locationLabel = `${cp.city || "Udaipur"} · ${cp.country || "India"} · ${yyyy}`;
            }
        }
        else {
            if (!cp._eventDateRangeCustom)
                cp.eventDateRange = '';
            if (!cp._shortDateCustom)
                cp.shortDate = '';
            if (!cp._yearTagCustom)
                cp.yearTag = 'With our families, in joy';
            if (!cp._weekdayCustom)
                cp.weekday = '';
            if (!cp._locationLabelCustom)
                cp.locationLabel = [cp.city, cp.country].filter(Boolean).join(' · ');
        }
        if (!saved.marquee?.length) {
            cfg.marquee = [cp.bride, cp.groom, cp.eventDateRange, cp.city, 'with our families', 'in joy', 'by the lake'].filter(Boolean);
        }
        if (cfg.scratch && (!cfg.scratch.revealVenue || cfg.scratch.revealVenue === "Banyan Courtyard \u00b7 Udaipur")) {
            cfg.scratch.revealVenue = cp.venueShort || cp.venue || "Banyan Courtyard \u00b7 Udaipur";
        }
        return cfg;
    }
    const cfg = deriveDisplay(merged);
    function vget(path, fallback) {
        try {
            const v = path.split(".").reduce((o, k) => (o && o[k] !== undefined ? o[k] : undefined), cfg);
            return (v === undefined || v === null) ? fallback : v;
        }
        catch (_) {
            return fallback;
        }
    }
    window.VIVAHA_DEFAULTS = VIVAHA_DEFAULTS;
    window.VIVAHA_CFG = cfg;
    window.VIVAHA_DISPLAY_COUPLE = window.EverafterTemplateOptions.orderCouple(cfg).couple;
    window.vget = vget;
    window.WEDDING_DATE = computeWeddingDate(cfg.couple);
})();
