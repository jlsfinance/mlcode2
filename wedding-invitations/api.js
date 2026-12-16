(function () {
  'use strict';
  const BASE = () => window.EA_APP?.apiBase || window.API_BASE || '/wedding-invitations';
  let sessionUser = null, refreshPromise = null, sessionRevision = 0, accountRevision = 0;
  const saves = new Map();
  let audioUploaderPromise;
  let pendingRequests = 0, waiting = false;
  function trackSlowRequest() {
    pendingRequests++;
    const timer = setTimeout(() => {
      if (waiting) return;
      waiting = true;
      window.dispatchEvent(new CustomEvent('everafter:network'));
    }, 1200);
    return () => {
      clearTimeout(timer);
      // Keep the small network indicator steady across overlapping requests.
      if (--pendingRequests === 0 && waiting) {
        waiting = false;
        window.dispatchEvent(new CustomEvent('everafter:network'));
      }
    };
  }
  function audioUploader() {
    if (window.EverafterAudioUpload?.put) return Promise.resolve(window.EverafterAudioUpload);
    if (!audioUploaderPromise) audioUploaderPromise = new Promise((resolve, reject) => {
      const script = document.createElement('script');
      const timeout = setTimeout(() => { script.remove(); reject(new Error('Music upload could not load. Check your connection and try again.')); },15000);
      script.src = [window.EA_APP?.basePath || '/wedding-invitations','lib/audio-uploader.js'].join('/');
      script.async = true;
      script.onload = () => { clearTimeout(timeout); window.EverafterAudioUpload?.put ? resolve(window.EverafterAudioUpload) : reject(new Error('Music upload could not load. Refresh and try again.')); };
      script.onerror = () => { clearTimeout(timeout); script.remove(); reject(new Error('Music upload could not load. Check your connection and try again.')); };
      document.head.appendChild(script);
    }).catch(error => { audioUploaderPromise = null; throw error; });
    return audioUploaderPromise;
  }
  function setSession(data) {
    if ((sessionUser?.id || null) !== (data?.user?.id || null)) accountRevision++;
    sessionRevision++;
    sessionUser = data?.user || null;
    try { localStorage.removeItem('ea-session-token'); localStorage.removeItem('everafter-user'); } catch (_) {}
    window.dispatchEvent(new CustomEvent('everafter:session', {detail:{user:sessionUser}}));
    return data;
  }
  const sessionChanged = () => Object.assign(new Error('Your account changed. Open this invitation again before saving.'), {code:'SESSION_CHANGED'});
  async function request(method, path, body, {publicRequest = false, expireSession = true, signal, timeoutMs = 30000} = {}) {
    const startedSession = sessionRevision, startedAccount = accountRevision;
    const controller = new AbortController();
    const abort = () => controller.abort();
    if (signal?.aborted) abort();
    else signal?.addEventListener('abort', abort, {once:true});
    const timeout = setTimeout(abort, timeoutMs);
    const finish = trackSlowRequest();
    try {
      const response = await fetch(BASE() + path, {
        method, credentials:'same-origin', signal:controller.signal,
        headers:{'Content-Type':'application/json', 'X-Everafter-Request':'1'},
        ...(body === undefined ? {} : {body:JSON.stringify(body)})
      });
      const data = await response.json().catch(() => ({}));
      if (!publicRequest && startedAccount !== accountRevision) throw sessionChanged();
      if (!response.ok) {
        // An old request must never sign out an account verified after it began.
        if (response.status === 401 && expireSession && startedSession === sessionRevision) setSession(null);
        throw Object.assign(new Error(data.error || 'The request could not be completed. Please try again.'), {status:response.status,data,...(typeof data.code === 'string' ? {code:data.code} : {}),retryAfter:Number(response.headers?.get?.('Retry-After')) || 0});
      }
      return data;
    } catch (error) {
      if (error.name === 'AbortError') throw new Error('The request took too long. Please try again.');
      if (error instanceof TypeError) throw Object.assign(new Error(method === 'GET' ? 'Check your connection and try loading again.' : 'Connection interrupted. Check your account before retrying your changes.'), {offline:true});
      throw error;
    } finally { clearTimeout(timeout); signal?.removeEventListener('abort', abort); finish(); }
  }
  async function sessionRequest(method, path, body, intent = false) {
    // Sign-in, profile changes and logout take precedence over older /me reads.
    const revision = intent ? ++sessionRevision : sessionRevision;
    const data = await request(method,path,body,{publicRequest:true,expireSession:path === '/api/auth/me'});
    if (revision !== sessionRevision) return {user:sessionUser};
    if (!data?.user?.id) {
      if (method === 'GET' && path === '/api/auth/me') return {user:null};
      throw new Error('Your account could not be confirmed. Please try again.');
    }
    return setSession(data);
  }
  function signalProjectChange(result) {
    // Other tabs re-read their own session. Never store invitation or guest content here.
    try { localStorage.setItem('everafter-project-change', JSON.stringify({owner:sessionUser?.id, at:Date.now(),nonce:Math.random()})); } catch (_) {}
    return result;
  }
  function queueSave(id, work) {
    const ownerRevision = accountRevision;
    const next = (saves.get(id) || Promise.resolve()).catch(() => {}).then(() => {
      if (ownerRevision !== accountRevision) throw sessionChanged();
      return work().then(signalProjectChange);
    });
    saves.set(id,next);
    next.finally(() => { if (saves.get(id) === next) saves.delete(id); }).catch(() => {});
    return next;
  }
  // The dashboard saves guest records with their own revision. A builder tab
  // can have an older copy of that list while editing the invitation design.
  function designConfig(config) {
    if (!config || !Object.hasOwn(config,'guests')) return config;
    const {guests, ...design} = config;
    return design;
  }
  async function imageData(file, { preserveTransparency = false } = {}) {
    if (!file || !/^image\/(jpeg|png|webp)$/.test(file.type)) throw new Error('Choose a JPG, PNG or WebP photograph.');
    if (file.size > 20000000) throw new Error('Choose a photograph smaller than 20 MB.');
    const source = URL.createObjectURL(file);
    try {
      const image = await new Promise((resolve,reject) => { const img = new Image(); img.onload = () => resolve(img); img.onerror = () => reject(new Error('This image could not be read.')); img.src = source; });
      const canvas = document.createElement('canvas');
      const type = preserveTransparency ? 'image/webp' : 'image/jpeg';
      // Some browsers fall back to PNG for WebP encoding. Keep that output transparent and within the upload limit.
      for (let scale = Math.min(1, 1600 / Math.max(image.naturalWidth, image.naturalHeight)); ; scale *= .75) {
        canvas.width = Math.max(1, Math.round(image.naturalWidth * scale));
        canvas.height = Math.max(1, Math.round(image.naturalHeight * scale));
        const context = canvas.getContext('2d');
        if (!preserveTransparency) {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.drawImage(image, 0, 0, canvas.width, canvas.height);
        const data = canvas.toDataURL(type, .86);
        if (data.length <= 3400000) return data;
        if (!preserveTransparency || Math.max(canvas.width, canvas.height) <= 400) {
          throw new Error('This photo is too large. Please choose a smaller image.');
        }
      }
    } finally { URL.revokeObjectURL(source); }
  }
  async function uploadAudioInternal(file,{projectId,onProgress,signal} = {}, transport = null) {
      if (!sessionUser) throw new Error('Sign in to upload your music.');
      if (!file || !/\.(mp3|m4a|ogg|wav)$/i.test(file.name || '')) throw new Error('Choose an MP3, M4A, OGG or WAV audio file.');
      if (!Number.isSafeInteger(file.size) || file.size <= 0 || file.size > 10 * 1024 * 1024) throw new Error('Choose an audio file up to 10 MB.');
      const ownerRevision = accountRevision;
      const controller = new AbortController();
      const assertCurrent = () => { transport?.assertCurrent?.(); if (ownerRevision !== accountRevision) throw sessionChanged(); if (controller.signal.aborted) throw new Error('Music upload was cancelled. Please try again.'); };
      const accountChanged = () => { if (ownerRevision !== accountRevision) controller.abort(); };
      const cancel = () => controller.abort();
      window.addEventListener?.('everafter:session',accountChanged);
      signal?.addEventListener('abort',cancel,{once:true});
      if (signal?.aborted) controller.abort();
      try {
        assertCurrent();
        const uploader = await audioUploader();
        assertCurrent();
        const reservation = await (transport ? transport.init({filename:file.name,size:file.size}) : request('POST','/api/uploads/audio/init',{filename:file.name,size:file.size,...(projectId ? {projectId} : {})}));
        assertCurrent();
        if (!reservation.uploadId || !reservation.pathname || !reservation.clientToken || !reservation.contentType) throw new Error('Music upload could not start. Please try again.');
        await uploader.put(reservation.pathname,file,{access:'public',token:reservation.clientToken,contentType:reservation.contentType,abortSignal:controller.signal,onUploadProgress:event => {
          accountChanged();
          if (!controller.signal.aborted) onProgress?.(Math.max(0,Math.min(99,Number(event.percentage) || 0)));
        }});
        assertCurrent();
        const result = await (transport ? transport.complete(reservation.uploadId) : request('POST','/api/uploads/audio/'+encodeURIComponent(reservation.uploadId)+'/complete',{}));
        assertCurrent();
        if (!result.upload?.id || !/^https:\/\//.test(result.upload.url || '') || result.upload.id !== reservation.uploadId) throw new Error('The music could not be verified. Please try again.');
        onProgress?.(100);
        return {...result,url:result.upload.url};
      } catch (error) {
        if (ownerRevision !== accountRevision) throw sessionChanged();
        if (controller.signal.aborted) throw new Error('Music upload was cancelled. Please try again.');
        throw error;
      } finally {
        window.removeEventListener?.('everafter:session',accountChanged);
        signal?.removeEventListener('abort',cancel);
      }
  }
  const EA = {
    hasSlowRequests:() => waiting,
    health:() => request('GET','/api/health',undefined,{publicRequest:true}),
    reviews:(limit,offset=0) => request('GET','/api/reviews?limit='+limit+'&offset='+offset,undefined,{publicRequest:true}),
    myReview:() => request('GET','/api/reviews/mine'),
    saveReview:payload => request('PUT','/api/reviews/mine',payload),
    templateAvailability:() => request('GET','/api/templates/availability',undefined,{publicRequest:true}),
    videoSamples:signal => request('GET','/api/video-samples',undefined,{publicRequest:true,signal,timeoutMs:12000}),
    videoSampleUrl:id => BASE() + '/api/video-samples/' + encodeURIComponent(id) + '/movie',
    sendOTP:payload => request('POST','/api/auth/send-otp',typeof payload === 'string' ? {email:payload} : payload,{publicRequest:true,expireSession:false}),
    verifyOTP:(email,otp) => sessionRequest('POST','/api/auth/verify-otp',{email,otp},true),
    signIn:(email,password) => sessionRequest('POST','/api/auth/signin',{email,password},true),
    signUp:payload => request('POST','/api/auth/signup',payload,{publicRequest:true,expireSession:false}),
    me:() => sessionRequest('GET','/api/auth/me'),
    refreshSession:() => refreshPromise || (refreshPromise = sessionRequest('GET','/api/auth/me').catch(error => { if (error.status === 401) return {user:sessionUser}; throw error; }).finally(() => { refreshPromise = null; })),
    updateProfile:patch => sessionRequest('PATCH','/api/auth/me',patch,true),
    logout:async () => {
      const revision = ++sessionRevision;
      try { await request('POST','/api/auth/logout',undefined,{publicRequest:true,expireSession:false}); }
      catch (error) { if (error.status !== 401) throw error; }
      if (revision === sessionRevision) setSession(null);
    },
    isLoggedIn:() => Boolean(sessionUser),
    currentUser:() => sessionUser,
    listProjects:({limit,offset=0}={}) => request('GET','/api/projects'+(limit ? '?limit='+encodeURIComponent(limit)+'&offset='+encodeURIComponent(offset) : '')),
    createProject:(templateId,name,config) => request('POST','/api/projects',{template_id:templateId,name,config}).then(signalProjectChange),
    getProject:id => request('GET','/api/projects/'+encodeURIComponent(id)),
    saveGuests:(id,guests,revision) => queueSave(id,() => request('PATCH','/api/projects/'+encodeURIComponent(id)+'/guests',{guests,expected_revision:revision})),
    saveProject:(id,config,name,status,slug) => queueSave(id,() => request('PUT','/api/projects/'+encodeURIComponent(id),Object.fromEntries(Object.entries({config:designConfig(config),name,status,slug}).filter(([,value]) => value !== undefined && value !== null)))),
    publishProject:(id,{slug,expected_draft_revision}={}) => queueSave(id,() => request('POST','/api/projects/'+encodeURIComponent(id)+'/publish',{slug,expected_draft_revision})),
    deleteProject:id => queueSave(id,() => request('DELETE','/api/projects/'+encodeURIComponent(id))),
    getPublicProject:slug => request('GET','/api/p/'+encodeURIComponent(slug),undefined,{publicRequest:true}),
    getStudioInvitation:name => request('GET','/api/studio-invite'+(name ? '/'+encodeURIComponent(name) : ''),undefined,{publicRequest:true}),
    submitRSVP:(id,payload) => request('POST','/api/rsvp/'+encodeURIComponent(id),payload,{publicRequest:true}),
    listRSVPs:(id,offset) => request('GET','/api/rsvp/'+encodeURIComponent(id)+(offset === undefined ? '' : '?limit=100&offset='+encodeURIComponent(offset))),
    quoteOrder:(projectId,promoCode) => request('POST','/api/orders/quote',{project_id:projectId,...(promoCode ? {promo_code:promoCode} : {})}),
    createOrder:(templateOrProjectId,projectId,options={}) => request('POST','/api/orders',{projectId:projectId || templateOrProjectId,...(options.promo_code ? {promo_code:options.promo_code} : {}),...(options.expected_amount_paise !== undefined ? {expected_amount_paise:options.expected_amount_paise} : {})}),
    verifyOrder:(id,payload) => request('POST','/api/orders/'+encodeURIComponent(id)+'/verify',payload),
    listOrders:({limit,offset=0}={}) => request('GET','/api/orders'+(limit ? '?limit='+encodeURIComponent(limit)+'&offset='+encodeURIComponent(offset) : '')),
    uploadImage:async (file,projectId,options) => {
      if (!sessionUser) throw new Error('Sign in to upload your photos.');
      const ownerRevision = accountRevision;
      const dataUrl = await imageData(file, options);
      if (ownerRevision !== accountRevision) throw sessionChanged();
      const result = await request('POST','/api/uploads',{dataUrl,filename:file.name || 'photo.jpg',...(projectId ? {projectId} : {})});
      if (!result.upload?.url) throw new Error('The photo could not be saved. Please try again.');
      return {...result.upload,upload:result.upload};
    },
    uploadAudio:uploadAudioInternal,
    getAnalytics:id => request('GET','/api/analytics/'+encodeURIComponent(id)),
    track:(id,eventType,meta) => request('POST','/api/analytics',{project_id:id,event_type:eventType,meta},{publicRequest:true}).catch(() => {}),
    adminUsers:() => request('GET','/api/admin/users'),
    adminOverview:() => request('GET','/api/admin/overview'),
    adminEmailInbox:() => request('GET','/api/admin/email'),
    adminEmailPreview:payload => request('POST','/api/admin/email/preview',payload),
    adminEmailPart:(id,part) => request('PUT','/api/admin/email/'+encodeURIComponent(id)+'/parts',part),
    adminEmailDiscard:id => request('DELETE','/api/admin/email/'+encodeURIComponent(id)),
    adminEmailSend:(id,payload) => request('POST','/api/admin/email/'+encodeURIComponent(id)+'/send',payload),
    adminEmailStatus:id => request('POST','/api/admin/email/'+encodeURIComponent(id)+'/refresh',{}),
    adminEmailDownload:id => BASE()+'/api/admin/email/'+encodeURIComponent(id)+'/attachment',
    adminDomains:() => request('GET','/api/admin/domains'),
    adminRegisterDomain:(hostname,domain_type) => request('POST','/api/admin/domains',{hostname,domain_type}),
    adminDeleteDomain:hostname => request('DELETE','/api/admin/domains/'+encodeURIComponent(hostname)),
    adminValidateDomain:hostname => request('POST','/api/admin/domains/'+encodeURIComponent(hostname)+'/validate',{}),
    adminConnectSubdomain:(parent,name) => request('POST','/api/admin/domains/'+encodeURIComponent(parent)+'/subdomains',{name}),
    adminLinkAvailability:(parent,format,name,projectId) => request('GET','/api/admin/domains/'+encodeURIComponent(parent)+'/availability?'+new URLSearchParams({format,name,...(projectId ? {project_id:projectId} : {})})),
    adminPublishProject:(id,payload) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/publish',payload),
    adminUpdateProjectAddress:(id,payload) => request('PATCH','/api/admin/projects/'+encodeURIComponent(id)+'/address',payload),
    adminCustomers:({limit=25,offset=0,q='',status='all'}={}) => request('GET','/api/admin/customers?'+new URLSearchParams({limit,offset,q,status})),
    adminGetCustomer:id => request('GET','/api/admin/customers/'+encodeURIComponent(id)),
    adminCreateCustomer:payload => request('POST','/api/admin/customers',payload),
    adminUpdateCustomer:(id,payload) => request('PATCH','/api/admin/customers/'+encodeURIComponent(id),payload),
    adminDeleteCustomer:(id,payload) => request('DELETE','/api/admin/customers/'+encodeURIComponent(id),payload),
    adminDeleteInvitation:(id,payload) => request('DELETE','/api/admin/projects/'+encodeURIComponent(id),payload),
    adminInvitationWatermark:(id,payload) => request('PATCH','/api/admin/projects/'+encodeURIComponent(id)+'/watermark',payload),
    adminAssignInvitation:(id,payload) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/assign',payload),
    adminDeletePayment:(id,payload) => request('DELETE','/api/admin/orders/'+encodeURIComponent(id),payload),
    adminVerifyPayment:id => request('POST','/api/admin/orders/'+encodeURIComponent(id)+'/reconcile',{}),
    adminRetiredOrders:() => request('GET','/api/admin/retired-orders'),
    adminRecordPayment:(id,payload) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/manual-payment',payload),
    adminCleanup:() => request('GET','/api/admin/cleanup'),
    adminRetryCleanup:id => request('POST','/api/admin/cleanup/'+encodeURIComponent(id)+'/retry',{}),
    adminList:(resource,{limit=25,offset=0,q='',status='',user_id='',purpose=''}={}) => {
      if (!['users','projects','orders','templates','promos','audit'].includes(resource)) return Promise.reject(new Error('Unknown admin resource.'));
      const query=Object.entries({limit,offset,q,status,user_id,purpose}).filter(([,v])=>v!==''&&v!=null).map(([k,v])=>encodeURIComponent(k)+'='+encodeURIComponent(v)).join('&');
      return request('GET','/api/admin/'+resource+'?'+query);
    },
    adminGetProject:id => request('GET','/api/admin/projects/'+encodeURIComponent(id)),
    createCustomerEditor,
    createAdminEditor,
    adminGetUser:id => request('GET','/api/admin/users/'+encodeURIComponent(id)),
    adminTemplateAvailability:(id,payload) => request('PATCH','/api/admin/templates/'+encodeURIComponent(id),payload),
    adminTemplatePrice:(id,payload) => request('PATCH','/api/admin/templates/'+encodeURIComponent(id)+'/price',payload),
    adminStorefrontPricing:payload => request('PATCH','/api/admin/storefront-pricing',payload),
    adminBlockUser:(id,payload) => request('POST','/api/admin/users/'+encodeURIComponent(id)+'/block',payload),
    adminCreateProject:payload => request('POST','/api/admin/projects',payload),
    adminRemoveProject:(id,payload) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/removal',payload),
    adminProjectAccess:(id,payload) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/access',payload),
    adminCreatePromo:payload => request('POST','/api/admin/promos',payload),
    adminUpdatePromo:(id,payload) => request('PATCH','/api/admin/promos/'+encodeURIComponent(id),payload),
    adminModerateProject:(id,payload) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/moderation',payload),
    adminProjects:() => request('GET','/api/admin/projects'),
    adminOrders:() => request('GET','/api/admin/orders'),
    moderateProject:(id,published,reason) => request('POST','/api/admin/projects/'+encodeURIComponent(id)+'/moderation',{published,reason})
  };
  // This capability belongs to one verified editor; it never replaces the signed-in user.
  function createCustomerEditor(onConflict) {
    let identity, current, conflict;
    function assertSession(id) {
      if (!sessionUser) throw sessionChanged();
      if (identity === undefined) identity = accountRevision;
      if (identity !== accountRevision) throw sessionChanged();
      if (conflict) throw conflict;
      if (id && current?.id !== id) throw new Error('Reopen this invitation before saving changes.');
    }
    function remember(result, id) {
      assertSession();
      const project = result?.project;
      if (!project?.id || (id && project.id !== id) || !project.draft_revision) {
        throw new Error('The saved draft could not be confirmed. Reopen this invitation.');
      }
      current = {
        id:project.id, revision:project.draft_revision,
        shareDomain:typeof project.share_domain === 'string' ? project.share_domain : null,
        shareFormat:['root','path','subdomain','individual_path','individual_subdomain'].includes(project.share_format) ? project.share_format : null,
        shareName:typeof project.share_name === 'string' ? project.share_name : null,
      };
      return result;
    }
    function write(id, publish, body, reviewedRevision) {
      return queueSave(id, async () => {
        assertSession(id);
        const path = '/api/projects/'+encodeURIComponent(id)+(publish ? '/publish' : '');
        try {
          const result = await request(publish ? 'POST' : 'PUT', path, {...body, expected_draft_revision:reviewedRevision ?? current.revision});
          return remember(result,id);
        } catch (error) {
          if (error.status === 409 && error.code === 'PROJECT_CHANGED') {
            conflict = error;
            onConflict?.(error);
          }
          throw error;
        }
      });
    }
    return {
      ...EA,
      get shareDomain() { return current?.shareDomain || null; },
      get shareFormat() { return current?.shareFormat || null; },
      get shareName() { return current?.shareName || null; },
      getProject:async id => {
        assertSession();
        return remember(await EA.getProject(id),id);
      },
      createProject:async (templateId,name,config) => {
        assertSession();
        return remember(await EA.createProject(templateId,name,designConfig(config)));
      },
      saveProject:(id,config,name) => write(id,false,{config:designConfig(config),name}),
      publishProject:(id,options={}) => write(id,true,{},options.expected_draft_revision),
    };
  }
  function createAdminEditor({project,owner,reason,onConflict,onAccessError,chooseShareDomain} = {}) {
    const actor = sessionUser?.id, identity = accountRevision;
    const projectId = project?.id, ownerId = owner?.id, templateId = project?.template_id;
    const auditReason = String(reason || '').trim();
    if (!actor || sessionUser?.isAdmin !== true || !projectId || !ownerId || project.user_id !== ownerId || !project.authoring_revision || auditReason.length < 4 || auditReason.length > 500) throw new Error('Confirm administrator access, invitation and editing reason before opening the editor.');
    let active = true, conflict = null, current = project, tail = Promise.resolve();
    const uploads = new AbortController();
    const assertCurrent = id => {
      if (!active || identity !== accountRevision || sessionUser?.id !== actor || sessionUser?.isAdmin !== true) throw sessionChanged();
      if (id !== undefined && id !== projectId) throw new Error('This editor can only change the invitation that you opened.');
      if (conflict) throw conflict;
    };
    const accept = result => {
      assertCurrent();
      if (result?.project?.id !== projectId || result.project.user_id !== ownerId || result.project.template_id !== templateId || !result.project.authoring_revision) throw new Error('The invitation update could not be confirmed. Reload the latest invitation before editing again.');
      current = result.project;
      return result;
    };
    const handleError = error => {
      if (error.status === 409 && error.data?.code === 'PROJECT_CHANGED') { conflict = error; onConflict?.(error); }
      if (error.status === 401 || (error.status === 403 && error.data?.code === 'ADMIN_REQUIRED')) { active = false; uploads.abort(); onAccessError?.(error); }
      throw error;
    };
    const mutate = (id, path, payload) => {
      const snapshot = JSON.parse(JSON.stringify(payload));
      const task = tail.catch(() => {}).then(async () => {
        assertCurrent(id);
        try {
          const publishing = path.endsWith('/publish');
          const write = choice => request(publishing ? 'POST' : 'PUT',path,{...snapshot,...choice,expected_revision:current.authoring_revision,reason:auditReason});
          if (!publishing || !chooseShareDomain) return accept(await write({}));
          let choice = {}, feedback = '';
          for (;;) {
            choice = await chooseShareDomain({...current,...choice,slug:snapshot.slug || current.slug},feedback);
            assertCurrent(id);
            try { return accept(await write(choice)); }
            catch (error) {
              if (!['STUDIO_NAME_TAKEN','DOMAIN_NOT_ACTIVE','STUDIO_SUBDOMAIN_NOT_ACTIVE','INVALID_STUDIO_NAME'].includes(error.code)) throw error;
              feedback = error.message;
            }
          }
        }
        catch (error) { return handleError(error); }
      });
      tail = task; return task;
    };
    const base = '/api/admin/projects/'+encodeURIComponent(projectId);
    const mediaPath = `${base}/uploads`;
    const audioPath = `${mediaPath}/audio`;
    const api = {
      isAdminEditor:true, adminAuthoring:true, projectId, owner, templateId,
      get hasSharedLink() { return Boolean(current.slug); },
      get shareDomain() { return current.share_domain || null; },
      get shareFormat() { return current.share_format || null; },
      get shareName() { return current.share_name || null; },
      isLoggedIn:() => active && identity === accountRevision && sessionUser?.id === actor && sessionUser?.isAdmin === true,
      currentUser:() => sessionUser,
      canEditProject:(candidate,user) => api.isLoggedIn() && user?.id === actor && candidate?.id === projectId && candidate?.user_id === ownerId && candidate?.template_id === templateId,
      getProject:async id => { assertCurrent(id); return {project:current,owner}; },
      createProject:async () => { throw new Error('Create the invitation from administration before editing it.'); },
      saveProject:(id,config,name,status,slug) => {
        const payload=Object.fromEntries(Object.entries({config:designConfig(config),name,status,slug}).filter(([,value]) => value !== undefined && value !== null));
        return mutate(id,base+(status === 'published' ? '/publish' : ''),payload);
      },
      publishProject:(id,{slug}={}) => mutate(id,base+'/publish',slug === undefined ? {} : {slug}),
      setWatermark:enabled => {
        if (typeof enabled !== 'boolean') throw new Error('Choose Show or Hide for the website watermark.');
        const task=tail.catch(()=>{}).then(async()=>{
          assertCurrent();
          try { return accept(await request('PATCH',base+'/watermark',{enabled,expected_revision:current.authoring_revision,reason:auditReason})); }
          catch(error) { return handleError(error); }
        });
        tail=task;return task;
      },
      uploadImage:async (file,id,options) => {
        assertCurrent(id);
        const dataUrl = await imageData(file, options); assertCurrent(id);
        try {
          const result = await request('POST',mediaPath,{dataUrl,filename:file.name || 'photo.jpg',reason:auditReason});
          assertCurrent(id);
          if (!result.upload?.url) throw new Error('The photo could not be saved. Please try again.');
          return {...result.upload,upload:result.upload};
        } catch (error) { return handleError(error); }
      },
      uploadAudio:async (file,options={}) => {
        assertCurrent(options.projectId);
        const controller = new AbortController(), cancel = () => controller.abort();
        options.signal?.addEventListener('abort',cancel,{once:true}); uploads.signal.addEventListener('abort',cancel,{once:true});
        if (options.signal?.aborted || uploads.signal.aborted) controller.abort();
        try {
          return await uploadAudioInternal(file,{...options,projectId,signal:controller.signal},{
            assertCurrent:() => assertCurrent(projectId),
            init:payload => request('POST',`${audioPath}/init`,{...payload,reason:auditReason}),
            complete:id => request('POST',`${audioPath}/${encodeURIComponent(id)}/complete`,{reason:auditReason})
          });
        } catch (error) { return handleError(error); }
        finally { options.signal?.removeEventListener('abort',cancel); uploads.signal.removeEventListener('abort',cancel); }
      },
      syncProjectUrl:(_templateId,id) => {
        assertCurrent(id); window.EA_ACTIVE_PROJECT_ID = projectId;
        window.history.replaceState({view:'admin-builder',projectId},'',(window.EA_APP?.path || (path => path))('/admin?project='+encodeURIComponent(projectId)));
      },
      dispose:() => { active=false; uploads.abort(); }
    };
    return api;
  }
  window.EA = EA;
  window.loadUser = () => sessionUser;
  window.saveUser = () => {}; // The server response is the sole session authority.
  window.signOut = EA.logout;
  window.loadDbProjects = async () => (await EA.listProjects()).projects || [];
  window.syncToDb = (templateId,config,name,projectId) => projectId ? EA.saveProject(projectId,config,name) : Promise.resolve();
  window.submitRsvpToDb = async (templateId,payload) => {
    const project = window.EA_PUBLIC_PROJECT;
    if (!project?.id || project.template_id !== templateId) return {ok:false,reason:'preview'};
    try { const result = await EA.submitRSVP(project.id,payload); return {ok:true,id:result.id}; }
    catch(error) { return {ok:false,reason:error.message}; }
  };
})();
