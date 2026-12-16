/* Moonlit Mehfil — cinematic-site.js
   React 18 + Framer Motion via UMD globals.
   Photo-primary cinematic experience with gradient fallbacks. */
(function () {
  'use strict';

  if (!window.React || !window.ReactDOM || !window.Motion) {
    window.EA_PUBLIC_RENDER_FAILED?.();
    document.body.innerHTML = '<div class="fallback-error">Refresh — React or Framer Motion did not load.</div>';
    return;
  }

  var R   = window.React;
  var RD  = window.ReactDOM;
  var M   = window.Motion;
  var h   = R.createElement;
  var mo  = M.motion;
  var AP  = M.AnimatePresence;
  var cardPreview = new URLSearchParams(window.EA_RENDER_QUERY || window.location.search).has('cardPreview');
  var staticCardPreview = cardPreview && document.documentElement.classList.contains('static-card-preview');

  var FILM   = [0.19, 1, 0.22, 1];
  var SMOOTH = [0.25, 0.46, 0.45, 0.94];

  /* ── Config ── */
  var cfg = (function(){ try { return JSON.parse(document.getElementById('wedding-config').textContent || '{}'); } catch(_){ return {}; } })();
  if(window.EverafterLegacyOptions) cfg=window.EverafterLegacyOptions.prepare(cfg,'moonlit-mehfil');
  function showSection(key){return window.EverafterLegacyOptions?window.EverafterLegacyOptions.enabled(cfg,key,cfg.visibility?.[key]!==false):cfg.sections?.[key]!==false&&cfg.visibility?.[key]!==false;}
  var galleryPhotos=(cfg.gallery?.photos||[]).map((src, sourceIndex)=>({src,sourceIndex}))
    .filter(photo=>typeof photo.src==='string'&&photo.src.trim()).slice(0,20);
  var rootEl = document.getElementById('cinematicRoot');
  if (!rootEl) { window.EA_PUBLIC_RENDER_FAILED?.(); return; }

  var couple   = cfg.couple || {};
  var events   = cfg.events || [];
  var story    = cfg.story  || [];
  var bride    = couple.bride  || 'Zoya';
  var groom    = couple.groom  || 'Ayaan';
  var dateIso  = couple.date   || '2026-12-18';
  var venue    = couple.venue  || 'Noor Mahal Courtyard, Udaipur';
  function autoHashtag(b, g){
    var strip = function(s){ return (s||'').replace(/[^A-Za-z0-9]+/g, ''); };
    return '#' + strip(b) + strip(g);
  }
  var rawHashtag = (couple.hashtag || '').trim();
  // Legacy "#ZoyaAyaanNoor" was the baked-in default — treat it as auto so
  // older saved drafts re-derive from bride+groom too.
  var hashtag  = (!rawHashtag || rawHashtag === '#ZoyaAyaanNoor') ? autoHashtag(bride, groom) : rawHashtag;
  var tagline  = couple.tagline|| 'An evening sealed in moonlight';
  var waRaw    = couple.whatsapp || '';
  var heroImg  = (story[0] && story[0].image) || 'assets/cinema/noor-palace-lake.jpg';
  var coupleImg= (story[3] && story[3].image) || '';

  /* ── Helpers ── */
  function cx(){ var a=[].slice.call(arguments); return a.filter(Boolean).join(' '); }
  function fmtLong(iso){ try { return new Date(iso+'T12:00:00').toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'}); } catch(_){ return iso; } }
  function fmtShort(iso){ if(!iso) return ''; try { return new Date(iso+'T12:00:00').toLocaleDateString('en-IN',{day:'2-digit',month:'short'}); } catch(_){ return ''; } }
  function dateParts(iso){ var d=new Date((iso||dateIso)+'T12:00:00'); return { day:d.toLocaleDateString('en-IN',{day:'2-digit'}), mon:d.toLocaleDateString('en-IN',{month:'short'}), year:d.getFullYear() }; }
  function isMobile(){ return window.innerWidth < 760; }
  /* Substitute {bride}/{groom}/{hashtag}/{venue}/{venueShort} placeholders in any string. */
  function subst(s){
    if (typeof s !== 'string' || s.indexOf('{') < 0) return s;
    var venueShortVal = (venue || '').split(',')[0].trim() || (venue || '');
    return s
      .replace(/\{bride\}/g,      bride         || '')
      .replace(/\{groom\}/g,      groom         || '')
      .replace(/\{hashtag\}/g,    hashtag       || '')
      .replace(/\{venueShort\}/g, venueShortVal)
      .replace(/\{venue\}/g,      venue         || '');
  }

  /* ── Smart image with fallback ── */
  function SmartImg(props) {
    var src   = props.src;
    var alt   = props.alt || '';
    var fb    = props.fallbackClass || '';
    var [ok,setOk] = R.useState(true);
    if (!src || !ok) return h('div',{className:cx('img-fallback',fb),'aria-hidden':true});
    return h('img',Object.assign({ src:src, alt:alt, loading:props.loading||'lazy', onError:function(){ setOk(false); } },props.field));
  }

  /* ── Hooks ── */
  function useTilt(maxDeg) {
    maxDeg = maxDeg || 12;
    var [t,setT] = R.useState({rx:0,ry:0,x:0,y:0});
    var move = R.useCallback(function(e){
      if (isMobile() || !e.currentTarget) return;
      var r = e.currentTarget.getBoundingClientRect();
      var x = Math.min(Math.max((e.clientX-r.left)/r.width -0.5, -0.5), 0.5);
      var y = Math.min(Math.max((e.clientY-r.top) /r.height-0.5, -0.5), 0.5);
      setT({rx:y*-maxDeg, ry:x*maxDeg, x:x, y:y});
    }, [maxDeg]);
    var leave = R.useCallback(function(){ setT({rx:0,ry:0,x:0,y:0}); }, []);
    return { tilt:t, handlers:{ onPointerMove:move, onPointerLeave:leave } };
  }

  function useCountdown(iso) {
    var [cd,setCd] = R.useState({d:0,h:0,m:0,s:0});
    R.useEffect(function(){
      var target = new Date((iso||dateIso)+'T00:00:00').getTime();
      function tick(){
        var diff = Math.max(0, target - Date.now());
        setCd({ d:Math.floor(diff/86400000), h:Math.floor((diff%86400000)/3600000), m:Math.floor((diff%3600000)/60000), s:Math.floor((diff%60000)/1000) });
      }
      tick(); var id = setInterval(tick,1000); return function(){ clearInterval(id); };
    },[iso]);
    return cd;
  }

  function useAudio(onState) {
    var ref = R.useRef(null);
    R.useEffect(function(){
      var audioParams = new URLSearchParams(window.EA_RENDER_QUERY || window.location.search);
      if (['silentPreview', 'cardPreview', 'builder', 'preview'].some(function(key){ return audioParams.has(key); }) || (cfg.music || {}).enabled === false || window.EAMusic?.suppressesNative()) return;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if(!Ctx) return;
      var ctx = new Ctx(), master = ctx.createGain();
      master.gain.value = 0.022; master.connect(ctx.destination);
      function note(t,f,d){ var o=ctx.createOscillator(),g=ctx.createGain(); o.type='sine'; o.frequency.setValueAtTime(f,t); g.gain.setValueAtTime(0.0001,t); g.gain.exponentialRampToValueAtTime(0.32,t+0.05); g.gain.exponentialRampToValueAtTime(0.0001,t+d); o.connect(g); g.connect(master); o.start(t); o.stop(t+d+0.08); }
      var scale=[220,261.63,293.66,349.23,392,440,523.25];
      var timer=null,playing=false;
      function loop(){
        var now=ctx.currentTime+0.04;
        [110,164.81,220].forEach(function(f,i){
          var o=ctx.createOscillator(),g=ctx.createGain();
          o.type=i===0?'sine':'triangle'; o.frequency.value=f;
          g.gain.setValueAtTime(0.0001,now);
          g.gain.linearRampToValueAtTime(i===0?0.06:0.035,now+0.18);
          g.gain.exponentialRampToValueAtTime(0.0001,now+2.6);
          o.connect(g); g.connect(master);
          o.start(now); o.stop(now+2.7);
        });
        var copy = scale.slice();
        copy.sort(function(){ return Math.random()-0.5; });
        copy.slice(0,3).forEach(function(f,i){ note(now+i*0.5,f,0.78); });
      }
      function ping(){ if (!playing) return; var now=ctx.currentTime+0.02; [659.25,880,1174.66].forEach(function(f,i){ note(now+i*0.09,f,0.44); }); }
      var requestVersion = 0;
      function start(){
        if (playing || document.hidden || window.EAMusic?.suppressesNative()) return Promise.resolve();
        var request = ++requestVersion;
        return ctx.resume().then(function(){
          if (request !== requestVersion || document.hidden || ctx.state !== "running") return;
          master.gain.value=0.022; loop(); timer=setInterval(loop,2400); playing=true;
          if (onState) onState(true);
        });
      }
      function stop(){ requestVersion++; clearInterval(timer); timer=null; master.gain.value=0; playing=false; if (onState) onState(false); }
      var unregisterMusic = window.EAMusic?.registerNative(stop);
      var demoMusic = window.EverafterDemoMusic && window.EverafterDemoMusic.attach({
        play:start, pause:stop, isPlaying:function(){ return playing; }, retryPendingOnGesture:true,
        // The control mounts with FilmNav; resolve it at gesture time.
        control:{ contains:function(target){ return !!(target && target.closest && target.closest(".music-pill")); } },
        onState:onState
      });
      ref.current = {
        start:start, stop:stop, ping:ping, active:function(){ return playing; },
        toggle:function(){
          if (demoMusic) {
            if (!playing && ctx.state === 'suspended' && typeof demoMusic.play === 'function') demoMusic.play();
            else demoMusic.toggle();
          } else if (playing) stop(); else start().catch(function(){});
        }
      };
      return function(){ if (unregisterMusic) unregisterMusic(); if (demoMusic) demoMusic.destroy(); stop(); ctx.close(); ref.current=null; };
    },[]);
    return ref;
  }

  /* ─── Cursor lantern — global warm follow-glow ─── */
  function CursorLight(){
    var ref = R.useRef(null);
    R.useEffect(function(){
      if (isMobile()) return;
      var el = ref.current; if (!el) return;
      var x = window.innerWidth/2, y = window.innerHeight/2;
      var tx = x, ty = y, raf;
      function onMove(e){ tx = e.clientX; ty = e.clientY; }
      function loop(){
        x += (tx-x)*0.18; y += (ty-y)*0.18;
        el.style.transform = 'translate(-50%,-50%) translate3d('+x+'px,'+y+'px,0)';
        raf = requestAnimationFrame(loop);
      }
      window.addEventListener('pointermove', onMove);
      loop();
      return function(){ window.removeEventListener('pointermove', onMove); cancelAnimationFrame(raf); };
    },[]);
    return h('div',{ ref:ref, className:'cursor-light','aria-hidden':true });
  }

  /* ─── useLitSurface — track pointer position over an element, expose --mx/--my ─── */
  function useLitSurface(){
    var ref = R.useRef(null);
    var handlers = R.useMemo(function(){
      return {
        onPointerMove: function(e){
          var el = ref.current || e.currentTarget; if (!el) return;
          var r = el.getBoundingClientRect();
          var x = ((e.clientX - r.left) / r.width) * 100;
          var y = ((e.clientY - r.top)  / r.height) * 100;
          el.style.setProperty('--mx', x+'%');
          el.style.setProperty('--my', y+'%');
          el.style.setProperty('--lit', '1');
        },
        onPointerEnter: function(e){
          var el = ref.current || e.currentTarget; if (!el) return;
          el.style.setProperty('--lit', '1');
        },
        onPointerLeave: function(e){
          var el = ref.current || e.currentTarget; if (!el) return;
          el.style.setProperty('--lit', '0');
        }
      };
    },[]);
    return { ref:ref, handlers:handlers };
  }

  /* ─── Tappable Diya — uses real SVG asset ─── */
  function Diya(props){
    var [lit,setLit] = R.useState(!!props.startLit);
    return h('button',{
      type:'button',
      className: cx('diya', 'diya-svg', lit && 'is-lit', props.size && 'size-'+props.size, props.className),
      style: props.style,
      onClick: function(){ setLit(function(v){ return !v; }); },
      'aria-label': lit ? 'Tap to dim lamp' : 'Tap to light lamp',
      'aria-pressed': lit
    },
      h('img',{ className:'diya-img', src:'assets/cinema/svg/diya.svg', alt:'', draggable:false, 'aria-hidden':true }),
      h('span',{className:'diya-halo','aria-hidden':true})
    );
  }

  /* ─── Shimmer letters — wrap each letter for hover effect ─── */
  function ShimmerText(props){
    var slot = cfg.presentation?.nameOrder?.reversed
      ? props.presentationSlot?.replace(/bride|groom/, role => role === 'bride' ? 'groom' : 'bride')
      : props.presentationSlot;
    var customText = slot ? cfg.presentation?.[slot]?.text : undefined;
    var hasCustomText = typeof customText === 'string' && customText.length <= 4000;
    var text = hasCustomText ? customText : props.text || '';
    var className = props.className || '';
    // A deferred layer renderer may arrive after React has painted this
    // frame. Keep long names and connected scripts intact from first paint.
    if (className === 'hc-name' && (text.length > 10 || /[\u0600-\u08ff\u0900-\u0d7f]/.test(text))) {
      return h('span', { className: 'shimmer hc-name hc-whole', 'data-text': text,
        'data-ea-custom-text': hasCustomText ? '' : undefined, style: props.style }, text);
    }
    return h('span',{ className: cx('shimmer', className), 'data-text': text, 'data-ea-custom-text': hasCustomText ? '' : undefined, style: props.style },
      Array.from(text).map(function(ch, i){
        if (ch === ' ') return h('span',{ key:i, className:'sh-sp' }, '\u00A0');
        return h('span',{ key:i, className:'sh-l', style:{ '--i': i }}, ch);
      })
    );
  }

  /* ─── Realistic moon (PNG asset, cinematic) ─── */
  function MoonOrb(props){
    return h('div',{
      className: cx('moon-orb', props.className),
      'aria-hidden':true,
      style: props.style
    },
      h('img',{
        src: 'assets/cinema/moon.png',
        alt: '',
        draggable: false,
        loading: 'eager',
        style:{ width:'100%', height:'100%', display:'block', objectFit:'cover', userSelect:'none', pointerEvents:'none' }
      })
    );
  }

  function MoonOrbSvgUnused(props){
    return h('svg',{
      className: cx('moon-orb', props.className),
      viewBox:'0 0 200 200',
      'aria-hidden':true,
      style: props.style
    },
      h('defs',null,
        h('radialGradient',{id:'moon-halo',cx:'50%',cy:'50%',r:'55%'},
          h('stop',{offset:'42%',stopColor:'#fff8e0',stopOpacity:'0'}),
          h('stop',{offset:'58%',stopColor:'#fff5c8',stopOpacity:'0.30'}),
          h('stop',{offset:'78%',stopColor:'#e8ddb8',stopOpacity:'0.10'}),
          h('stop',{offset:'100%',stopColor:'#fff5c8',stopOpacity:'0'})
        ),
        h('radialGradient',{id:'moon-body',cx:'36%',cy:'30%',r:'72%'},
          h('stop',{offset:'0%', stopColor:'#fffaf0'}),
          h('stop',{offset:'32%',stopColor:'#f0e6cf'}),
          h('stop',{offset:'66%',stopColor:'#cdbf9e'}),
          h('stop',{offset:'90%',stopColor:'#857b66'}),
          h('stop',{offset:'100%',stopColor:'#4a4338'})
        ),
        h('radialGradient',{id:'moon-shadow',cx:'82%',cy:'74%',r:'70%'},
          h('stop',{offset:'0%', stopColor:'#000',stopOpacity:'0'}),
          h('stop',{offset:'55%',stopColor:'#000',stopOpacity:'0.18'}),
          h('stop',{offset:'100%',stopColor:'#000',stopOpacity:'0.55'})
        ),
        h('radialGradient',{id:'moon-spec',cx:'32%',cy:'26%',r:'22%'},
          h('stop',{offset:'0%', stopColor:'#fff',stopOpacity:'0.55'}),
          h('stop',{offset:'100%',stopColor:'#fff',stopOpacity:'0'})
        ),
        h('filter',{id:'moon-soft'},
          h('feGaussianBlur',{stdDeviation:'0.6'})
        )
      ),
      h('circle',{cx:'100',cy:'100',r:'100',fill:'url(#moon-halo)'}),
      h('circle',{cx:'100',cy:'100',r:'82',fill:'url(#moon-body)'}),
      h('g',{filter:'url(#moon-soft)',opacity:'0.55'},
        h('ellipse',{cx:'86',cy:'74',rx:'18',ry:'12',fill:'#6f6450',transform:'rotate(-18 86 74)'}),
        h('ellipse',{cx:'112',cy:'80',rx:'14',ry:'10',fill:'#6f6450',transform:'rotate(22 112 80)'}),
        h('ellipse',{cx:'108',cy:'110',rx:'26',ry:'16',fill:'#6a5f4c',transform:'rotate(-12 108 110)'}),
        h('ellipse',{cx:'76',cy:'120',rx:'13',ry:'8', fill:'#6a5f4c',transform:'rotate(28 76 120)'}),
        h('ellipse',{cx:'140',cy:'126',rx:'10',ry:'7', fill:'#6a5f4c',transform:'rotate(8 140 126)'})
      ),
      h('g',{opacity:'0.9'},
        h('circle',{cx:'96',cy:'150',r:'8',fill:'#b8a78a'}),
        h('circle',{cx:'95',cy:'149',r:'6',fill:'#d4c4a3'}),
        h('circle',{cx:'95.5',cy:'148.5',r:'4',fill:'#efe6ce'}),
        h('circle',{cx:'132',cy:'68',r:'5',fill:'#a89779'}),
        h('circle',{cx:'131.5',cy:'67.5',r:'3',fill:'#d4c4a3'}),
        h('circle',{cx:'58',cy:'104',r:'4',fill:'#a89779'}),
        h('circle',{cx:'57.5',cy:'103.5',r:'2.5',fill:'#d4c4a3'}),
        h('circle',{cx:'48',cy:'92',r:'3',fill:'#a89779'}),
        h('circle',{cx:'66',cy:'130',r:'3',fill:'#a89779'}),
        h('circle',{cx:'138',cy:'112',r:'4',fill:'#a89779'}),
        h('circle',{cx:'137.5',cy:'111.5',r:'2.5',fill:'#d4c4a3'}),
        h('circle',{cx:'128',cy:'138',r:'3',fill:'#a89779'}),
        h('circle',{cx:'148',cy:'92',r:'2.5',fill:'#a89779'}),
        h('circle',{cx:'82',cy:'58',r:'2',fill:'#a89779'}),
        h('circle',{cx:'72',cy:'88',r:'1.8',fill:'#a89779'}),
        h('circle',{cx:'118',cy:'126',r:'2',fill:'#a89779'}),
        h('circle',{cx:'104',cy:'76',r:'1.6',fill:'#a89779'}),
        h('circle',{cx:'92',cy:'92',r:'1.4',fill:'#a89779'}),
        h('circle',{cx:'68',cy:'72',r:'1.6',fill:'#a89779'}),
        h('circle',{cx:'124',cy:'94',r:'1.8',fill:'#a89779'}),
        h('circle',{cx:'112',cy:'160',r:'1.8',fill:'#a89779'})
      ),
      h('circle',{cx:'100',cy:'100',r:'82',fill:'url(#moon-shadow)'}),
      h('circle',{cx:'100',cy:'100',r:'82',fill:'url(#moon-spec)'})
    );
  }

  /* ─── Star canvas ─── */
  function StarCanvas() {
    var ref = R.useRef(null);
    R.useEffect(function(){
      var canvas = ref.current; if(!canvas) return;
      var reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
      var c = canvas.getContext('2d');
      var raf, w, hh, stars=[], t=0, shooters=[];
      function resize(){
        var dpr = window.devicePixelRatio || 1;
        w = canvas.width = Math.floor(window.innerWidth*dpr);
        hh = canvas.height = Math.floor(window.innerHeight*dpr);
        canvas.style.width = window.innerWidth+'px';
        canvas.style.height = window.innerHeight+'px';
        var n = reduced ? 0 : Math.min(Math.floor(w*hh/7000), 240);
        stars = Array.from({length:n}, function(){
          return {
            x: Math.random()*w, y: Math.random()*hh,
            r: (0.4+Math.random()*1.7)*dpr,
            a: 0.28+Math.random()*0.72,
            sp: 0.003+Math.random()*0.007,
            ph: Math.random()*Math.PI*2,
            tint: Math.random()<0.18 ? 'gold' : 'cool'
          };
        });
      }
      function maybeShootingStar(){
        if (reduced || Math.random()>0.004) return;
        var dpr = window.devicePixelRatio || 1;
        shooters.push({
          x: Math.random()*w*0.6,
          y: Math.random()*hh*0.5,
          vx: (3+Math.random()*4)*dpr,
          vy: (1+Math.random()*1.5)*dpr,
          life: 1
        });
      }
      function draw(){
        c.clearRect(0,0,w,hh);
        t += 0.016;
        for (var i=0;i<stars.length;i++) {
          var s = stars[i];
          var al = s.a*(0.45+0.55*Math.sin(t*s.sp*60+s.ph));
          c.fillStyle = s.tint==='gold'
            ? 'rgba(248,220,146,'+al+')'
            : 'rgba(215,228,255,'+al+')';
          c.beginPath(); c.arc(s.x,s.y,s.r,0,Math.PI*2); c.fill();
        }
        maybeShootingStar();
        for (var j=shooters.length-1;j>=0;j--) {
          var sh = shooters[j];
          sh.x += sh.vx; sh.y += sh.vy; sh.life -= 0.012;
          if (sh.life<=0) { shooters.splice(j,1); continue; }
          var grd = c.createLinearGradient(sh.x,sh.y, sh.x-sh.vx*12, sh.y-sh.vy*12);
          grd.addColorStop(0,'rgba(255,247,210,'+sh.life+')');
          grd.addColorStop(1,'rgba(255,247,210,0)');
          c.strokeStyle = grd; c.lineWidth = 1.6*(window.devicePixelRatio||1);
          c.beginPath(); c.moveTo(sh.x,sh.y);
          c.lineTo(sh.x-sh.vx*12, sh.y-sh.vy*12); c.stroke();
        }
        raf = requestAnimationFrame(draw);
      }
      resize(); draw();
      window.addEventListener('resize',resize);
      return function(){ cancelAnimationFrame(raf); window.removeEventListener('resize',resize); };
    },[]);
    return h('canvas',{ ref:ref, className:'star-canvas','aria-hidden':true });
  }

  /* ─── Fireflies ─── */
  function FireflyField() {
    var flies = R.useMemo(function(){
      return Array.from({length:26}, function(_,i){
        return {
          left: ((i*43+11)%100)+'%',
          delay: ((i%11)*-0.78)+'s',
          dur: (8+(i%8)*1.4)+'s',
          dx: (i%2?'':'-')+(22+(i%9)*16)+'px',
          sc: 0.6+(i%6)*0.12
        };
      });
    },[]);
    return h('div',{ className:'firefly-field','aria-hidden':true },
      flies.map(function(f,i){
        return h('span',{ key:i, className:'firefly', style:{ left:f.left, animationDelay:f.delay, animationDuration:f.dur, '--dx':f.dx, transform:'scale('+f.sc+')' } });
      })
    );
  }

  /* ─── Scroll meter ─── */
  function ScrollMeter() {
    var sy = M.useScroll().scrollYProgress;
    var sx = M.useSpring(sy,{ stiffness:200, damping:40 });
    return h(mo.div,{ className:'scroll-meter', style:{ scaleX:sx, transformOrigin:'0% 50%' } });
  }

  /* ─── Section labels (right rail) ─── */
  function ChapterLabels(){
    var sections = [
      {id:'story', label:'Welcome'},
      {id:'tunnel', label:'Our Story'},
      {id:'countdown', label:'Countdown'},
      {id:'invite', label:'Invitation'},
      {id:'events', label:'Celebrations'},
      {id:'couple', label:'Us'},
      {id:'gallery', label:'Moments'},
      {id:'rsvp', label:'Be With Us'},
    ];
    sections=sections.filter(s=>showSection(({story:'hero',tunnel:'story',invite:'invitation'})[s.id]||s.id)&&(s.id!=='gallery'||galleryPhotos.length));
    var [active,setActive] = R.useState('story');
    R.useEffect(function(){
      function onScroll(){
        var mid = window.innerHeight*0.5;
        var best = sections[0]?.id || "", bestY = Infinity;
        for (var i=0;i<sections.length;i++) {
          var el = document.getElementById(sections[i].id);
          if (!el) continue;
          var r = el.getBoundingClientRect();
          if (r.top <= mid && r.bottom > 80) { best = sections[i].id; bestY = r.top; }
        }
        setActive(best);
      }
      onScroll();
      window.addEventListener('scroll', onScroll, {passive:true});
      return function(){ window.removeEventListener('scroll', onScroll); };
    },[]);
    if (!sections.length) return null;
    return h('nav',{className:'chapter-labels','aria-label':'Wedding chapters'},
      sections.map(function(s){
        return h('a',{ key:s.id, href:'#'+s.id, className:cx('chapter-label', s.id===active && 'is-active'), 'aria-current':s.id===active?'location':undefined },
          h('span',null,s.label)
        );
      })
    );
  }

  /* ─── Film nav ─── */
  function FilmNav(props) {
    var sy = M.useScroll().scrollYProgress;
    var lastY = R.useRef(0);
    var navRef = R.useRef(null);
    var trackRef = R.useRef(null);
    R.useEffect(function(){
      if (!props.onTrackState || !trackRef.current) return;
      window.EAMusic.configure(cfg, { templateId:'moonlit-mehfil', control:trackRef.current, onState:props.onTrackState });
    },[props.onTrackState]);
    var [vis,setVis] = R.useState(true);
    var [focused,setFocused] = R.useState(false);
    var entered = props.entered !== false;
    R.useEffect(function(){
      return sy.on('change', function(v){
        var dy = v - lastY.current;
        setVis(dy<=0 || v<0.04 || v>0.94);
        lastY.current = v;
      });
    },[]);
    R.useEffect(function(){
      var nav = navRef.current;
      if (!nav) return;
      var root = document.documentElement, previous = root.style.getPropertyValue('--moonlit-nav-height');
      var height = 0;
      function measure(){
        var next = nav.offsetHeight;
        if (next && next !== height) { height = next; root.style.setProperty('--moonlit-nav-height', next + 'px'); }
      }
      measure();
      var observer = typeof ResizeObserver === 'function' ? new ResizeObserver(measure) : null;
      if (observer) observer.observe(nav); else window.addEventListener('resize', measure, {passive:true});
      return function(){
        if (observer) observer.disconnect(); else window.removeEventListener('resize', measure);
        if (previous) root.style.setProperty('--moonlit-nav-height', previous); else root.style.removeProperty('--moonlit-nav-height');
      };
    },[entered, props.musicShown]);
    if (!entered && props.musicShown === false) return null;
    var shown = !entered || vis || focused;
    var hasMusic = props.musicShown !== false;
    var dockX = hasMusic ? 0 : '-50%';
    return h(mo.nav,{
      ref:navRef, className:cx('film-nav', hasMusic && 'has-music', !entered && 'is-opening'), 'aria-label':entered?'Wedding sections':'Invitation music',
      onFocusCapture:function(){ setFocused(true); },
      onBlurCapture:function(event){ if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false); },
      initial:{ x:dockX },
      animate:{ x:dockX, y:shown?0:84, opacity:shown?1:0 },
      transition:{ duration:0.32, ease:SMOOTH }
    },
      hasMusic && h('button',{
        type:'button', className:cx('music-pill', props.musicOn && 'is-playing'),
        ...(props.onTrackState ? { ref:trackRef } : {
          onClick:props.onMusic, 'aria-label':props.musicOn?'Pause music':'Play ambient music',
          'aria-pressed':Boolean(props.musicOn), title: props.musicLabel || ''
        })
      },
        h('span',{className:'bars'}, h('i'), h('i'), h('i'))
      ),
      entered && showSection('hero') && h('a',{href:'#story'},'Story'),
      entered && showSection('invitation') && h('a',{href:'#invite'},'Invite'),
      entered && showSection('events') && h('a',{href:'#events'},'Events'),
      entered && showSection('gallery') && galleryPhotos.length > 0 && h('a',{href:'#gallery'},'Gallery'),
      entered && showSection('rsvp') && h('a',{href:'#rsvp'},'RSVP')
    );
  }

  /* ─── Preloader — Lantern Ascent to Moonlight ─── */
  function Preloader(props){
    var [pct,setPct] = R.useState(0);
    var reducedRef = R.useRef(false);

    R.useEffect(function(){
      try { reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(_){}
      var start=Date.now(), total = reducedRef.current ? 900 : 2200, raf;
      function tick(){
        var p=Math.min(100, Math.round((Date.now()-start)/total*100));
        setPct(p);
        if (p<100) { raf = requestAnimationFrame(tick); }
        else { setTimeout(props.onDone, 360); }
      }
      raf = requestAnimationFrame(tick);
      return function(){ cancelAnimationFrame(raf); };
    },[]);

    var diyas = R.useMemo(function(){
      var arr = [];
      for (var i=0; i<10; i++){
        var seed = i * 41;
        arr.push({
          x:        6 + (seed % 86),
          delay:    (i % 5) * 0.08,
          duration: 1.15 + ((seed * 3) % 5) * 0.08,
          sway:     (i % 2 === 0 ? 1 : -1) * (10 + (seed % 16)),
          size:     22 + (i % 4) * 7,    // 22, 29, 36, 43 px wide lanterns
          rot:      (i % 2 === 0 ? 1 : -1) * (4 + (seed % 5)),
        });
      }
      return arr;
    }, []);

    var stars = R.useMemo(function(){
      var arr = [];
      for (var i=0; i<26; i++){
        var s = i * 137;
        arr.push({
          x: (s * 0.7) % 100,
          y: (s * 1.1) % 62,
          size: 8 + (i % 4) * 4,    // 8, 12, 16, 20 px star sprites
          delay: (i % 8) * 0.15,
          dur: 2.6 + (i % 4) * 0.45,
        });
      }
      return arr;
    }, []);

    var moonFormed = pct >= 52;
    var ringR = 60;
    var ringC = 2 * Math.PI * ringR;

    if (reducedRef.current){
      return h(mo.div,{ className:'preloader v2 is-reduced', exit:{ opacity:0 }, transition:{ duration:0.4 } },
        h('div',{className:'pl-moon-stage'},
          h('div',{className:'pl-moon'}, h(MoonOrb,null))
        ),
        h('p',{className:'pl-names'},
          h('span',{className:'pl-name-script', 'data-full-names':Math.max(bride.length, groom.length) > 12 || undefined}, bride, h('span',{className:'amp'},' & '), groom)
        ),
        h('p',{className:'pl-tagline'}, tagline)
      );
    }

    return h(mo.div,{
      className:'preloader v2',
      exit:{ opacity:0, filter:'blur(14px)', scale:1.05 },
      transition:{ duration:0.75, ease:FILM },
      role:'progressbar', 'aria-valuenow':pct, 'aria-valuemin':0, 'aria-valuemax':100,
      'aria-label':'Loading invitation'
    },
      /* starfield — real SVG stars */
      h('div',{className:'pl-stars','aria-hidden':true},
        stars.map(function(st,i){
          return h(mo.span,{
            key:'s'+i, className:'pl-star',
            style:{ left:st.x+'%', top:st.y+'%', width:st.size+'px', height:st.size+'px' },
            initial:{ opacity:0, scale:0.8 },
            animate:{ opacity:[0, 0.95, 0.4, 1, 0.45], scale:[0.85, 1.05, 0.92, 1.08, 0.9], rotate:[0, 6, 0, -6, 0] },
            transition:{ duration:st.dur, delay:st.delay, repeat:Infinity, ease:'easeInOut' }
          },
            h('img',{ src:'assets/cinema/svg/star.svg', alt:'', draggable:false })
          );
        })
      ),

      /* mist at the horizon */
      h('div',{className:'pl-mist','aria-hidden':true}),

      /* rising sky-lanterns (kandil) — real SVG asset */
      !moonFormed && h('div',{className:'pl-diyas','aria-hidden':true},
        diyas.map(function(d,i){
          return h(mo.div,{
            key:'d'+i, className:'pl-diya',
            style:{ left:d.x+'%', width:d.size+'px' },
            initial:{ y:'112vh', x:0, opacity:0, scale:0.6, rotate:0 },
            animate:{
              y:'-34vh',
              x:[0, d.sway*0.6, d.sway*-0.3, d.sway*0.2],
              opacity:[0, 1, 1, 0.9, 0],
              scale:[0.6, 1, 1.04, 0.92],
              rotate:[0, d.rot, -d.rot*0.7, d.rot*0.4, 0]
            },
            transition:{ duration:d.duration, delay:d.delay, ease:[0.22, 0.61, 0.36, 1] }
          },
            h('img',{ src:'assets/cinema/svg/sky-lantern.svg', alt:'', draggable:false })
          );
        })
      ),

      /* moon stage */
      h('div',{className:'pl-moon-stage'},
        /* bloom flash on formation */
        moonFormed && h(mo.div,{
          className:'pl-flash','aria-hidden':true,
          initial:{ opacity:0, scale:0.35 },
          animate:{ opacity:[0, 0.95, 0], scale:[0.35, 2.6, 3.6] },
          transition:{ duration:1.1, ease:'easeOut' }
        }),

        /* moon */
        h(mo.div,{
          className:'pl-moon',
          initial:{ opacity:0, scale:0.55, filter:'blur(22px)' },
          animate: moonFormed
            ? { opacity:1, scale:1, filter:'blur(0px)' }
            : { opacity:0, scale:0.55, filter:'blur(22px)' },
          transition:{ duration:0.95, ease:FILM }
        }, h(MoonOrb,null)),

        /* gold ring progress */
        h('svg',{className:'pl-ring', viewBox:'0 0 160 160','aria-hidden':true},
          h('defs',null,
            h('linearGradient',{id:'pl-ring-grad', x1:'0%', y1:'0%', x2:'100%', y2:'100%'},
              h('stop',{offset:'0%',  stopColor:'#8a2640'}),
              h('stop',{offset:'45%', stopColor:'#edc36e'}),
              h('stop',{offset:'100%',stopColor:'#f8dc92'})
            )
          ),
          h('circle',{ cx:80, cy:80, r:ringR, fill:'none', stroke:'rgba(237,195,110,0.14)', strokeWidth:1 }),
          h(mo.circle,{
            cx:80, cy:80, r:ringR, fill:'none',
            stroke:'url(#pl-ring-grad)',
            strokeWidth:1.5, strokeLinecap:'round',
            strokeDasharray: ringC,
            style:{ transformOrigin:'80px 80px', transform:'rotate(-90deg)' },
            initial:{ strokeDashoffset: ringC },
            animate:{ strokeDashoffset: ringC * (1 - pct/100) },
            transition:{ duration:0.18, ease:'linear' }
          })
        )
      ),

      /* names — calligraphic reveal */
      h(mo.div,{
        className:'pl-names',
        initial:{ opacity:0, y:22, filter:'blur(8px)' },
        animate: moonFormed
          ? { opacity:1, y:0, filter:'blur(0px)' }
          : { opacity:0, y:22, filter:'blur(8px)' },
        transition:{ duration:1.0, ease:FILM, delay: moonFormed ? 0.18 : 0 }
      },
        h('span',{className:'pl-name-script', 'data-full-names':Math.max(bride.length, groom.length) > 12 || undefined},
          h('span',{className:'pl-name-word'}, bride),
          h('span',{className:'amp'},' & '),
          h('span',{className:'pl-name-word'}, groom)
        )
      ),

      /* tagline */
      h(mo.p,{
        className:'pl-tagline',
        initial:{ opacity:0, y:8 },
        animate: moonFormed ? { opacity:1, y:0 } : { opacity:0, y:8 },
        transition:{ duration:1.0, ease:FILM, delay: moonFormed ? 0.52 : 0 }
      }, tagline),

      /* three pulsing dots — ambient progress signal */
      h('div',{className:'pl-dots','aria-hidden':true},
        [0,1,2].map(function(i){
          return h(mo.span,{
            key:'pd'+i, className:'pl-dot',
            animate:{ opacity:[0.22, 1, 0.22], scale:[0.9, 1.15, 0.9] },
            transition:{ duration:1.5, delay:i*0.2, repeat:Infinity, ease:'easeInOut' }
          });
        })
      )
    );
  }

  /* ─── Opening film — pull-the-light interactive ─── */
  function OpeningFilm(props){
    var [pull,setPull]   = R.useState(0);     // 0..1 drag progress
    var [opened,setOpened] = R.useState(false);
    var [ready,setReady] = R.useState(false); // intro fade-in done
    var startY  = R.useRef(null);
    var pullRef = R.useRef(0);
    var rafRef  = R.useRef(0);
    var sectionRef = R.useRef(null);
    var reducedRef = R.useRef(false);

    R.useEffect(function(){
      try { reducedRef.current = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch(_){}
      var t = setTimeout(function(){ setReady(true); }, 700);
      return function(){ clearTimeout(t); };
    },[]);

    // pointer parallax — sets --mx, --my (-1..1) for depth layers
    R.useEffect(function(){
      if (reducedRef.current) return;
      var raf = 0, tx = 0, ty = 0;
      function onMove(e){
        var x = (e.clientX / window.innerWidth - 0.5) * 2;
        var y = (e.clientY / window.innerHeight - 0.5) * 2;
        tx = x; ty = y;
        if (!raf) raf = requestAnimationFrame(apply);
      }
      function apply(){
        raf = 0;
        var el = sectionRef.current; if (!el) return;
        el.style.setProperty('--mx', tx.toFixed(3));
        el.style.setProperty('--my', ty.toFixed(3));
      }
      window.addEventListener('pointermove', onMove, { passive:true });
      return function(){
        window.removeEventListener('pointermove', onMove);
        if (raf) cancelAnimationFrame(raf);
      };
    },[]);

    var stars = R.useMemo(function(){
      var arr = [];
      for (var i=0; i<32; i++){
        var s = i * 113;
        arr.push({
          x:    (s * 0.73) % 100,
          y:    (s * 0.91) % 72,
          size: 7 + (i % 4) * 4,     // 7, 11, 15, 19 px star sprites
          delay:(i % 9) * 0.18,
          dur:  2.8 + (i % 5) * 0.5,
          depth:0.2 + (i % 4) * 0.25,
        });
      }
      return arr;
    }, []);

    var embers = R.useMemo(function(){
      var arr = [];
      for (var i=0; i<12; i++){
        var s = i * 67;
        arr.push({
          x:        4 + (s % 92),
          delay:    (i * 0.85) % 6,
          duration: 8.5 + (i % 5) * 1.4,
          sway:     (i % 2 === 0 ? 1 : -1) * (8 + (s % 18)),
          size:     8 + (i % 3) * 4,   // 8, 12, 16 px ember sprites
        });
      }
      return arr;
    }, []);

    function clamp(v,a,b){ return Math.max(a, Math.min(b,v)); }
    function setP(v){ pullRef.current = v; setPull(v); }

    function trigger(){
      if (opened) return;
      setOpened(true);
      setP(1);
      if (props.onPing) props.onPing();
      setTimeout(props.onEnter, 1500);
    }

    function onPD(e){
      if (opened) return;
      try { e.currentTarget.setPointerCapture(e.pointerId); } catch(_){}
      startY.current = e.clientY;
      cancelAnimationFrame(rafRef.current);
    }
    function onPM(e){
      if (opened || startY.current==null) return;
      var dy = e.clientY - startY.current;
      setP(clamp(dy/260, 0, 1));
    }
    function onPU(){
      if (opened) return;
      if (startY.current==null) return;
      if (pullRef.current >= 0.62) { startY.current=null; trigger(); return; }
      var p0 = pullRef.current, t0 = performance.now();
      function back(){
        var t = (performance.now()-t0)/360;
        if (t>=1) { setP(0); return; }
        setP(p0*Math.pow(1-t, 1.8));
        rafRef.current = requestAnimationFrame(back);
      }
      rafRef.current = requestAnimationFrame(back);
      startY.current = null;
    }

    var phase2 = pull > 0.18;
    var phase3 = pull > 0.5;
    var instr = opened ? 'Welcome inside' :
                pull >= 0.62 ? 'Release to enter' :
                pull > 0.06  ? 'Keep pulling…'    :
                'Pull the light to begin';

    return h(mo.section,{
      ref: sectionRef,
      className: cx('opening-film', opened && 'is-open', ready && 'is-ready'),
      style:{ '--pull': pull },
      initial:{ opacity:1 },
      exit:{ opacity:0, scale:1.05, filter:'blur(18px)' },
      transition:{ duration:0.95, ease:FILM }
    },
      h('div',{className:'op-bg','aria-hidden':true},
        h(SmartImg,{ src: heroImg, alt:'', loading:'eager' })
      ),
      h('div',{className:'op-vignette','aria-hidden':true}),
      h('div',{className:'op-blackout','aria-hidden':true}),

      /* atmospheric layers — synced with preloader */
      h('div',{className:'op-far-moon','aria-hidden':true}),
      h('div',{className:'op-mist','aria-hidden':true}),
      !reducedRef.current && h('div',{className:'op-stars','aria-hidden':true},
        stars.map(function(st,i){
          return h(mo.span,{
            key:'os'+i, className:'op-star',
            style:{ left:st.x+'%', top:st.y+'%', width:st.size+'px', height:st.size+'px', '--d':st.depth },
            initial:{ opacity:0 },
            animate:{ opacity:[0.2, 0.85, 0.35, 0.95, 0.25], scale:[0.92, 1.06, 0.96, 1.08, 0.94], rotate:[0, 5, 0, -5, 0] },
            transition:{ duration:st.dur, delay:st.delay, repeat:Infinity, ease:'easeInOut' }
          },
            h('img',{ src:'assets/cinema/svg/star.svg', alt:'', draggable:false })
          );
        })
      ),
      !reducedRef.current && h('div',{className:'op-embers','aria-hidden':true},
        embers.map(function(em,i){
          return h(mo.span,{
            key:'oe'+i, className:'op-ember',
            style:{ left:em.x+'%', width:em.size+'px', height:em.size+'px' },
            initial:{ opacity:0, y:'105vh' },
            animate:{
              y:['105vh','-22vh'],
              x:[0, em.sway*0.6, em.sway*-0.4, em.sway*0.3, 0],
              opacity:[0, 0.95, 0.75, 0.55, 0],
              scale:[0.9, 1, 1.08, 0.96, 0.85]
            },
            transition:{ duration:em.duration, delay:em.delay, repeat:Infinity, ease:[0.42, 0, 0.58, 1] }
          },
            h('img',{ src:'assets/cinema/svg/ember.svg', alt:'', draggable:false })
          );
        })
      ),

      h('div',{className:'op-curtain left','aria-hidden':true},
        h('span',{className:'op-curtain-fold'})
      ),
      h('div',{className:'op-curtain right','aria-hidden':true},
        h('span',{className:'op-curtain-fold'})
      ),

      h('div',{className:'op-bloom','aria-hidden':true}),
      h('div',{className:'op-rays','aria-hidden':true}),

      // Hanging lantern + cord + draggable tassel
      h('div',{className:'op-rig'},
        h('div',{className:'op-lantern','aria-hidden':true},
          h('img',{ className:'op-lantern-img', src:'assets/cinema/svg/lantern.svg', alt:'', draggable:false }),
          h('span',{className:'op-lantern-glow','aria-hidden':true})
        ),
        h('div',{className:'op-cord-wrap'},
          h('span',{className:'op-cord-line'})
        ),
        h('button',{
          type:'button', className:'op-handle',
          onPointerDown:onPD, onPointerMove:onPM, onPointerUp:onPU, onPointerCancel:onPU,
          onClick: function(){ if (!opened && pullRef.current<0.04) trigger(); },
          'aria-label':'Pull the light to open the invitation'
        },
          h('span',{className:'op-tassel-knob','aria-hidden':true}),
          h('span',{className:'op-tassel-fringe','aria-hidden':true})
        )
      ),

      // Title plate
      h('div',{className:cx('op-titles', phase2 && 'is-on', phase3 && 'is-bright')},
        h('p',{className:'op-eye'},'A moonlit invitation'),
        h('h1',null,
          h('span',{'data-presentation-name':'bride'},bride), ' ',
          h('span',{className:'amp'},'&'), ' ',
          h('span',{'data-presentation-name':'groom'},groom)
        ),
        h('p',{className:'op-tag'}, tagline),
        h('p',{className:'op-meta'}, fmtLong(dateIso))
      ),

      h('div',{className:'op-instr'}, h('span',{key:instr},instr)),
      h('button',{ className:'op-skip', type:'button', onClick: trigger }, 'Skip intro')
    );
  }

  /* ─── Chapter divider with cinematic entry ─── */
  function ChapterDivider(props){
    return h(mo.div,{
      className:'chapter-divider',
      initial:{ opacity:0 }, whileInView:{ opacity:1 },
      transition:{ duration:0.9, ease:FILM },
      viewport:{ once:true, amount:0.5 },
      'aria-hidden':true
    },
      h(mo.div,{
        className:'chapter-divider-text',
        initial:{ opacity:0, y:30, rotateX:-22, scale:0.92 },
        whileInView:{ opacity:1, y:0, rotateX:0, scale:1 },
        transition:{ duration:1.1, ease:FILM },
        viewport:{ once:true, amount:0.5 }
      },
        props.num && h('span',{className:'chapter-divider-num'}, props.num),
        h('span',{className:'chapter-divider-label'}, props.label),
        h('span',{className:'chapter-divider-stars','aria-hidden':true},
          h('i'), h('i'), h('i')
        )
      )
    );
  }

  /* ─── Floating petals canvas ─── */
  function PetalField(){
    var ref = R.useRef(null);
    R.useEffect(function(){
      var canvas = ref.current; if (!canvas) return;
      var reduced = window.matchMedia('(prefers-reduced-motion:reduce)').matches;
      if (reduced) return;
      var ctx = canvas.getContext('2d');
      var raf, w, hh, petals=[];
      function resize(){
        var dpr = window.devicePixelRatio || 1;
        w = canvas.width = Math.floor(canvas.parentElement.offsetWidth*dpr);
        hh = canvas.height = Math.floor(canvas.parentElement.offsetHeight*dpr);
        canvas.style.width = canvas.parentElement.offsetWidth+'px';
        canvas.style.height = canvas.parentElement.offsetHeight+'px';
        var n = isMobile() ? 16 : 28;
        petals = Array.from({length:n}, function(){
          return {
            x: Math.random()*w,
            y: Math.random()*hh,
            r: (6+Math.random()*8)*dpr,
            vx: (Math.random()-0.5)*0.6*dpr,
            vy: (0.3+Math.random()*0.5)*dpr,
            spin: (Math.random()-0.5)*0.04,
            rot: Math.random()*Math.PI*2,
            hue: Math.random()<0.5 ? 'gold' : 'rose'
          };
        });
      }
      function draw(){
        ctx.clearRect(0,0,w,hh);
        for (var i=0;i<petals.length;i++){
          var p = petals[i];
          p.x += p.vx; p.y += p.vy; p.rot += p.spin;
          if (p.y > hh+20) { p.y = -20; p.x = Math.random()*w; }
          if (p.x < -20) p.x = w+20;
          if (p.x > w+20) p.x = -20;
          ctx.save();
          ctx.translate(p.x, p.y);
          ctx.rotate(p.rot);
          var grd = ctx.createRadialGradient(0,0,0,0,0,p.r);
          if (p.hue==='gold'){ grd.addColorStop(0,'rgba(255,228,164,0.85)'); grd.addColorStop(1,'rgba(237,195,110,0)'); }
          else                { grd.addColorStop(0,'rgba(255,180,180,0.7)');  grd.addColorStop(1,'rgba(180,80,80,0)'); }
          ctx.fillStyle = grd;
          ctx.beginPath();
          ctx.ellipse(0,0,p.r*0.6,p.r,0,0,Math.PI*2);
          ctx.fill();
          ctx.restore();
        }
        raf = requestAnimationFrame(draw);
      }
      resize(); draw();
      var ro = new ResizeObserver(resize);
      ro.observe(canvas.parentElement);
      return function(){ cancelAnimationFrame(raf); ro.disconnect(); };
    },[]);
    return h('canvas',{ ref:ref, className:'petal-canvas','aria-hidden':true });
  }

  /* ─── HERO — CSS Grid layout, no overlap ─── */
  function HeroSection(){
    var ref = R.useRef(null);
    var t = useTilt(8);
    var lit = useLitSurface();
    var sp = M.useScroll({ target:ref, offset:['start start','end start'] }).scrollYProgress;

    var bgY      = M.useTransform(sp,[0,1],['0%','12%']);
    var bgScale  = M.useTransform(sp,[0,1],[1.06,1.16]);
    var silY     = M.useTransform(sp,[0,1],['0%','-6%']);
    var contentY = M.useTransform(sp,[0,1],['0%','22%']);
    var contentOp= M.useTransform(sp,[0,0.7,1],[1,0.85,0]);
    var moonY    = M.useTransform(sp,[0,1],['0%','-30%']);
    var moonOp   = M.useTransform(sp,[0,0.6,1],[1,0.7,0]);
    var dp = dateParts(dateIso);
    var venueShort = (venue.split(',')[0]||'').trim();
    var venueCity  = (venue.split(',')[1]||'').trim();

    return h('section', Object.assign({ className:'hero-cinema', id:'story', ref:ref },{}, t.handlers),
      // Layer 1: full-bleed palace photo
      h(mo.div,{
        ref: lit.ref,
        className:'hero-stage',
        style:{ y:bgY, scale:bgScale },
        onPointerMove: lit.handlers.onPointerMove,
        onPointerEnter: lit.handlers.onPointerEnter,
        onPointerLeave: lit.handlers.onPointerLeave
      },
        h(SmartImg,{ src:heroImg, alt:'', loading:'eager' }),
        h('div',{className:'hero-stage-grade','aria-hidden':true}),
        h('div',{className:'hero-stage-vignette','aria-hidden':true}),
        h('div',{className:'hero-stage-warm','aria-hidden':true}),
        h('div',{className:'hero-stage-light','aria-hidden':true})
      ),

      // Layer 2: light rays (cinematic god-rays)
      h('div',{className:'hero-rays','aria-hidden':true}),

      // Layer 3: palace silhouette foreground (SVG)
      h(mo.svg,{
        className:'hero-silhouette','aria-hidden':true,
        viewBox:'0 0 1600 400', preserveAspectRatio:'xMidYMax slice',
        style:{ y:silY, x:t.tilt.x*-18 }
      },
        h('defs',null,
          h('linearGradient',{id:'silGrad',x1:'0',y1:'0',x2:'0',y2:'1'},
            h('stop',{offset:'0',stopColor:'#03060e',stopOpacity:'0.4'}),
            h('stop',{offset:'1',stopColor:'#000',stopOpacity:'0.96'})
          )
        ),
        h('path',{ fill:'url(#silGrad)',
          d:'M0,400 L0,260 L60,250 L80,240 L120,250 L140,230 L160,235 L180,210 L200,215 L220,200 L240,205 L260,180 L300,175 L320,160 L340,170 L380,150 L400,155 L420,130 L450,135 L480,110 L520,115 L540,100 L580,108 L600,90 L640,95 L660,80 L700,85 L730,68 L770,72 L800,60 L840,68 L880,75 L920,68 L960,75 L1000,85 L1040,95 L1080,110 L1120,120 L1160,135 L1200,150 L1240,165 L1280,180 L1320,195 L1360,215 L1400,230 L1440,245 L1480,255 L1520,265 L1560,275 L1600,285 L1600,400 Z'
        }),
        // Spires & domes
        h('rect',{ fill:'#000', x:'380', y:'120', width:'14', height:'40' }),
        h('circle',{ fill:'#000', cx:'387', cy:'118', r:'8' }),
        h('rect',{ fill:'#000', x:'780', y:'40', width:'18', height:'60' }),
        h('circle',{ fill:'#000', cx:'789', cy:'38', r:'10' }),
        h('rect',{ fill:'#000', x:'1100', y:'90', width:'12', height:'40' }),
        h('circle',{ fill:'#000', cx:'1106', cy:'88', r:'7' })
      ),

      // Layer 4: floating petals
      !staticCardPreview && h(PetalField),

      // Moon
      h(mo.div,{
        className:'hero-moon','aria-hidden':true,
        style:{ y:moonY, opacity:moonOp, x:t.tilt.x*-22 },
        animate:staticCardPreview ? undefined : {
          filter:[
            'drop-shadow(0 0 24px rgba(220,224,235,0.32))',
            'drop-shadow(0 0 48px rgba(220,224,235,0.45))',
            'drop-shadow(0 0 24px rgba(220,224,235,0.32))'
          ]
        },
        transition:{ duration:5.4, repeat:Infinity, ease:'easeInOut' }
      },
        h(MoonOrb,null)
      ),

      // GRID CHROME — top row, content row, bottom row
      h('div',{className:'hero-chrome'},
        // Top-left intentionally empty (slate removed — served no user purpose)
        h('div',{className:'hc-area hc-top-l'}),
        // Top-right empty (moon goes here visually)
        h('div',{className:'hc-area hc-top-r'}),

        // Center content row
        h(mo.div,{
          className:'hc-area hc-center',
          style:{ y:contentY, opacity:contentOp }
        },
          h('p',{className:'hc-eye'},
            h('i'), h('span',null,'Together with their families'), h('i')
          ),
          h('h1',{className:'hc-title'},
            h(ShimmerText,{ text: bride, presentationSlot:'hero-bride', className:'hc-name', style:{ '--shimmer-delay':'280ms' } }),
            h('span',{className:'hc-amp'}, h(ShimmerText,{ text:'&', style:{ '--shimmer-delay':'780ms' } })),
            h(ShimmerText,{ text: groom, presentationSlot:'hero-groom', className:'hc-name', style:{ '--shimmer-delay':'900ms' } })
          ),
          h('p',{className:'hc-tag'}, tagline),
          h('div',{className:'hc-meta'},
            h('span',null, fmtLong(dateIso)),
            h('i'),
            h('span',null, venueShort)
          ),
          h('div',{className:'hc-diyas'},
            h(Diya,{ size:'sm' }),
            h(Diya,{ size:'sm', startLit:true }),
            h(Diya,{ size:'sm' })
          ),
          h('div',{className:'hc-cue'},
            h('span',{className:'cue-track','aria-hidden':true}, h('span',{className:'cue-dot'})),
            h('span',{className:'cue-label'},'Scroll to enter the night')
          )
        ),

        // Bottom-left intentionally empty (slate removed)
        h('div',{className:'hc-area hc-bot-l'}),
        // Bottom-right datestamp
        h('div',{className:'hc-area hc-bot-r'},
          h('div',{className:'hero-datestamp'},
            h('span',{className:'ds-lbl'},'Save the Date'),
            h('div',{className:'ds-row'},
              h('strong',null, dp.day),
              h('span',{className:'ds-mid'},
                h('em',null, dp.mon),
                h('em',null, dp.year)
              )
            ),
            h('span',{className:'ds-foot'}, venueCity || venueShort)
          )
        )
      ),

      // Letterbox bars on top (z above everything)
      h('div',{className:'hero-lb top','aria-hidden':true}),
      h('div',{className:'hero-lb bot','aria-hidden':true})
    );
  }

  /* ─── STORY TUNNEL — sticky scroll: dive into image, snap-cut to next ─── */
  function ReelScene(props){
    var sc = props.scene, idx = props.index, total = props.total;
    var p = props.progress;
    var slice = 1/total;
    var s0    = idx*slice;
    var sIn   = s0 + slice*0.10;   // image fully in by 10% of slice
    var sHold = s0 + slice*0.55;   // hold reading frame to 55%
    var sDive = s0 + slice*0.90;   // dive complete by 90%
    var s1    = s0 + slice;        // snap-cut by end of slice

    // Image fades in fast on entry, holds full opacity during read+dive, fades out at very end (snap-cut)
    var opacity = M.useTransform(p,
      [s0-0.001, s0, sIn-0.02, sDive, s1-0.005, s1],
      [0, 0, 1, 1, 1, 0]
    );
    // Image scale: comes in slightly small → 1 → subtle ken-burns → gentle dive out
    // Was [0.94, 1.0, 1.06, 1.6, 1.9] — way too much zoom at sDive/s1 ("dive" felt like a punch-zoom)
    var scale = M.useTransform(p,
      [s0, sIn, sHold, sDive, s1],
      [0.96, 1.0, 1.04, 1.10, 1.14]
    );
    // Blur: small enter blur, sharp during read, soft fade-out (no aggressive dive blur)
    var blurNum = M.useTransform(p,
      [s0, sIn, sHold, sDive, s1],
      [3, 0, 0, 2, 6]
    );
    var filter = M.useTransform(blurNum, function(b){ return 'blur('+b.toFixed(2)+'px)'; });

    // Text: appears just after image, holds, fades during dive
    var tOpacity = M.useTransform(p,
      [s0, sIn, sIn+slice*0.06, sHold, sHold+slice*0.18],
      [0, 0, 1, 1, 0]
    );
    var tY = M.useTransform(p,
      [s0, sIn+slice*0.06, sHold, sHold+slice*0.18],
      [44, 0, 0, -32]
    );
    // Slow ken-burns drift on the inner image — subtle, not "punch zoom"
    var imgY    = M.useTransform(p,[s0,s1],['2%','-2%']);
    var imgScK  = M.useTransform(p,[s0,s1],[1.02, 1.06]);

    var titleLines = subst(sc.title||'').split('\n');

    return h(mo.div,{
      className:'reel-scene',
      style:{ opacity: opacity, scale: scale, filter: filter },
      'aria-label': sc.kicker
    },
      h('div',{className:'reel-img lit-photo'},
        h(mo.div,{ className:'reel-img-inner', style:{ y:imgY, scale:imgScK }},
          h(SmartImg,{ src: sc.image, alt: sc.kicker, loading: idx<2 ? 'eager' : 'lazy' })
        ),
        h('div',{className:'reel-img-shade','aria-hidden':true}),
        h('div',{className:'reel-img-vignette','aria-hidden':true}),
        h('div',{className:'lit-glow','aria-hidden':true})
      ),
      h(mo.div,{ className:'reel-copy', style:{ opacity: tOpacity, y: tY }},
        h('span',{className:'reel-num'}, String(idx+1).padStart(2,'0') + ' / ' + String(total).padStart(2,'0')),
        h('p',{className:'reel-kicker'}, subst(sc.kicker)),
        h('h2',null, titleLines.map(function(ln,i){
          return h(R.Fragment,{key:i}, ln, i<titleLines.length-1 && h('br'));
        })),
        h('p',{className:'reel-body'}, subst(sc.copy)),
        h('p',{className:'reel-mood'}, h('em',null, subst(sc.mood)))
      )
    );
  }

  function StoryTunnel(){
    var ref = R.useRef(null);
    var sp = M.useScroll({ target:ref, offset:['start start','end end'] }).scrollYProgress;
    var smooth = M.useSpring(sp,{ stiffness:60, damping:22, mass:0.9 });
    var n = story.length || 1;

    var [active,setActive] = R.useState(0);
    R.useEffect(function(){
      return smooth.on('change', function(v){
        var slice = 1/n;
        var i = Math.min(n-1, Math.max(0, Math.floor(v / slice + 0.0001)));
        setActive(i);
      });
    },[n]);

    return h('section',{
      className:'scene-tunnel', id:'tunnel', ref:ref,
      style:{ height:(n*180)+'vh' }
    },
      h('div',{className:'tunnel-sticky'},
        h('div',{className:'tunnel-back','aria-hidden':true}),
        h('div',{className:'reel-stage'},
          story.map(function(sc,i){
            return h(ReelScene,{ key:i, scene:sc, index:i, total:n, progress:smooth });
          })
        ),
        h('div',{className:'tunnel-grain','aria-hidden':true}),
        h('div',{className:'tunnel-letterbox top','aria-hidden':true}),
        h('div',{className:'tunnel-letterbox bot','aria-hidden':true}),

        h('div',{className:'tunnel-dots','aria-hidden':true},
          story.map(function(sc,i){
            return h('span',{ key:i, className: cx('tdot', i===active && 'is-on', i<active && 'is-past') });
          })
        ),
        h('div',{className:'tunnel-meta'},
          h('span',{className:'now'}, String(active+1).padStart(2,'0')),
          h('span',{className:'sep'},'·'),
          h(AP,{ mode:'wait' },
            h(mo.em,{
              key: active,
              initial:{ opacity:0, y:8 },
              animate:{ opacity:1, y:0 },
              exit:   { opacity:0, y:-8 },
              transition:{ duration:0.32, ease:SMOOTH }
            }, story[active] && subst(story[active].kicker))
          )
        ),
        h('div',{className:'tunnel-scroll-hint','aria-hidden':true},
          h('span',null,'Keep scrolling'),
          h('i')
        )
      )
    );
  }

  /* ─── COUNTDOWN — flip-clock cinematic ─── */
  function CountdownDigit(props){
    return h(AP,{ mode:'wait', initial:false },
      h(mo.span,{
        key: props.value,
        className:'cc-digit',
        initial:{ rotateX:-90, opacity:0, y:-12 },
        animate:{ rotateX:0,   opacity:1, y:0 },
        exit:   { rotateX:90,  opacity:0, y:12 },
        transition:{ duration: props.fast?0.32:0.55, ease:SMOOTH }
      }, props.value)
    );
  }
  function CountdownCell(props){
    var val = String(props.value).padStart(props.width||2, '0').split('');
    return h(mo.div,{
      className:'cc-cell',
      whileHover:{ y:-6, rotateX:8, scale:1.02 },
      transition:{ duration:0.4, ease:SMOOTH }
    },
      h('span',{className:'cc-corners','aria-hidden':true},
        h('i'), h('i'), h('i'), h('i')
      ),
      h('span',{className:'cc-glow','aria-hidden':true}),
      h('span',{className:'cc-seam','aria-hidden':true}),
      h('div',{className:'cc-number'},
        val.map(function(d, i){
          return h('span',{ key:i, className:'cc-slot' },
            h(CountdownDigit,{ value:d, fast: props.fast })
          );
        })
      ),
      h('span',{className:'cc-label'}, props.label)
    );
  }
  function CountdownSection(){
    var cd = useCountdown(dateIso);
    var t = useTilt(6);
    var units = [
      { v:cd.d, l:'Days',    w:3 },
      { v:cd.h, l:'Hours',   w:2 },
      { v:cd.m, l:'Minutes', w:2 },
      { v:cd.s, l:'Seconds', w:2, fast:true }
    ];
    return h('section', Object.assign({ className:'countdown-section', id:'countdown' }, t.handlers),
      h('div',{className:'cd-bg','aria-hidden':true}),
      h('div',{className:'cd-grade','aria-hidden':true}),
      h('div',{className:'cd-light','aria-hidden':true}),
      h(mo.div,{
        className:'countdown-content',
        style:{ rotateX:t.tilt.rx*0.3, rotateY:t.tilt.ry*0.3 },
        initial:{ opacity:0, y:44 },
        whileInView:{ opacity:1, y:0 },
        transition:{ duration:0.92, ease:FILM },
        viewport:{ once:true, amount:0.38 }
      },
        h('div',{className:'cd-ornament-top','aria-hidden':true},
          h('span'), h('i',null,'✦'), h('span')
        ),
        h('p',{className:'eyebrow-line'},'The night approaches'),
        h('h2',{className:'countdown-title'},'Until the mehfil begins'),

        h('div',{className:'countdown-grid'},
          units.map(function(u,i){
            return h(R.Fragment,{ key:u.l },
              h(mo.div,{
                initial:{ opacity:0, y:30, rotateX:-12 },
                whileInView:{ opacity:1, y:0, rotateX:0 },
                transition:{ duration:0.7, delay:i*0.12, ease:FILM },
                viewport:{ once:true }
              },
                h(CountdownCell,{ value:u.v, label:u.l, width:u.w, fast:u.fast })
              ),
              i < units.length-1 && h('span',{ className:'cd-sep','aria-hidden':true },'✦')
            );
          })
        ),

        h('div',{className:'cd-filmstrip','aria-hidden':true},
          Array.from({length:18}).map(function(_,i){ return h('span',{key:i}); })
        ),

        h('p',{className:'countdown-date'},
          h('strong',null, fmtLong(dateIso)),
          h('span',{className:'cd-dot','aria-hidden':true}),
          h('span',{'data-countdown-location':''}, venue)
        )
      )
    );
  }

  /* ─── Scratch-to-reveal card ─── */
  function ScratchCard(props){
    var canvasRef = R.useRef(null);
    var [revealed,setRevealed] = R.useState(false);
    var drawing = R.useRef(false);
    var sized   = R.useRef(false);
    var lastPos = R.useRef(null);

    R.useEffect(function(){
      if (revealed && props.onReveal) props.onReveal();
    }, [revealed]);

    function setupCanvas(){
      var c = canvasRef.current; if (!c) return;
      var wrap = c.parentElement; if (!wrap) return;
      var w = wrap.offsetWidth, h2 = wrap.offsetHeight;
      var dpr = window.devicePixelRatio || 1;
      c.width = Math.max(2, Math.floor(w*dpr));
      c.height= Math.max(2, Math.floor(h2*dpr));
      c.style.width = w+'px'; c.style.height = h2+'px';
      var g = c.getContext('2d'); g.scale(dpr,dpr);
      function roundedRect(x,y,ww,hh,radius){
        var rr = Math.min(radius, ww/2, hh/2);
        g.beginPath();
        g.moveTo(x+rr,y);
        g.lineTo(x+ww-rr,y);
        g.quadraticCurveTo(x+ww,y,x+ww,y+rr);
        g.lineTo(x+ww,y+hh-rr);
        g.quadraticCurveTo(x+ww,y+hh,x+ww-rr,y+hh);
        g.lineTo(x+rr,y+hh);
        g.quadraticCurveTo(x,y+hh,x,y+hh-rr);
        g.lineTo(x,y+rr);
        g.quadraticCurveTo(x,y,x+rr,y);
        g.closePath();
      }
      function drawDiamond(cx,cy,radius,fill){
        g.fillStyle = fill;
        g.beginPath();
        g.moveTo(cx, cy - radius);
        g.lineTo(cx + radius, cy);
        g.lineTo(cx, cy + radius);
        g.lineTo(cx - radius, cy);
        g.closePath();
        g.fill();
      }
      function drawSpacedText(text,x,y,spacing){
        var total = 0;
        for (var t=0;t<text.length;t++) total += g.measureText(text[t]).width + (t ? spacing : 0);
        var cursor = x - total / 2;
        for (var u=0;u<text.length;u++){
          var ch = text[u];
          var cw = g.measureText(ch).width;
          g.fillText(ch, cursor + cw / 2, y);
          cursor += cw + spacing;
        }
      }
      // Premium foil overlay for the scratch coat.
      g.clearRect(0,0,w,h2);
      var grad = g.createLinearGradient(0,0,w,h2);
      grad.addColorStop(0,'#b87934');
      grad.addColorStop(0.26,'#f8dfa3');
      grad.addColorStop(0.52,'#d19a47');
      grad.addColorStop(0.78,'#f4cd7e');
      grad.addColorStop(1,'#8f5529');
      g.fillStyle = grad;
      g.fillRect(0,0,w,h2);
      var shine = g.createRadialGradient(w*0.5,h2*0.34,4,w*0.5,h2*0.4,Math.max(w,h2)*0.62);
      shine.addColorStop(0,'rgba(255,250,218,0.66)');
      shine.addColorStop(0.48,'rgba(255,226,149,0.18)');
      shine.addColorStop(1,'rgba(62,22,12,0.2)');
      g.fillStyle = shine;
      g.fillRect(0,0,w,h2);

      g.save();
      g.globalAlpha = 0.26;
      g.lineWidth = 1;
      for (var i=-h2;i<w+h2;i+=12){
        g.strokeStyle = i % 24 === 0 ? 'rgba(255,251,220,0.52)' : 'rgba(95,43,19,0.28)';
        g.beginPath();
        g.moveTo(i, h2 + 6);
        g.lineTo(i + h2 + 18, -8);
        g.stroke();
      }
      g.restore();

      g.save();
      roundedRect(8,8,w-16,h2-16,18);
      g.strokeStyle = 'rgba(91,34,27,0.32)';
      g.lineWidth = 1;
      g.stroke();
      roundedRect(14,14,w-28,h2-28,14);
      g.strokeStyle = 'rgba(255,244,195,0.46)';
      g.stroke();
      g.restore();

      var cx = w/2, cy = h2/2;
      var sealR = Math.min(w,h2) * 0.27;
      var med = g.createRadialGradient(cx,cy-sealR*0.35,sealR*0.16,cx,cy,sealR);
      med.addColorStop(0,'rgba(255,248,214,0.9)');
      med.addColorStop(0.62,'rgba(218,157,69,0.42)');
      med.addColorStop(1,'rgba(101,39,25,0.28)');
      g.fillStyle = med;
      g.beginPath();
      g.arc(cx,cy,sealR,0,Math.PI*2);
      g.fill();
      g.strokeStyle = 'rgba(100,35,29,0.24)';
      g.lineWidth = 1;
      g.stroke();
      for (var k=0;k<14;k++){
        var angle = (Math.PI * 2 * k) / 14;
        drawDiamond(cx + Math.cos(angle) * sealR * 0.88, cy + Math.sin(angle) * sealR * 0.88, Math.max(1.5, sealR*0.04), 'rgba(107,42,29,0.32)');
      }

      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#5d1830';
      g.font = '800 '+Math.max(9, Math.min(12, w*0.043))+'px "Inter Tight", sans-serif';
      drawSpacedText('SCRATCH THE SEAL', cx, cy - sealR*0.22, Math.max(0.8, w*0.005));
      drawDiamond(cx, cy + sealR*0.08, Math.max(4, sealR*0.12), 'rgba(126,61,25,0.82)');
      g.fillStyle = 'rgba(42,20,8,0.78)';
      g.font = '500 '+Math.max(9, Math.min(11, w*0.038))+'px "Marcellus", serif';
      g.fillText('Reveal wedding date', cx, cy + sealR*0.42);
      g.globalCompositeOperation = 'destination-out';
      sized.current = true;
    }

    function scratch(x,y){
      var c = canvasRef.current; if (!c) return;
      var g = c.getContext('2d');
      var r = c.getBoundingClientRect();
      var px = x - r.left, py = y - r.top;
      g.lineCap = 'round'; g.lineJoin = 'round'; g.lineWidth = 36;
      if (lastPos.current){
        g.beginPath();
        g.moveTo(lastPos.current.x, lastPos.current.y);
        g.lineTo(px, py); g.stroke();
      }
      g.beginPath(); g.arc(px,py,20,0,Math.PI*2); g.fill();
      lastPos.current = {x:px,y:py};
    }
    function checkReveal(){
      var c = canvasRef.current; if (!c || revealed) return;
      var g = c.getContext('2d');
      var img = g.getImageData(0,0,c.width,c.height).data;
      var n=0, total = c.width*c.height;
      for (var i=3;i<img.length;i+=160) if (img[i]<24) n++;
      if (n / (total/40) > 0.4) setRevealed(true);
    }
    function reveal(){ setRevealed(true); }

    R.useEffect(function(){
      setupCanvas();
      function onResize(){ setupCanvas(); }
      window.addEventListener('resize', onResize);
      return function(){ window.removeEventListener('resize', onResize); };
    },[]);

    function onPD(e){ drawing.current = true; lastPos.current = null; try{e.currentTarget.setPointerCapture(e.pointerId);}catch(_){} scratch(e.clientX,e.clientY); }
    function onPM(e){ if (!drawing.current) return; scratch(e.clientX,e.clientY); }
    function onPU(){ drawing.current = false; lastPos.current = null; checkReveal(); }

    return h('div',{ className: cx('scratch-card-wrap') },
      h('div',{ className: cx('scratch-card', revealed && 'is-revealed') },
        h('div',{className:'scratch-reveal'},
          props.children
        ),
        !revealed && h('canvas',{
          ref:canvasRef, className:'scratch-canvas',
          onPointerDown:onPD, onPointerMove:onPM, onPointerUp:onPU, onPointerCancel:onPU
        })
      ),
      !revealed && h('button',{
        type:'button', className:'scratch-skip-link', onClick:reveal, 'aria-label':'Reveal date without scratching'
      }, 'Reveal date')
    );
  }

  /* ─── Marigold rain (triggers when scratch reveals) ─── */
  function MarigoldRain(){
    // Garland row anchored to the bottom of the section.
    // Each petal lives at bottom:0 of the strip, distributed across the width.
    // On entrance, they fall from above and settle in a clean line.
    // Same behavior on mobile and desktop — fully dynamic via percentages.
    var petals = R.useMemo(function(){
      var arr = [];
      var COUNT = 22;                                              // density
      // Pseudo-random generator — deterministic so positions stay consistent across renders
      function rnd(seed){ var x = Math.sin(seed * 9301 + 49297) * 233280; return x - Math.floor(x); }
      for (var i=0; i<COUNT; i++){
        // Center-based positioning (combined with x:'-50%' on the petal):
        // safe range 12-88% — keeps the biggest mobile petal (54px ≈ 13% on 414) entirely visible
        var baseLeft   = 12 + i * (76 / (COUNT - 1));
        var leftJitter = (rnd(i+1) - 0.5) * 6;                     // ±3% organic nudge
        arr.push({
          left:     baseLeft + leftJitter,                         // 5%-95% range
          delay:    0.05 + (i * 0.035) + rnd(i+7) * 0.25,
          duration: 1.2 + rnd(i+13) * 0.9,                         // 1.2-2.1s
          rotEnd:   (rnd(i+19) - 0.5) * 80,                        // ±40°
          startRot: (rnd(i+23) - 0.5) * 180,                       // ±90°
          size:     32 + Math.round(rnd(i+29) * 22),               // 32-54px — capped so nothing overflows on mobile
          bottom:   -6 + Math.round(rnd(i+37) * 24),               // -6 to +18px — two visible "rows" of depth
          zIndex:   10 + Math.round(rnd(i+41) * 6),
          opacity:  0.92 + rnd(i+43) * 0.08,
        });
      }
      return arr;
    }, []);

    return h('div',{className:'marigold-rain','aria-hidden':true},
      petals.map(function(p,i){
        return h(mo.span,{
          key:'mr'+i, className:'marigold-petal',
          style:{
            left: p.left+'%',
            bottom: p.bottom+'px',
            width: p.size+'px',
            height: p.size+'px',
            zIndex: p.zIndex,
          },
          initial:{ y:'-60vh', x:'-50%', rotate:p.startRot, opacity:0, scale:0.6 },
          animate:{
            y:[ '-60vh', '-5vh', '0vh' ],     // enter from above, slight overshoot, settle
            x: '-50%',                         // center the petal on the `left:` value
            rotate:[ p.startRot, p.rotEnd*1.2, p.rotEnd ],
            opacity:[ 0, p.opacity, p.opacity ],
            scale:[ 0.6, 1.04, 1 ]
          },
          transition:{
            duration: p.duration,
            delay:    p.delay,
            ease:[0.22, 1, 0.36, 1],         // settle-back curve
            times:[ 0, 0.82, 1 ]
          }
        },
          h('img',{ src:'assets/cinema/svg/marigold.svg', alt:'', draggable:false })
        );
      })
    );
  }

  /* ─── INVITATION RITUAL ─── */
  function InvitationRitual(){
    var [lit,setLit] = R.useState(false);
    var [revealed,setRevealed] = R.useState(false);
    var dp = dateParts(dateIso);
    return h('section',{ className:cx('invite-ritual', lit && 'is-lit', revealed && 'is-blessed'), id:'invite' },
      h(mo.div,{
        className:'lamp-orbit',
        initial:{ opacity:0, scale:0.88 },
        whileInView:{ opacity:1, scale:1 },
        transition:{ duration:0.95, ease:FILM },
        viewport:{ once:true, amount:0.3 }
      },
        h(mo.button,{
          type:'button', className:'lamp-button',
          onClick: function(){ setLit(true); },
          whileHover:{ scale:1.04 }, whileTap:{ scale:0.96 },
          'aria-pressed': lit,
          'aria-label': lit ? 'Lamp lit - invitation unsealed' : 'Tap the lamp to reveal the invitation'
        },
          h('img',{ className:'lamp-orb-img', src:'assets/cinema/svg/lantern.svg', alt:'', draggable:false }),
          h('span',{className:'lamp-glow','aria-hidden':true}),
          h('span',{className:'lamp-label'}, lit ? 'Invitation lit' : 'Tap to light')
        ),
        h('span',{ className:'invite-diya id1','aria-hidden':true },
          h('img',{ src:'assets/cinema/svg/diya.svg', alt:'', draggable:false })
        ),
        h('span',{ className:'invite-diya id2','aria-hidden':true },
          h('img',{ src:'assets/cinema/svg/diya.svg', alt:'', draggable:false })
        ),
        h('span',{ className:'invite-diya id3','aria-hidden':true },
          h('img',{ src:'assets/cinema/svg/diya.svg', alt:'', draggable:false })
        )
      ),
      /* Invitation card — only mounts after the lamp is lit */
      h(AP, null, lit && h(mo.article,{
        key:'inv-card',
        className:'invite-scroll',
        'data-presentation-invitation':true,
        initial:{ opacity:0, y:48, scale:0.92, filter:'blur(10px)' },
        animate:{ opacity:1, y:0, scale:1, filter:'blur(0px)' },
        exit:{ opacity:0, y:24, scale:0.96, filter:'blur(6px)' },
        transition:{ duration:1.1, ease:FILM, delay:0.15 }
      },
        h('svg',{ className:'is-crescent','aria-hidden':true, viewBox:'0 0 100 100' },
          h('defs',null,
            h('radialGradient',{ id:'cresGlow', cx:'50%', cy:'50%', r:'55%' },
              h('stop',{ offset:'0%',  stopColor:'#fde6a8', stopOpacity:'0.6' }),
              h('stop',{ offset:'70%', stopColor:'#edc36e', stopOpacity:'0' })
            ),
            h('linearGradient',{ id:'cresBody', x1:'0%', y1:'0%', x2:'0%', y2:'100%' },
              h('stop',{ offset:'0%',  stopColor:'#8a2640' }),
              h('stop',{ offset:'100%', stopColor:'#5a1729' })
            )
          ),
          /* outer halo */
          h('circle',{ cx:'50', cy:'50', r:'46', fill:'url(#cresGlow)' }),
          /* deep wine crescent */
          h('path',{ fill:'url(#cresBody)',
            d:'M50 14c-19.88 0-36 16.12-36 36s16.12 36 36 36c8.5 0 16.3-2.94 22.46-7.86A30 30 0 0150 22a29.86 29.86 0 0122.46 9.86A35.9 35.9 0 0050 14z' }),
          /* inner gold double line for ornament */
          h('path',{ fill:'none', stroke:'#d4a437', strokeWidth:'0.9', opacity:'0.85',
            d:'M50 19c-17.12 0-31 13.88-31 31s13.88 31 31 31c7.32 0 14.04-2.54 19.34-6.78A25 25 0 0150 27a24.86 24.86 0 0119.34 8.78A30.9 30.9 0 0050 19z' }),
          /* main sparkle star (upper-right of curve) */
          h('path',{ fill:'#d4a437',
            d:'M78 24l2.1 5.7L86 32l-5.9 2.3L78 40l-2.1-5.7L70 32l5.9-2.3z' }),
          /* small sparkle stars */
          h('circle',{ cx:'88', cy:'50', r:'1.6', fill:'#d4a437' }),
          h('circle',{ cx:'82', cy:'66', r:'1.2', fill:'#d4a437' }),
          h('circle',{ cx:'68', cy:'78', r:'1', fill:'#d4a437' }),
          h('path',{ fill:'#d4a437',
            d:'M88 14l0.9 2.4L91 17l-2.1 0.6L88 20l-0.9-2.4L85 17l2.1-0.6z' })
        ),
        h('svg',{ className:'is-arch','aria-hidden':true, viewBox:'0 0 200 120', preserveAspectRatio:'none' },
          h('path',{ fill:'none', stroke:'#6e1a32', strokeWidth:'1.2', d:'M10 118 L10 70 Q10 10 100 10 Q190 10 190 70 L190 118' }),
          h('path',{ fill:'none', stroke:'#d4a437', strokeWidth:'0.8', d:'M18 118 L18 72 Q18 18 100 18 Q182 18 182 72 L182 118' })
        ),
        h('p',{className:'eyebrow eyebrow-ornate'},
          h('span',{className:'eyebrow-flourish left','aria-hidden':true},
            h('svg',{viewBox:'0 0 60 12', preserveAspectRatio:'none'},
              h('path',{ fill:'none', stroke:'#d4a437', strokeWidth:'1', d:'M2 6 L36 6' }),
              h('circle',{ cx:'42', cy:'6', r:'1.6', fill:'#d4a437' }),
              h('path',{ fill:'#d4a437', d:'M52 1 L54 5 L58 6 L54 7 L52 11 L50 7 L46 6 L50 5 Z' })
            )
          ),
          h('span',{className:'eyebrow-text'},'Bismillah · With Blessings'),
          h('span',{className:'eyebrow-flourish right','aria-hidden':true},
            h('svg',{viewBox:'0 0 60 12', preserveAspectRatio:'none'},
              h('path',{ fill:'#d4a437', d:'M8 1 L10 5 L14 6 L10 7 L8 11 L6 7 L2 6 L6 5 Z' }),
              h('circle',{ cx:'18', cy:'6', r:'1.6', fill:'#d4a437' }),
              h('path',{ fill:'none', stroke:'#d4a437', strokeWidth:'1', d:'M24 6 L58 6' })
            )
          )
        ),
        h('h2',null,
          h('span',{'data-presentation-name':'bride'},bride), ' ',
          h('span',{className:'amp'},'&'), ' ',
          h('span',{'data-presentation-name':'groom'},groom)
        ),
        h('p',{className:'is-invite-line'}, 'Together with their families, request the pleasure of your company'),
        h('div',{className:'is-ornament-divider','aria-hidden':true},
          h('span',{className:'odv-line'}),
          h('span',{className:'odv-star'},'✦'),
          h('span',{className:'odv-line'})
        ),
        h('div',{className:'invite-scratch-wrap'},
          !revealed && h('p',{className:'is-hint'}, 'Golden date seal'),
          h('div',{className: cx('invite-scratch-gate', 'is-open') },
            h(ScratchCard, { onReveal: function(){ setRevealed(true); } },
              h('div',{className:'is-revealed-content'},
                h('span',{className:'date-eyebrow'}, 'Save the date'),
                h('strong',null, dp.day),
                h('span',{className:'date-month'}, dp.mon+' '+dp.year),
                h('span',{className:'date-note'}, 'Wedding ceremony')
              )
            )
          )
        ),
        h('p',{className:'is-venue'},
          h('span',{className:'is-venue-kicker'}, 'Venue'),
          h('span',{className:'is-venue-glyph'},'❋'),
          ' '+venue,
          h('span',{className:'is-venue-glyph'},'❋')
        ),
        // Corner arabesque ornaments
        h('span',{className:'is-corner is-tl','aria-hidden':true}),
        h('span',{className:'is-corner is-tr','aria-hidden':true}),
        h('span',{className:'is-corner is-bl','aria-hidden':true}),
        h('span',{className:'is-corner is-br','aria-hidden':true})
      )),
      /* Pre-lit hint shown when card is hidden */
      !lit && h(mo.div,{
        className:'invite-prehint',
        initial:{ opacity:0 },
        animate:{ opacity:1 },
        transition:{ delay:0.4, duration:0.9, ease:FILM }
      },
        h('span',{className:'invite-prehint-eye'},'A sealed invitation'),
        h('p',null,'Tap the lamp to unveil the night')
      ),
      lit && h('div',{className:'invite-blessed','aria-hidden':true},
        h('span',null, 'The night is opened ✦')
      ),
      /* Marigold rain — kicks off once the seal is scratched */
      revealed && h(MarigoldRain, null)
    );
  }

  /* ─── EVENTS ─── */
  function EventsFilm(){
    var [active,setActive] = R.useState(0);
    var ev = events[active] || {};
    var t = useTilt(8);
    var touchX = R.useRef(null);
    function field(key, event, index) {
      return {'data-ea-event-field':key, 'data-ea-event-index':index, 'data-ea-event-key':event.id || undefined};
    }
    var customMap = window.EA_LEGACY?.safeURL(ev.mapsLink);
    var mapHref = (/^https?:\/\//i.test(customMap || '') && customMap) ||
      'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent((ev.venue||'') + ' ' + venue);

    function next(){ setActive(function(v){ return (v+1) % events.length; }); }
    function prev(){ setActive(function(v){ return (v-1+events.length) % events.length; }); }

    function onTS(e){ touchX.current = e.touches[0].clientX; }
    function onTE(e){
      if (touchX.current==null) return;
      var dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 44) { dx<0 ? next() : prev(); }
      touchX.current = null;
    }

    return h('section',{ className:'events-film', id:'events' },
      h('div',{className:'section-intro'},
        h('p',{className:'eyebrow-line'},events.length === 4 ? 'Four wedding nights' : 'Wedding celebrations'),
        h('h2',null,events.length === 4 ? 'Four nights, one wedding' : 'Celebrate with us'),
        h('p',null,events.length === 1 ? 'Join us for a celebration filled with love.' : 'Each night carries its own light, its own music, its own kind of love. Tap a date or swipe through.')
      ),
      h('div',Object.assign({ className:'events-stage', onTouchStart:onTS, onTouchEnd:onTE }, t.handlers),
        h('div',{className:'event-tabs'},
          h(AP,{ initial:true },
            events.map(function(e,i){
              return h(mo.button,{
                key: e.id || (e.name + '-' + i),
                type:'button',
                className: cx('event-pill', i===active && 'is-active'),
                onClick: function(){ setActive(i); },
                layout:true,
                initial:{ opacity:0, y:-8, scale:0.94 },
                animate:{ opacity:1, y:0,  scale:1 },
                exit:   { opacity:0, y:-8, scale:0.94 },
                transition:{ duration:0.45, ease:FILM, delay: Math.min(i, 6) * 0.06 },
                whileHover:{ y:-3, scale:1.03 },
                whileTap:{ scale:0.97 }
              },
                h('span',Object.assign({className:'date'},field('dateTime',e,i)), fmtShort(e.date)),
                h('strong',{className:'nm','data-ea-event-name':i,'data-ea-event-id':e.id || undefined}, e.name)
              );
            })
          )
        ),

        h(mo.div,{
          className:'event-feature-shell',
          style:{ rotateX:t.tilt.rx, rotateY:t.tilt.ry }
        },
          h('div',{className:'event-halo','aria-hidden':true}),
          h(AP,{ mode:'wait', initial:false },
            h(mo.article,{
              key: (ev.id || ev.name || 'ev') + '-' + active,
              className:'event-feature',
              initial:{ opacity:0, rotateY:18, scale:0.95 },
              animate:{ opacity:1, rotateY:0, scale:1 },
              exit:   { opacity:0, rotateY:-18, scale:0.97 },
              transition:{ duration:0.6, ease:FILM }
            },
              h('div',{className:'img-side lit-photo'},
                h(SmartImg,{ src:ev.image, alt:ev.name, loading:'lazy', field:field('photo',ev,active) }),
                h('div',{className:'img-fade','aria-hidden':true}),
                h('div',{className:'img-tag'},
                  h('span',Object.assign({className:'tag-icon'},field('symbol',ev,active)), ev.icon || '\u2726'),
                  h('span',Object.assign({className:'tag-num'},field('eventLabel',ev,active)), 'Event '+String(active+1).padStart(2,'0'))
                ),
                h('div',{className:'event-light-sweep','aria-hidden':true}),
                h('div',{className:'lit-glow','aria-hidden':true})
              ),
              h('div',{className:'copy-side'},
                h('p',Object.assign({className:'when'},field('dateTime',ev,active)), fmtLong(ev.date) + ' · ' + (ev.time||'')),
                h('h3',{'data-ea-event-name':active,'data-ea-event-id':ev.id || undefined}, ev.name),
                h('p',Object.assign({className:'desc'},field('description',ev,active)), ev.desc),
                h('p',{className:'where'},
                  h('span',field('venue',ev,active), ev.venue),
                  h('a',{
                    className:'where-map',
                    href:mapHref,
                    target:'_blank',
                    rel:'noopener noreferrer',
                    'aria-label':'Open ' + (ev.venue||'venue') + ' in Google Maps'
                  },
                    h('svg',{viewBox:'0 0 16 16', width:14, height:14, 'aria-hidden':true},
                      h('path',{ fill:'currentColor', d:'M8 1.5a4.5 4.5 0 0 0-4.5 4.5c0 3.4 4.1 8 4.5 8.4.4-.4 4.5-5 4.5-8.4A4.5 4.5 0 0 0 8 1.5zm0 6.3A1.8 1.8 0 1 1 8 4.2a1.8 1.8 0 0 1 0 3.6z' })
                    ),
                    h('span',field('mapLabel',ev,active),'View on map')
                  )
                )
              )
            )
          )
        ),

        h('div',{className:'event-counter'},
          h('span',null, String(active+1).padStart(2,'0') + ' / ' + String(events.length).padStart(2,'0')),
          h('div',{className:'arrows'},
            h('button',{ type:'button', onClick:prev, 'aria-label':'Previous event' }, '<'),
            h('button',{ type:'button', onClick:next, 'aria-label':'Next event' }, '>')
          )
        )
      )
    );
  }

  /* ─── COUPLE — cinematic horizontal pin-scroll journey ─── */
  function CoupleFilm(){
    var ref = R.useRef(null);
    // Pin scroll: section is tall; track translates as user scrolls 0→1
    var sp = M.useScroll({ target:ref, offset:['start start','end end'] }).scrollYProgress;
    var [reduced, setReduced] = R.useState(false);
    var [isMobile, setIsMobile] = R.useState(false);

    R.useEffect(function(){
      try {
        var mqMot = window.matchMedia('(prefers-reduced-motion: reduce)');
        var mqMob = window.matchMedia('(max-width: 800px)');
        setReduced(mqMot.matches);
        setIsMobile(mqMob.matches);
        var onM = function(e){ setReduced(e.matches); };
        var onB = function(e){ setIsMobile(e.matches); };
        mqMot.addEventListener('change', onM);
        mqMob.addEventListener('change', onB);
        return function(){
          mqMot.removeEventListener('change', onM);
          mqMob.removeEventListener('change', onB);
        };
      } catch(_){}
    },[]);

    // Header — visible from the start, stays through scroll, gently fades at very end
    var headerOp = M.useTransform(sp, [0, 0.92, 1], [1, 1, 0.6]);
    var headerY  = M.useTransform(sp, [0, 1], ['0px', '0px']);

    // ── Dynamic moment count: 1-8 supported.  ────────────────────────────
    // Pre-compute frameStops for all 8 slots so the useTransform hooks below
    // are always called in the same order regardless of how many moments are
    // actually rendered (React rules of hooks).
    var cs = cfg.coupleSection || {};
    var csMomentsRaw = Array.isArray(cs.moments) ? cs.moments.filter(m=>m.image) : [
      { num:'I',   title:'Mehendi',  when:'Hands sealed in henna',      date:'16 Dec', image:'assets/cinema/noor-mehendi-marigold.jpg' },
      { num:'II',  title:'Sangeet',  when:'Music, marigolds, midnight', date:'17 Dec', image:'assets/cinema/noor-floral-stage.jpg' },
      { num:'III', title:'Nikah',    when:'Vows by candlelight',        date:'18 Dec', image:'assets/cinema/noor-white-aisle.jpg' },
      { num:'IV',  title:'Together', when:'A night you will remember',  date:'18 Dec', image:coupleImg }
    ];
    var MAX_MOMENTS = 20;
    var count = Math.max(1, Math.min(MAX_MOMENTS, csMomentsRaw.length));
    var frameStops = [];
    for (var fi = 0; fi < MAX_MOMENTS; fi++){
      if (count <= 1)        frameStops.push(0.5);
      else if (fi < count)   frameStops.push(0.10 + 0.75 * (fi / (count - 1)));
      else                   frameStops.push(0.99 + fi * 0.001);   // unused slots — far off
    }

    // Build the trackX stops dynamically: hold zone at each frame, transitions between.
    var trackPattern = [0, 0.04];
    var trackVals    = ['0vw', '0vw'];
    for (var ti = 0; ti < count; ti++){
      var center = frameStops[ti];
      trackPattern.push(center - 0.04);
      trackPattern.push(center + 0.04);
      trackVals.push((-ti * 100) + 'vw');
      trackVals.push((-ti * 100) + 'vw');
    }
    trackPattern.push(0.98); trackPattern.push(1);
    trackVals.push((-(count - 1) * 100) + 'vw');
    trackVals.push((-(count - 1) * 100) + 'vw');
    // Ensure monotonic — clamp any duplicates
    for (var ki = 1; ki < trackPattern.length; ki++){
      if (trackPattern[ki] <= trackPattern[ki-1]) trackPattern[ki] = trackPattern[ki-1] + 0.0001;
    }
    var trackX = M.useTransform(sp, trackPattern, trackVals);

    // Progress bar fill
    var progressW = M.useTransform(sp, [0, 1], ['0%', '100%']);

    // Finale overlay — appears just before the last chapter
    var finaleStart = count >= 2 ? frameStops[count - 1] - 0.10 : 0.78;
    var finaleEnd   = count >= 2 ? frameStops[count - 1] + 0.04 : 0.92;
    var finaleOp   = M.useTransform(sp, [finaleStart, finaleEnd], [0, 1]);
    var finaleY    = M.useTransform(sp, [finaleStart, finaleEnd], ['28px', '0px']);
    var quoteOp    = M.useTransform(sp, [finaleStart + 0.04, finaleEnd + 0.04], [0, 1]);
    // Controls fade out as finale fades in — they share the bottom of the stage
    var controlsOp = M.useTransform(sp, [finaleStart - 0.04, finaleEnd - 0.04], [1, 0]);

    // Background mist drift (gives ambient parallax)
    var mistX = M.useTransform(sp, [0, 1], ['-6%', '6%']);

    var venueShort = (venue.split(',')[0]||'').trim();
    var dp = dateParts(dateIso);

    // Per-frame motion (always 8 slots — hook order stays stable across re-renders).
    var f0Op = M.useTransform(sp, [frameStops[0]-0.18, frameStops[0]-0.04, frameStops[0]+0.10, frameStops[0]+0.20], [0.5, 1, 1, 0.5]);
    var f1Op = M.useTransform(sp, [frameStops[1]-0.18, frameStops[1]-0.04, frameStops[1]+0.10, frameStops[1]+0.20], [0.5, 1, 1, 0.5]);
    var f2Op = M.useTransform(sp, [frameStops[2]-0.18, frameStops[2]-0.04, frameStops[2]+0.10, frameStops[2]+0.20], [0.5, 1, 1, 0.5]);
    var f3Op = M.useTransform(sp, [frameStops[3]-0.18, frameStops[3]-0.04, frameStops[3]+0.10, frameStops[3]+0.20], [0.5, 1, 1, 0.5]);
    var f4Op = M.useTransform(sp, [frameStops[4]-0.18, frameStops[4]-0.04, frameStops[4]+0.10, frameStops[4]+0.20], [0.5, 1, 1, 0.5]);
    var f5Op = M.useTransform(sp, [frameStops[5]-0.18, frameStops[5]-0.04, frameStops[5]+0.10, frameStops[5]+0.20], [0.5, 1, 1, 0.5]);
    var f6Op = M.useTransform(sp, [frameStops[6]-0.18, frameStops[6]-0.04, frameStops[6]+0.10, frameStops[6]+0.20], [0.5, 1, 1, 0.5]);
    var f7Op = M.useTransform(sp, [frameStops[7]-0.18, frameStops[7]-0.04, frameStops[7]+0.10, frameStops[7]+0.20], [0.5, 1, 1, 0.5]);
    var f0Sc = M.useTransform(sp, [frameStops[0]-0.18, frameStops[0], frameStops[0]+0.20], [0.94, 1, 0.97]);
    var f1Sc = M.useTransform(sp, [frameStops[1]-0.18, frameStops[1], frameStops[1]+0.20], [0.94, 1, 0.97]);
    var f2Sc = M.useTransform(sp, [frameStops[2]-0.18, frameStops[2], frameStops[2]+0.20], [0.94, 1, 0.97]);
    var f3Sc = M.useTransform(sp, [frameStops[3]-0.18, frameStops[3], frameStops[3]+0.20], [0.94, 1, 0.97]);
    var f4Sc = M.useTransform(sp, [frameStops[4]-0.18, frameStops[4], frameStops[4]+0.20], [0.94, 1, 0.97]);
    var f5Sc = M.useTransform(sp, [frameStops[5]-0.18, frameStops[5], frameStops[5]+0.20], [0.94, 1, 0.97]);
    var f6Sc = M.useTransform(sp, [frameStops[6]-0.18, frameStops[6], frameStops[6]+0.20], [0.94, 1, 0.97]);
    var f7Sc = M.useTransform(sp, [frameStops[7]-0.18, frameStops[7], frameStops[7]+0.20], [0.94, 1, 0.97]);
    var f0Cap= M.useTransform(sp, [frameStops[0]-0.12, frameStops[0]-0.02, frameStops[0]+0.10, frameStops[0]+0.18], [0, 1, 1, 0]);
    var f1Cap= M.useTransform(sp, [frameStops[1]-0.12, frameStops[1]-0.02, frameStops[1]+0.10, frameStops[1]+0.18], [0, 1, 1, 0]);
    var f2Cap= M.useTransform(sp, [frameStops[2]-0.12, frameStops[2]-0.02, frameStops[2]+0.10, frameStops[2]+0.18], [0, 1, 1, 0]);
    var f3Cap= M.useTransform(sp, [frameStops[3]-0.12, frameStops[3]-0.02, frameStops[3]+0.10, frameStops[3]+0.18], [0, 1, 1, 0]);
    var f4Cap= M.useTransform(sp, [frameStops[4]-0.12, frameStops[4]-0.02, frameStops[4]+0.10, frameStops[4]+0.18], [0, 1, 1, 0]);
    var f5Cap= M.useTransform(sp, [frameStops[5]-0.12, frameStops[5]-0.02, frameStops[5]+0.10, frameStops[5]+0.18], [0, 1, 1, 0]);
    var f6Cap= M.useTransform(sp, [frameStops[6]-0.12, frameStops[6]-0.02, frameStops[6]+0.10, frameStops[6]+0.18], [0, 1, 1, 0]);
    var f7Cap= M.useTransform(sp, [frameStops[7]-0.12, frameStops[7]-0.02, frameStops[7]+0.10, frameStops[7]+0.18], [0, 1, 1, 0]);
    var f0Num= M.useTransform(sp, [frameStops[0]-0.18, frameStops[0]-0.04, frameStops[0]+0.10, frameStops[0]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f1Num= M.useTransform(sp, [frameStops[1]-0.18, frameStops[1]-0.04, frameStops[1]+0.10, frameStops[1]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f2Num= M.useTransform(sp, [frameStops[2]-0.18, frameStops[2]-0.04, frameStops[2]+0.10, frameStops[2]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f3Num= M.useTransform(sp, [frameStops[3]-0.18, frameStops[3]-0.04, frameStops[3]+0.10, frameStops[3]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f4Num= M.useTransform(sp, [frameStops[4]-0.18, frameStops[4]-0.04, frameStops[4]+0.10, frameStops[4]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f5Num= M.useTransform(sp, [frameStops[5]-0.18, frameStops[5]-0.04, frameStops[5]+0.10, frameStops[5]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f6Num= M.useTransform(sp, [frameStops[6]-0.18, frameStops[6]-0.04, frameStops[6]+0.10, frameStops[6]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var f7Num= M.useTransform(sp, [frameStops[7]-0.18, frameStops[7]-0.04, frameStops[7]+0.10, frameStops[7]+0.20], [0.06, 0.22, 0.22, 0.06]);
    var d0Sc = M.useTransform(sp, [frameStops[0]-0.10, frameStops[0], frameStops[0]+0.10], [0.7, 1.4, 0.7]);
    var d1Sc = M.useTransform(sp, [frameStops[1]-0.10, frameStops[1], frameStops[1]+0.10], [0.7, 1.4, 0.7]);
    var d2Sc = M.useTransform(sp, [frameStops[2]-0.10, frameStops[2], frameStops[2]+0.10], [0.7, 1.4, 0.7]);
    var d3Sc = M.useTransform(sp, [frameStops[3]-0.10, frameStops[3], frameStops[3]+0.10], [0.7, 1.4, 0.7]);
    var d4Sc = M.useTransform(sp, [frameStops[4]-0.10, frameStops[4], frameStops[4]+0.10], [0.7, 1.4, 0.7]);
    var d5Sc = M.useTransform(sp, [frameStops[5]-0.10, frameStops[5], frameStops[5]+0.10], [0.7, 1.4, 0.7]);
    var d6Sc = M.useTransform(sp, [frameStops[6]-0.10, frameStops[6], frameStops[6]+0.10], [0.7, 1.4, 0.7]);
    var d7Sc = M.useTransform(sp, [frameStops[7]-0.10, frameStops[7], frameStops[7]+0.10], [0.7, 1.4, 0.7]);
    var d0Op = M.useTransform(sp, [frameStops[0]-0.10, frameStops[0], frameStops[0]+0.10], [0.35, 1, 0.35]);
    var d1Op = M.useTransform(sp, [frameStops[1]-0.10, frameStops[1], frameStops[1]+0.10], [0.35, 1, 0.35]);
    var d2Op = M.useTransform(sp, [frameStops[2]-0.10, frameStops[2], frameStops[2]+0.10], [0.35, 1, 0.35]);
    var d3Op = M.useTransform(sp, [frameStops[3]-0.10, frameStops[3], frameStops[3]+0.10], [0.35, 1, 0.35]);
    var d4Op = M.useTransform(sp, [frameStops[4]-0.10, frameStops[4], frameStops[4]+0.10], [0.35, 1, 0.35]);
    var d5Op = M.useTransform(sp, [frameStops[5]-0.10, frameStops[5], frameStops[5]+0.10], [0.35, 1, 0.35]);
    var d6Op = M.useTransform(sp, [frameStops[6]-0.10, frameStops[6], frameStops[6]+0.10], [0.35, 1, 0.35]);
    var d7Op = M.useTransform(sp, [frameStops[7]-0.10, frameStops[7], frameStops[7]+0.10], [0.35, 1, 0.35]);

    var slotMotion = [
      { op:f0Op, sc:f0Sc, capOp:f0Cap, numOp:f0Num, dSc:d0Sc, dOp:d0Op },
      { op:f1Op, sc:f1Sc, capOp:f1Cap, numOp:f1Num, dSc:d1Sc, dOp:d1Op },
      { op:f2Op, sc:f2Sc, capOp:f2Cap, numOp:f2Num, dSc:d2Sc, dOp:d2Op },
      { op:f3Op, sc:f3Sc, capOp:f3Cap, numOp:f3Num, dSc:d3Sc, dOp:d3Op },
      { op:f4Op, sc:f4Sc, capOp:f4Cap, numOp:f4Num, dSc:d4Sc, dOp:d4Op },
      { op:f5Op, sc:f5Sc, capOp:f5Cap, numOp:f5Num, dSc:d5Sc, dOp:d5Op },
      { op:f6Op, sc:f6Sc, capOp:f6Cap, numOp:f6Num, dSc:d6Sc, dOp:d6Op },
      { op:f7Op, sc:f7Sc, capOp:f7Cap, numOp:f7Num, dSc:d7Sc, dOp:d7Op },
    ];
    var defaultRomans = ['I','II','III','IV','V','VI','VII','VIII'];
    var moments = csMomentsRaw.slice(0, count).map(function(m, i){
      var ms = slotMotion[i] || {op:1,sc:1,capOp:1,numOp:.16,dSc:1,dOp:1};
      return {
        src:   m.image || m.src || '',
        num:   m.num   || defaultRomans[i] || '·',
        title: m.title || '',
        when:  m.when  || '',
        date:  m.date  || '',
        op: ms.op, sc: ms.sc, capOp: ms.capOp, numOp: ms.numOp, dSc: ms.dSc, dOp: ms.dOp
      };
    });
    var csLede  = subst(cs.lede  || 'Our love, told in lanterns and small rituals — quiet mehendi mornings, candlelit aisles, and one long moonlit night that ends in vows.');
    var csQuote = subst(cs.quote || 'Of all the eyes that I have known, your eyes are the night I want to keep.');
    var csCite  = subst(cs.cite  || (bride + ', to ' + groom));

    var stacked = isMobile || reduced;
    return h('section',{ className: cx('couple-film cf-v2', stacked && 'is-mobile', reduced && 'is-reduced'), id:'couple', ref:ref,style:stacked?{}:{height:Math.max(200,100+count*90)+'vh'} },
      h('div',{className:'cf-bg','aria-hidden':true}),
      h(mo.div,{className:'cf-mist','aria-hidden':true, style:stacked ? {} : { x:mistX }}),

      // Sticky stage — pins at top while inner track scrolls horizontally
      h('div',{className:'cf-pin'},
        // Header overlay
        h(mo.header,{
          className:'cf-header',
          style: stacked ? {} : { opacity: headerOp, y: headerY }
        },
          h('p',{className:'cf-eyebrow'},
            h('span',null,'Us, Together'), h('i'), h('span',null, bride + ' & ' + groom)
          ),
          h('h2',{className:'cf-names'},
            h('span',{className:'cn-l'}, bride),
            h('span',{className:'cn-amp'}, '&'),
            h('span',{className:'cn-r'}, groom)
          ),
          h('p',{className:'cf-lede'}, csLede)
        ),

        // Horizontal photo track — width is dynamic based on count
        h(mo.div,{ className:'cf-track', style: stacked ? {} : { x: trackX, width: (count * 100) + 'vw' } },
          moments.map(function(m, i){
            return h('div',{ key:'cf'+i, className:'cf-slide' },
              h(mo.span,{ className:'cf-bignum','aria-hidden':true, style: stacked ? { opacity:0.16 } : { opacity:m.numOp } }, m.num),
              h(mo.figure,{
                className:'cf-photo',
                style: stacked ? { opacity:1, scale:1 } : { opacity:m.op, scale:m.sc }
              },
                h(SmartImg,{ src:m.src, alt:m.title, loading: i<2 ? 'eager' : 'lazy' }),
                h('div',{className:'cf-photo-vignette','aria-hidden':true}),
                h('span',{className:'cf-photo-corner cf-tl','aria-hidden':true}),
                h('span',{className:'cf-photo-corner cf-tr','aria-hidden':true}),
                h('span',{className:'cf-photo-corner cf-bl','aria-hidden':true}),
                h('span',{className:'cf-photo-corner cf-br','aria-hidden':true})
              ),
              h(mo.figcaption,{
                className:'cf-cap',
                style: stacked ? { opacity:1 } : { opacity:m.capOp }
              },
                h('span',{className:'cf-cap-eye'}, m.num + ' · ' + m.title),
                h('span',{className:'cf-cap-line'}, m.when),
                h('span',{className:'cf-cap-date'}, m.date)
              )
            );
          })
        ),

        // Controls
        !stacked && h(mo.div,{ className:'cf-controls', style:{ opacity: controlsOp } },
          h('div',{className:'cf-dots'},
            moments.map(function(m, i){
              return h(mo.span,{ key:'cfd'+i, className:'cf-dot', style:{ scale:m.dSc, opacity:m.dOp } });
            })
          ),
          h('div',{className:'cf-progress'},
            h(mo.div,{ className:'cf-progress-fill', style:{ width: progressW } })
          ),
          h('p',{className:'cf-hint'}, 'Scroll to walk through our story')
        ),

        // Finale
        !stacked && h(mo.div,{ className:'cf-finale', style:{ opacity:finaleOp, y:finaleY } },
          h(mo.blockquote,{ className:'cf-quote', style:{ opacity:quoteOp } },
            h('span',{className:'cf-quote-mark','aria-hidden':true}, '“'),
            h('p',null, csQuote),
            h('cite',null, '— ' + csCite)
          ),
          h('div',{className:'cf-meta'},
            h('span',null, dp.day+' '+dp.mon+' '+dp.year),
            h('span',{className:'cf-meta-dot','aria-hidden':true},'·'),
            h('span',null, venueShort),
            h('span',{className:'cf-meta-dot','aria-hidden':true},'·'),
            h('span',null, hashtag)
          )
        )
      ),

      // Mobile footer
      stacked && h('div',{className:'cf-mobile-foot'},
        h('blockquote',{className:'cf-quote'},
          h('span',{className:'cf-quote-mark','aria-hidden':true}, '“'),
          h('p',null, csQuote),
          h('cite',null, '— ' + csCite)
        ),
        h('div',{className:'cf-meta'},
          h('span',null, dp.day+' '+dp.mon+' '+dp.year),
          h('span',{className:'cf-meta-dot','aria-hidden':true},'·'),
          h('span',null, venueShort),
          h('span',{className:'cf-meta-dot','aria-hidden':true},'·'),
          h('span',null, hashtag)
        )
      )
    );
  }

  /* ─── GALLERY — circular 3D filmstrip ─── */
  function GalleryFilm(){
    var photos = galleryPhotos;
    var [active,setActive] = R.useState(0);
    var [paused,setPaused] = R.useState(false);
    var t = useTilt(6);
    var touchX = R.useRef(null);

    function next(){ setActive(function(v){ return (v+1) % photos.length; }); }
    function prev(){ setActive(function(v){ return (v-1+photos.length) % photos.length; }); }

    function onTS(e){ touchX.current = e.touches[0].clientX; }
    function onTE(e){
      if (touchX.current==null) return;
      var dx = e.changedTouches[0].clientX - touchX.current;
      if (Math.abs(dx) > 44) { dx<0 ? next() : prev(); }
      touchX.current = null;
    }

    R.useEffect(function(){
      if (paused) return;
      var id = setInterval(next, 4400);
      return function(){ clearInterval(id); };
    },[paused, photos.length]);

    var radius = 320;

    return h('section',{ className:'gallery-film', id:'gallery' },
      h('div',{className:'section-intro'},
        h('p',{className:'eyebrow-line'},'Our favourite moments'),
        h('h2',null,'Memories that move with you'),
        h('p',null,'Every photo, a small piece of us. Swipe, tap, or use the controls to wander through them.')
      ),
      h('div',{className:'gallery-projector','aria-hidden':true}),
      h('div',Object.assign({
        className:'gallery-stage',
        onTouchStart:onTS, onTouchEnd:onTE,
        onMouseEnter:function(){ setPaused(true); },
        onMouseLeave:function(){ setPaused(false); }
      }, t.handlers),
        h(mo.div,{
          className:'gallery-track',
          style:{ rotateX: t.tilt.rx*0.6, rotateY: t.tilt.ry*0.6 }
        },
          photos.map(function(photo,i){
            var rel = ((i - active) % photos.length + photos.length) % photos.length;
            // bring to front: 0 = active, 1 = right, last = left
            var idx = rel <= photos.length/2 ? rel : rel - photos.length;
            var angle = idx * 26;
            var z     = -Math.abs(idx) * 90;
            var x     = idx * 0.55 * radius;
            var op    = Math.abs(idx) > 3 ? 0 : (1 - Math.abs(idx)*0.18);
            var blur  = Math.abs(idx) * 1.4;
            var sc    = idx===0 ? 1.04 : 1 - Math.abs(idx)*0.06;
            return h(mo.button,{
              key: i, type:'button',
              className:'gallery-card lit-photo',
              'data-ea-gallery-index':photo.sourceIndex,
              onClick: function(){ setActive(i); },
              animate:{
                x: x, z: z,
                rotateY: -angle,
                scale: sc,
                opacity: op,
                filter: 'brightness('+(idx===0?1:0.78)+') blur('+blur+'px)'
              },
              transition:{ duration:0.7, ease:FILM },
              style:{ zIndex: 10 - Math.abs(idx) }
            },
              h(SmartImg,{ src:photo.src, alt:'Wedding moment '+(i+1), loading:i<3?'eager':'lazy' }),
              h('div',{className:'frame-fade','aria-hidden':true}),
              h('div',{className:'frame-num'},
                h('strong',null, String(i+1).padStart(2,'0')),
                h('span',null, 'Frame')
              ),
              h('div',{className:'lit-glow','aria-hidden':true})
            );
          })
        ),
        h('div',{className:'gallery-controls'},
          h('button',{ type:'button', onClick:prev, 'aria-label':'Previous frame' }, '<'),
          h('div',{className:'pos'}, h('b',null,String(active+1).padStart(2,'0')), ' / ', String(photos.length).padStart(2,'0')),
          h('button',{ type:'button', onClick:next, 'aria-label':'Next frame' }, '>')
        )
      )
    );
  }

  /* ─── FINALE ─── */
  function FinaleFilm(){
    var rsvpCfg = cfg.rsvp || {};
    var guideVenue = typeof couple.venue === 'string' ? couple.venue.trim() : '';
    var guideHashtag = rawHashtag && rawHashtag !== '#ZoyaAyaanNoor' ? rawHashtag : autoHashtag(couple.bride, couple.groom);
    var wNumRaw = (rsvpCfg.whatsapp || waRaw || '');
    var wNum = wNumRaw.replace(/\D/g,'');
    var names = bride+' & '+groom;
    var wText = encodeURIComponent("I'd love to attend "+names+"'s wedding.");
    var wUrl = '#rsvp';
    var calUrl= (function(){
      /* Builder bakes ready-made links into the config — prefer those. */
      if (cfg.calendarUrls && cfg.calendarUrls.google) return cfg.calendarUrls.google;
      /* Otherwise derive an all-day range from the configured wedding date. */
      var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateIso || '');
      var dates = '20261218T063000Z/20261218T153000Z';
      var title = names+' Wedding';
      if (m) {
        var next = new Date(Date.UTC(Number(m[1]), Number(m[2])-1, Number(m[3])));
        next.setUTCDate(next.getUTCDate()+1);
        dates = m[1]+m[2]+m[3]+'/'+next.toISOString().slice(0,10).replace(/-/g,'');
        title = bride+' weds '+groom;
      }
      return 'https://calendar.google.com/calendar/render?'+new URLSearchParams({
        action:'TEMPLATE',
        text: title,
        dates: dates,
        details:'Wedding celebration of '+names,
        location: venue
      }).toString();
    })();

    return h('section',{ className:'finale-film', id:'rsvp' },
      h('div',{className:'finale-sparks','aria-hidden':true}),
      h(mo.div,{
        className:'finale-card',
        initial:{ opacity:0, y:56, rotateX:14 },
        whileInView:{ opacity:1, y:0, rotateX:0 },
        transition:{ duration:1.05, ease:FILM },
        viewport:{ once:true, amount:0.38 }
      },
        h('div',{className:'finale-moon','aria-hidden':true}, h(MoonOrb,null)),
        h('p',{className:'eyebrow-line'},'One more thing'),
        h('h2',null, subst(rsvpCfg.heading || 'Will you join the mehfil?')),
        h('p',null, subst(rsvpCfg.subtext || 'We have saved you a place near the lights, beside the music, and right in the middle of our story.')),
        h('span',{className:'finale-date'}, fmtLong(dateIso)),
        (guideVenue || guideHashtag.length > 1) && h('section',{className:'ea-guest-guide moonlit-guest-guide','data-guide-theme':'moonlit-mehfil','aria-labelledby':'moonlit-guest-guide-heading'},
          h('div',{className:'ea-guest-guide-visual','aria-hidden':true},
            h('figure',{className:'ea-guest-guide-scene'},
              h('img',{src:'assets/cinema/noor-palace-lake.jpg',width:2400,height:1800,alt:'',loading:'lazy',decoding:'async'})
            ),
            h('img',{className:'ea-guest-guide-accent',src:'assets/cinema/svg/lantern.svg',width:120,height:200,alt:'',loading:'lazy',decoding:'async'})
          ),
          h('h3',{id:'moonlit-guest-guide-heading'},'Guest guide'),
          h('div',{className:'ea-guest-guide-cards'},
            guideVenue && h('article',{className:'ea-guest-card moonlit-guide-venue'},
              h('h4',null,'Venue'),
              h('p',{className:'finale-venue-line'},h('span',null,guideVenue)),
              h('a',{
                className:'finale-map-link',
                href:'https://www.google.com/maps/search/?api=1&query=' + encodeURIComponent(guideVenue),
                target:'_blank',
                rel:'noopener noreferrer',
                'aria-label':'Open ' + guideVenue + ' in Google Maps'
              }, 'View on map')
            ),
            guideHashtag.length > 1 && h('article',{className:'ea-guest-card moonlit-guide-hashtag'},
              h('h4',null,'Wedding hashtag'),
              h('p',{className:'hashtag-line'},guideHashtag)
            )
          )
        ),
        h('div',{className:'rsvp-actions'},
          h(mo.a,{ className:'rsvp-btn primary', href:wUrl, 'data-ea-rsvp':true, whileHover:{ y:-3, scale:1.03 }, whileTap:{ scale:0.97 } }, rsvpCfg.btnText || 'Send your RSVP'),
          h(mo.a,{ className:'rsvp-btn secondary', href:calUrl, target:'_blank', rel:'noreferrer', whileHover:{ y:-3, scale:1.03 }, whileTap:{ scale:0.97 } }, 'Add to Calendar')
        )
      ),
      h('div',{className:'finale-credits'},
        h('span',null, bride+' & '+groom), ' · ', h('span',{className:'heart'},'☾'), ' · ',
        h('span',null, fmtLong(dateIso))
      )
    );
  }

  /* ─── APP ─── */
  function App(){
    // Mount the same hero component; lower chapters do not allocate media or effects in cards.
    if (cardPreview) return h('main', { className:'film-site' },
      !staticCardPreview && h(StarCanvas),
      h('div', { className:'grain', 'aria-hidden':true }),
      !staticCardPreview && h(FireflyField),
      h('div', { className:'main-content' }, h(HeroSection))
    );
    var skip = (function(){
      try { return !showSection('opening') || new URLSearchParams(window.EA_RENDER_QUERY || location.search).has('skipIntro'); }
      catch(_) { return false; }
    })();
    var [loaded,setLoaded]   = R.useState(skip);
    var [entered,setEntered] = R.useState(skip);
    var [musicOn,setMusicOn] = R.useState(false);
    var audioRef = useAudio(setMusicOn);

    R.useEffect(function(){
      function onMove(e){
        var t = e.target;
        if (!(t instanceof Element)) return;
        var el = t.closest('.lit-photo');
        if (!el) return;
        var r = el.getBoundingClientRect();
        var x = ((e.clientX - r.left) / r.width) * 100;
        var y = ((e.clientY - r.top)  / r.height) * 100;
        el.style.setProperty('--mx', x+'%');
        el.style.setProperty('--my', y+'%');
        el.style.setProperty('--lit', '1');
      }
      function onLeave(e){
        var t = e.target;
        if (!(t instanceof Element)) return;
        var el = t.closest('.lit-photo');
        if (el) el.style.setProperty('--lit', '0');
      }
      document.addEventListener('pointermove', onMove, {passive:true});
      document.addEventListener('pointerout',  onLeave);
      return function(){
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerout',  onLeave);
      };
    },[]);

    R.useEffect(function(){
      var hash = (location.hash||'').slice(1);
      var jump = (new URLSearchParams(window.EA_RENDER_QUERY || location.search).get('jump')) || hash;
      if (!jump) return;
      function go(){
        var el = document.getElementById(jump);
        if (el) {
          document.documentElement.style.scrollBehavior='auto';
          window.scrollTo(0, Math.max(0, el.offsetTop-12));
        }
      }
      [320, 1000, 2000].forEach(function(d){ setTimeout(go,d); });
    },[]);

    function toggleMusic(){
      var a = audioRef.current; if (!a) return;
      a.toggle();
    }
    function ping(){ if (audioRef.current) audioRef.current.ping(); }

    var musicCfg = (cfg.music || {});
    var audioParams = new URLSearchParams(window.EA_RENDER_QUERY || window.location.search);
    var fileTrack = Boolean(window.EAMusic && musicCfg.src && (musicCfg.source === 'upload' || (!musicCfg.source && musicCfg.mode === 'file')));
    var musicShown = (fileTrack || !window.EAMusic?.suppressesNative()) && musicCfg.enabled !== false && !['silentPreview', 'cardPreview', 'staticPreview', 'builder', 'preview'].some(function(key){ return audioParams.has(key); });
    var vis = cfg.visibility || {};
    var showStory = showSection('story') && story.length > 0;
    var showEvents = showSection('events') && events.length > 0;
    var showCouple = showSection('couple');
    var showGallery = showSection('gallery') && galleryPhotos.length > 0;
    var showRsvp = showSection('rsvp');
    return h('main',{ className:'film-site' },
      h(StarCanvas),
      h(CursorLight),
      h('div',{className:'grain','aria-hidden':true}),
      h(FireflyField),
      h(ScrollMeter),
      entered && h(ChapterLabels),
      h(FilmNav,{ entered:entered, musicOn:musicOn, onMusic:toggleMusic, musicShown:musicShown, musicLabel: musicCfg.label, onTrackState:fileTrack ? setMusicOn : null }),

      h(AP,null, !loaded && h(Preloader,{ key:'pl', onDone:function(){ setLoaded(true); } })),

      h(AP,null, loaded && !entered && h(OpeningFilm,{ key:'op', onEnter:function(){ setEntered(true); }, onPing:ping })),

      h(mo.div,{
        className:'main-content',
        initial:{ opacity:0 },
        animate:{ opacity: loaded ? 1 : 0 },
        transition:{ duration:0.6, delay:0.15, ease:SMOOTH }
      },
        showSection('hero') && h(HeroSection),
        showStory && h(ChapterDivider,{ key:'cd-story', num:'',  label:'Our Story' }),
        showStory && h(StoryTunnel,    { key:'sec-story' }),
        showSection('countdown') && h(ChapterDivider,{ key:'cd-cd', num:'', label:'Counting Down' }),
        showSection('countdown') && h(CountdownSection,{ key:'sec-cd' }),
        showSection('invitation') && h(ChapterDivider,{ key:'cd-inv', num:'', label:'The Invitation' }),
        showSection('invitation') && h(InvitationRitual,{ key:'sec-inv' }),
        showEvents && h(ChapterDivider,{ key:'cd-events', num:'', label:'Celebrations' }),
        showEvents && h(EventsFilm,    { key:'sec-events' }),
        showCouple && h(ChapterDivider,{ key:'cd-couple', num:'', label:'Us, Together' }),
        showCouple && (cfg.coupleSection?.moments?.some(m=>m.image) ? h(CoupleFilm,{key:'sec-couple'}) : h('section',{id:'couple',style:{padding:'80px 24px',textAlign:'center'}},h('h2',null,'Us, together'),h('p',null,cfg.coupleSection?.lede||''),(cfg.coupleSection?.moments||[]).map((m,i)=>h('article',{key:i},h('h3',null,m.title||''),h('p',null,m.when||''))),h('blockquote',null,cfg.coupleSection?.quote||''))),
        showGallery && h(ChapterDivider,{ key:'cd-gallery', num:'', label:'Our Favourite Moments' }),
        showGallery && h(GalleryFilm,   { key:'sec-gallery' }),
        showRsvp && h(ChapterDivider,{ key:'cd-rsvp', num:'', label:'Be With Us' }),
        showRsvp && h(FinaleFilm,    { key:'sec-rsvp' }),
        !['hero','story','countdown','invitation','events','couple','gallery','rsvp'].some(showSection) && h('p',{style:{padding:'80px 24px',textAlign:'center'}},'No sections have been included in this invitation.')
      )
    );
  }

  function PublicRender() {
    R.useLayoutEffect(function () { window.EA_PUBLIC_RENDER_READY?.(); }, []);
    return h(App);
  }
  var entry = window.EA_LEGACY?.state?.project && window.EA_PUBLIC_RENDER_READY ? PublicRender : App;
  if (RD.createRoot) { RD.createRoot(rootEl).render(h(entry)); }
  else { RD.render(h(entry), rootEl); }
})();
