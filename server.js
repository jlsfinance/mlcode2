// Static mirror server for everafter wedding invitations site.
const http = require('http');
const fs = require('fs');
const path = require('path');

const ROOT = __dirname;
const PORT = process.env.PORT || 3000;
const TEMPLATE_DIRS = require('./template-dirs.json');
const templateAssetOwner = new Map();

const MIME = {
  '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.jsx': 'text/javascript',
  '.css': 'text/css', '.json': 'application/json', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.gif': 'image/gif',
  '.mp3': 'audio/mpeg', '.m4a': 'audio/mp4', '.mp4': 'video/mp4', '.webm': 'video/webm',
  '.mov': 'video/quicktime', '.woff': 'font/woff', '.woff2': 'font/woff2',
  '.ttf': 'font/ttf', '.otf': 'font/otf', '.ico': 'image/x-icon', '.avif': 'image/avif'
};

const TEXT_EXT = new Set(['.html', '.htm', '.js', '.jsx', '.css', '.json', '.svg', '.txt', '.xml']);
function rebrand(text) {
  const smooth = '<style id="smooth-interactions">html{-webkit-text-size-adjust:100%}@media (prefers-reduced-motion:no-preference){html{scroll-behavior:smooth}}body.locked>main,body:has(#gate:not([hidden])) main{visibility:hidden}a,button,.btn,[role="button"],summary,input,select,textarea{transition:transform .22s cubic-bezier(.22,1,.36,1),box-shadow .22s ease,background-color .25s ease,color .25s ease,border-color .25s ease,opacity .25s ease,filter .25s ease!important;-webkit-tap-highlight-color:transparent}button:active,.btn:active,[role="button"]:active,a.btn:active{transform:scale(.97)}@media (prefers-reduced-motion:reduce){html{scroll-behavior:auto!important}*,*::before,*::after{scroll-behavior:auto!important}button,.btn,[role="button"],a.btn{transition:none!important;transform:none!important}}</style>' +
    '<script id="smooth-scroll">(function(){var mq=window.matchMedia;if(!mq||mq("(prefers-reduced-motion: reduce)").matches||mq("(pointer: coarse)").matches)return;var target=0,current=0,raf=0,active=false;function maxY(){return Math.max(0,document.documentElement.scrollHeight-window.innerHeight)}function setY(y){try{window.scrollTo({top:y,left:window.scrollX,behavior:"instant"})}catch(e){window.scrollTo(window.scrollX,y)}}function locked(){if(!document.body)return true;var b=getComputedStyle(document.body).overflowY,h=getComputedStyle(document.documentElement).overflowY;return b==="hidden"||b==="clip"||h==="hidden"||h==="clip"}function step(){var max=maxY();if(target>max)target=max;if(target<0)target=0;var diff=target-current;if(Math.abs(diff)<0.5){setY(target);current=target;active=false;raf=0;return}current+=diff*0.18;setY(current);raf=window.requestAnimationFrame(step)}window.addEventListener("wheel",function(e){if(e.defaultPrevented||e.ctrlKey||e.metaKey||e.deltaMode===2||locked())return;var dx=e.deltaX,dy=e.deltaY;if(Math.abs(dx)>Math.abs(dy))return;if(e.deltaMode===1)dy*=32;if(!dy)return;var el=e.target;if(el&&el.nodeType===1){while(el&&el!==document.body&&el!==document.documentElement){var cs=getComputedStyle(el);if(/(auto|scroll)/.test(cs.overflowY)&&el.scrollHeight>el.clientHeight+1)return;el=el.parentElement}}e.preventDefault();if(!active){current=window.scrollY;target=current;active=true}else if(Math.abs(window.scrollY-current)>2){current=window.scrollY;target=current}target=Math.min(Math.max(target+dy,0),maxY());if(!raf)raf=requestAnimationFrame(step)},{passive:false});window.addEventListener("scroll",function(){if(active&&Math.abs(window.scrollY-current)>2){current=window.scrollY;target=current;active=false;if(raf){cancelAnimationFrame(raf);raf=0}}},{passive:true});window.addEventListener("keydown",function(e){if(["ArrowDown","ArrowUp","PageDown","PageUp","Home","End"," "].indexOf(e.key)>=0&&raf){cancelAnimationFrame(raf);raf=0;active=false}},{passive:true})})();</script>';
  return text
    .replace(/<\/head>/i, smooth + '</head>')
    .replace(/EverafterBrand/g, 'BrandMark')
    .replace(/\s*<link[^>]+(?:fonts\.googleapis\.com|fonts\.gstatic\.com)[^>]*>\s*/gi, '\n')
    .replace(/<meta[^>]+(?:og:image|twitter:image)[^>]*>\s*/gi, '')
    .replace(/<link[^>]+everafter-mark\.png[^>]*>\s*/gi, '')
    .replace(/<img[^>]+everafter-messenger\.png[^>]*>\s*/gi, '')
    .replace(/\s*<link[^>]+preview-watermark\.css[^>]*>\s*/gi, '\n')
    .replace(/\s*<script[^>]+preview-watermark\.js[^>]*>\s*<\/script>\s*/gi, '\n')
    .replace(/#AanyaWedsRohan/g, '#JennyWedsPriyansh')
    .replace(/Support@makebiodata\.shop/gi, '')
    .replace(/@everafter(?:\.ecards|_eCards)/gi, '')
    .replace(/Made with love\s*(?:&middot;|·)\s*(?:<a[^>]*>\s*)?(?:Everafter by Makebiodata\.shop|Syncora|Everafter)?\s*(?:<\/a>)?/gi, 'Made with love')
    .replace(/Everafter by Makebiodata\.shop|Syncora by Syncora|Everafter by Syncora/gi, '')
    .replace(/MADE WITH LOVE\s*·\s*(?:Syncora|Everafter)/gi, 'MADE WITH LOVE')
    .replace(/\s*·\s*(?:Syncora|Everafter|EverAfter)\b/g, '')
    .replace(/(?:Syncora|Everafter|EverAfter)\s+E logo/gi, '')
    .replace(/(?<![A-Za-z0-9_$.-])(?:Syncora|EverAfter|Everafter)(?![A-Za-z0-9_$])/g, '')
    .replace(/(?<![A-Za-z0-9_$.-])Makebiodata(?:\.shop)?(?![A-Za-z0-9_$-])/g, '')
    .replace(/\bRohan Verma\b/g, 'Priyansh')
    .replace(/\bRohan\b/g, 'Priyansh')
    .replace(/\bAanya\b/g, 'Jenny')
    .replace(/everafter/gi, 'app')
    .replace(/makebiodata/gi, 'app');
}

const TEMPLATE_EXIT = '<button id="app-template-exit" type="button" aria-label="Exit invitation" style="display:none">\u2190 Exit</button>' +
  '<style id="app-template-exit-style">#app-template-exit{position:fixed;top:max(12px,env(safe-area-inset-top));left:max(12px,env(safe-area-inset-left));z-index:2147483647;align-items:center;gap:6px;padding:9px 14px;border:1px solid rgba(255,255,255,.65);border-radius:999px;background:rgba(28,22,34,.92);color:#fff;font:600 13px/1.2 system-ui,-apple-system,"Segoe UI",sans-serif;letter-spacing:.02em;box-shadow:0 4px 14px rgba(0,0,0,.28);backdrop-filter:blur(6px);-webkit-backdrop-filter:blur(6px);cursor:pointer}#app-template-exit:focus-visible{outline:2px solid #fff;outline-offset:2px}</style>' +
  '<script id="app-template-exit-script">(function(){var b=document.getElementById("app-template-exit");if(!b)return;if(window.top!==window.self){b.remove();var s=document.getElementById("app-template-exit-style");if(s)s.remove();return;}b.style.display="inline-flex";b.addEventListener("click",function(){try{var ref=document.referrer?new URL(document.referrer):null;if(history.length>1&&ref&&ref.origin===location.origin){history.back();return;}}catch(e){}location.href="/";});})();</script>';

function templateExit(text) {
  const markup = TEMPLATE_EXIT;
  if (/<\/body>/i.test(text)) return text.replace(/<\/body>(?![\s\S]*<\/body>)/i, markup + '</body>');
  return text + markup;
}

function serve(res, absPath) {
  fs.stat(absPath, (err, st) => {
    if (err || !st.isFile()) {
      res.writeHead(404); return res.end('Not found: ' + absPath);
    }
    const ext = path.extname(absPath).toLowerCase();
    const contentType = MIME[ext] || 'application/octet-stream';
    if (TEXT_EXT.has(ext)) {
      let rendered = rebrand(fs.readFileSync(absPath, 'utf8'));
      if ((ext === '.html' || ext === '.htm') && absPath.startsWith(path.join(ROOT, 'templates') + path.sep)) rendered = templateExit(rendered);
      const body = Buffer.from(rendered, 'utf8');
      res.writeHead(200, { 'Content-Type': contentType, 'Content-Length': body.length, 'Cache-Control': 'public, max-age=3600' });
      return res.end(body);
    }
    res.writeHead(200, {
      'Content-Type': contentType,
      'Content-Length': st.size, 'Cache-Control': 'public, max-age=3600'
    });
    fs.createReadStream(absPath).pipe(res);
  });
}

const SNAPSHOT_DIR = path.join(ROOT, 'api-snapshot');
const API_ROUTES = {
  '/wedding-invitations/api/health': () => ({ ok: true }),
  '/wedding-invitations/api/templates/availability': () => JSON.parse(fs.readFileSync(path.join(SNAPSHOT_DIR, 'templates_availability.json'), 'utf8')),
  '/wedding-invitations/api/video-samples': () => JSON.parse(fs.readFileSync(path.join(SNAPSHOT_DIR, 'video-samples.json'), 'utf8')),
  '/wedding-invitations/api/reviews': query => {
    const data = JSON.parse(fs.readFileSync(path.join(SNAPSHOT_DIR, 'reviews_limit_12_offset_0.json'), 'utf8'));
    const limit = Number(query.get('limit')) || 12;
    const offset = Number(query.get('offset')) || 0;
    return { ...data, reviews: (data.reviews || []).slice(offset, offset + limit) };
  }
};

http.createServer((req, res) => {
  const [rawPath, rawQuery = ''] = req.url.split('?');
  let urlPath = decodeURIComponent(rawPath);
  if (urlPath === '/') urlPath = '/index.html';

  if (urlPath.startsWith('/wedding-invitations/api/')) {
    const movieMatch = urlPath.match(/^\/wedding-invitations\/api\/video-samples\/([^/]+)\/movie$/);
    if (movieMatch && (req.method === 'GET' || req.method === 'HEAD')) {
      let sampleIds = [];
      try {
        sampleIds = JSON.parse(fs.readFileSync(path.join(SNAPSHOT_DIR, 'video-samples.json'), 'utf8')).samples.map(s => s.id);
      } catch (e) {}
      const id = movieMatch[1];
      if (!sampleIds.includes(decodeURIComponent(id))) {
        const body = JSON.stringify({ error: 'Video not found' });
        res.writeHead(404, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body) });
        return res.end(body);
      }
      const controller = new AbortController();
      req.on('close', () => controller.abort());
      const headers = { 'X-Everafter-Request': '1' };
      if (req.headers.range) headers.Range = req.headers.range;
      fetch('https://everafter.makebiodata.shop' + req.url, { method: req.method, headers, signal: controller.signal })
        .then(async up => {
          const out = {
            'Content-Type': up.headers.get('content-type') || 'video/mp4',
            'Accept-Ranges': 'bytes',
            'Cache-Control': 'no-store'
          };
          const contentRange = up.headers.get('content-range');
          const contentLength = up.headers.get('content-length');
          if (contentRange) out['Content-Range'] = contentRange;
          if (contentLength) out['Content-Length'] = contentLength;
          res.writeHead(up.status, out);
          if (req.method === 'HEAD' || !up.body) return res.end();
          const { Readable } = require('stream');
          Readable.fromWeb(up.body).on('error', () => res.destroy()).pipe(res);
        })
        .catch(() => { if (!res.headersSent) res.writeHead(502); res.end(); });
      return;
    }
    const sendJson = (status, data) => {
      const body = rebrand(JSON.stringify(data));
      res.writeHead(status, { 'Content-Type': 'application/json; charset=utf-8', 'Content-Length': Buffer.byteLength(body), 'Cache-Control': 'no-store' });
      res.end(body);
    };
    if (urlPath === '/wedding-invitations/api/auth/me') {
      if (req.method === 'GET') return sendJson(200, { user: null });
      return sendJson(401, { error: 'Not signed in', user: null });
    }
    if (API_ROUTES[urlPath] && req.method === 'GET') {
      return sendJson(200, API_ROUTES[urlPath](new URLSearchParams(rawQuery)));
    }
    return sendJson(401, { error: 'Please sign in to continue.', code: 'AUTH_REQUIRED' });
  }

  // SPA deep links such as /wedding-invitations/builder/sargam load the app shell.
  if (req.method === 'GET' && urlPath.startsWith('/wedding-invitations/') && !urlPath.startsWith('/wedding-invitations/uploads/') && !path.extname(urlPath)) {
    return serve(res, path.join(ROOT, 'index.html'));
  }

  // /wedding-invitations/... maps to wedding-invitations/..., except
  // uploads/builder-templates which lives under templates/uploads/
  let rel;
  if (urlPath.startsWith('/wedding-invitations/uploads/builder-templates/')) {
    rel = urlPath.replace('/wedding-invitations/uploads/', '/templates/uploads/');
  } else if (urlPath.startsWith('/wedding-invitations/uploads/demo-templates/')) {
    const [demoRel, builderRel] = fs.existsSync(path.join(ROOT, urlPath.slice(1)))
      ? [urlPath.replace('/wedding-invitations/uploads/', '/templates/uploads/'), null]
      : [null, urlPath.replace('/wedding-invitations/uploads/demo-templates/', '/templates/uploads/builder-templates/')];
    rel = demoRel || builderRel;
  } else if (urlPath.startsWith('/Sargam/')) {
    rel = '/templates' + urlPath;
  } else if (urlPath.startsWith('/shared/')) {
    rel = '/templates/uploads/builder-templates' + urlPath;
  } else if (urlPath.startsWith('/lib/') || urlPath.startsWith('/config/')) {
    rel = '/wedding-invitations' + urlPath;
  } else if (urlPath.startsWith('/templates/')) {
    // root-level template copies: /templates/<id>.<ext> and /templates/assets|editor/...
    const rest = urlPath.slice('/templates/'.length);
    const m = rest.match(/^([a-z0-9-]+)\.(html|css|js)$/i);
    if (m && TEMPLATE_DIRS[m[1].toLowerCase()]) {
      const alias = m[1].toLowerCase();
      const dir = TEMPLATE_DIRS[alias];
      const fname = m[2].toLowerCase() === 'html' ? 'index.html' : m[1] + '.' + m[2].toLowerCase();
      rel = '/' + dir + '/' + fname;
      templateAssetOwner.set(urlPath, alias);
    } else {
      // /templates/assets/* or /templates/editor/*: resolve from the owning template
      const refPath = (req.headers.referer || '').replace(/^https?:\/\/[^/]+/i, '').split('?')[0].split('#')[0];
      const ref = refPath.match(/^\/templates\/([a-z0-9-]+)\.html$/i);
      let owner = ref && TEMPLATE_DIRS[ref[1].toLowerCase()] ? ref[1].toLowerCase() : templateAssetOwner.get(refPath) || null;
      if (!owner) {
        for (const [id, dir] of Object.entries(TEMPLATE_DIRS)) {
          const cand = path.join(ROOT, dir, rest);
          if (fs.existsSync(cand) && cand.startsWith(ROOT + path.sep)) { owner = id; break; }
        }
      }
      if (owner && TEMPLATE_DIRS[owner]) {
        rel = '/' + TEMPLATE_DIRS[owner] + '/' + rest;
        templateAssetOwner.set(urlPath, owner);
      } else {
        rel = '/templates/' + rest;
      }
    }
  } else {
    rel = urlPath;
    const seg = urlPath.split('/')[1];
    if (seg) {
      const tail = urlPath.slice(seg.length + 2);
      let decodedSeg = seg, decodedTail = tail;
      try { decodedSeg = decodeURIComponent(seg); decodedTail = decodeURIComponent(tail); } catch (e) {}
      for (const cand of [
        path.join(ROOT, 'templates/uploads/builder-templates', decodedSeg, decodedTail),
        path.join(ROOT, 'templates/uploads/builder-templates', seg, tail),
      ]) {
        if (fs.existsSync(cand) && cand.startsWith(ROOT + path.sep)) { rel = '/' + path.relative(ROOT, cand); break; }
      }
    }
  }
  let abs = path.normalize(path.join(ROOT, rel));
  if (rel.startsWith('/templates/') && !fs.existsSync(abs)) {
    const fallback = path.join(ROOT, 'templates', rel.slice('/templates/'.length));
    if (fs.existsSync(fallback) && fallback.startsWith(ROOT)) abs = fallback;
  }
  if (!fs.existsSync(abs)) {
    const mapped = rel.replace(/app-wordmark/g, 'everafter-wordmark').replace(/app-messenger/g, 'everafter-messenger').replace(/app-mark/g, 'everafter-mark').replace(/share-app\.jpg/g, 'share-everafter.jpg');
    const fallback = path.normalize(path.join(ROOT, mapped));
    if (mapped !== rel && fs.existsSync(fallback) && fallback.startsWith(ROOT)) abs = fallback;
  }
  if (!abs.startsWith(ROOT)) { res.writeHead(403); return res.end('Forbidden'); }
  serve(res, abs);
}).listen(PORT, () => console.log('everafter mirror on http://localhost:' + PORT));
