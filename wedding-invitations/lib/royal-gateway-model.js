/* Versioned Royal Gateway contract shared by the builder, server and renderer. */
(function(root,factory){
  if(typeof module==='object'&&module.exports) module.exports=factory(require('../../../../shared/lib/wedding-keepsake-model'),require('../../../../shared/lib/music-config'),require('../../../../shared/lib/template-options'),require('./royal-gateway-defaults'),()=>require('../../../../shared/lib/template-presentation.js'));
  else root.RoyalGatewayModel=factory(root.WeddingKeepsakeModel,root.EverafterMusicConfig,root.EverafterTemplateOptions,root.RoyalGatewayDefaults,()=>root.EA_TEMPLATE_PRESENTATION);
})(typeof globalThis!=='undefined'?globalThis:this,function(dates,music,options,demo,presentation){
  'use strict';
  const id='royal-gateway',key='everafter-royal-gateway-config';
  const object=x=>x!==null&&typeof x==='object'&&!Array.isArray(x),clone=x=>JSON.parse(JSON.stringify(x));
  const groups={couple:{groom:options.NAME_BUDGET,bride:options.NAME_BUDGET,groomFull:options.NAME_BUDGET,brideFull:options.NAME_BUDGET,groomFamily:options.NAME_BUDGET,brideFamily:options.NAME_BUDGET,date:10,time:5,timezone:80,hashtag:100,venueSummary:180},invite:{blessing:240,text:1200},closing:{line:500},rsvp:{show:true,heading:180,subtext:500,deadline:10}};
  const lists={events:{max:12,fields:{id:60,name:100,symbol:12,date:10,time:80,venue:180,desc:300,dress:120,mapsLink:2000}},story:{max:8,fields:{year:40,date:80,title:120,text:1000}},families:{max:20,fields:{id:60,group:120,name:options.NAME_BUDGET,relation:120}},venues:{max:8,fields:{id:60,name:180,celebration:120,address:500,date:10,time:80,mapsLink:2000}},contacts:{max:8,fields:{name:options.NAME_BUDGET,relation:120,phone:30,whatsapp:30}},wishes:{max:20,fields:{name:options.NAME_BUDGET,message:1000}}};
  const sectionOptions=[['opening','Palace opening'],['invite','Invitation wording'],['date','Date plaque'],['countdown','Countdown'],['scratch','Scratch card'],['couple','The couple'],['story','Love story'],['families','Our families'],['events','Royal festivities'],['photos','Gallery'],['venues','Venues'],['rsvp','Guest replies'],['wishes','Wishes wall'],['contacts','Contacts'],['closing','Closing message']].map(([id,label])=>({id,label}));
  const targets={opening:'#entrance',hero:'#home',date:'.date-plaque',invite:'#invitation .section-heading',countdown:'.countdown',scratch:'.scratch-card',couple:'#couple',story:'#story',families:'#families',events:'#celebrations',photos:'#gallery',venues:'#venue',rsvp:'#rsvp',wishes:'#wishes',contacts:'#contacts',closing:'.closing-scene'};
  const sectionCopy={opening:['openingLabel'],hero:['heroBlessing'],countdown:['countdown'],scratch:['scratchTitle','scratchInstruction','scratchHeadline','scratchNote'],couple:['coupleEyebrow','coupleTitle','groomLabel','brideLabel'],story:['storyEyebrow','storyTitle'],families:['familyEyebrow','familyTitle'],events:['eventsEyebrow','eventsTitle'],photos:['galleryEyebrow','galleryTitle'],venues:['venueEyebrow','venueTitle'],rsvp:['rsvpEyebrow','rsvpTitle'],wishes:['wishesTitle'],contacts:['contactEyebrow','contactTitle']};
  const sections=['opening','hero','date','invite','countdown','scratch','couple','story','families','events','photos','venues','rsvp','wishes','contacts','closing'].map(id=>({id,label:id==='hero'?'First page · Palace welcome':sectionOptions.find(s=>s.id===id)?.label||id,target:targets[id],copyKeys:sectionCopy[id]||[],...(id==='photos'?{core:'photos'}:{})}));
  const copyKeys=['heroBlessing','coupleEyebrow','coupleTitle','groomLabel','brideLabel','storyEyebrow','storyTitle','familyEyebrow','familyTitle','eventsEyebrow','eventsTitle','galleryEyebrow','galleryTitle','venueEyebrow','venueTitle','rsvpEyebrow','rsvpTitle','contactEyebrow','contactTitle','countdown','scratchTitle','scratchInstruction','scratchHeadline','scratchNote','wishesTitle','openingLabel'];
  function safeLink(value){if(typeof value!=='string'||!value.trim())return '';try{const u=new URL(value);return /^https?:$/.test(u.protocol)&&!u.username&&!u.password?u.href:'';}catch(_){return '';}}
  function image(value){if(typeof value!=='string'||value.length>2000||/[\\\u0000-\u001f\u007f]/.test(value)||value.startsWith('//'))return '';try{const decoded=decodeURIComponent(value);if(/(?:^|\/)\.\.(?:\/|$)/.test(decoded))return '';if(/^(assets\/|\/(?:wedding-invitations\/)?uploads\/)/.test(value))return value;const u=new URL(value);return u.protocol==='https:'&&!u.username&&!u.password&&u.hostname.endsWith('.public.blob.vercel-storage.com')?value:'';}catch(_){return '';}}
  function createAuthorDraft(){const draft={version:1,sections:{},copy:{},photos:[],music:{source:'template',enabled:true}};for(const [group,fields] of Object.entries(groups)){draft[group]={};for(const [k,v] of Object.entries(fields))draft[group][k]=typeof v==='boolean'?v:'';}for(const k of Object.keys(lists))draft[k]=[];draft.couple.timezone='Asia/Kolkata';draft.rsvp.heading='Will you join us?';for(const k of copyKeys)draft.copy[k]=demo.copy[k]||'';return draft;}
  function normalize(raw){const src=object(raw)?raw:{},draft=createAuthorDraft();for(const [g,fields] of Object.entries(groups))for(const [k,max] of Object.entries(fields)){if(typeof max==='boolean'){if(typeof src[g]?.[k]==='boolean')draft[g][k]=src[g][k];}else if(typeof src[g]?.[k]==='string')draft[g][k]=src[g][k].trim().slice(0,max);}
    dates.timeWords(groups.couple, src.couple, draft.couple);
    for(const [g,{max,fields}] of Object.entries(lists))draft[g]=(Array.isArray(src[g])?src[g]:[]).slice(0,max).filter(object).map((row,i)=>{
      const item=Object.fromEntries(Object.entries(fields).map(([k,n])=>[k,k==='id'?(row[k]||g+'-'+(i+1)):typeof row[k]==='string'?(k==='mapsLink'?safeLink(row[k]):row[k].trim().slice(0,n)):'']));
      const style=g==='events'&&presentation()?.normalizeTextStyle(row.nameStyle);
      if(style)item.nameStyle=style;
      const fieldStyles=g==='events'&&presentation()?.normalizeEventFieldStyles(id,row.fieldStyles);
      if(fieldStyles)item.fieldStyles=fieldStyles;
      return item;
    });
    for(const k of copyKeys)if(typeof src.copy?.[k]==='string')draft.copy[k]=src.copy[k].trim().slice(0,240);
    draft.photos=(Array.isArray(src.photos)?src.photos:[]).slice(0,40).filter(object).map(p=>({src:image(p.src),caption:typeof p.caption==='string'?p.caption.trim().slice(0,500):'',role:typeof p.role==='string'?p.role:'gallery'}));
    draft.sections=options.normalizeSections(src.sections,sectionOptions.map(s=>s.id))||{};if(src.music!==undefined)draft.music=music.normalize(src.music);else delete draft.music;
    const display=presentation()?.normalize(src.presentation,id);if(display!==undefined)draft.presentation=display;return draft;
  }
  function validate(raw,settings={}){if(!object(raw))return ['Royal Gateway details must be an object.'];const errors=[...music.validate(raw.music),...options.validateSections(raw.sections,sectionOptions.map(s=>s.id))];
    if(Array.isArray(raw.events)&&raw.events.some(row=>row?.nameStyle!==undefined&&!presentation()?.validTextStyle(row.nameStyle)))errors.push('Check the formatting of the celebration name.');
    if(Array.isArray(raw.events)&&raw.events.some(row=>row?.fieldStyles!==undefined&&!presentation()?.validEventFieldStyles(id,row.fieldStyles)))errors.push('Check the styling of the celebration fields.');
    if(raw.version!==undefined&&raw.version!==1)errors.push('Unsupported Royal Gateway version.');
    const check=(row,fields,label)=>{if(!object(row)){errors.push('Check '+label+' details.');return;}for(const [k,max] of Object.entries(fields)){const v=row[k];if(v===undefined)continue;if(typeof max==='boolean'){if(typeof v!=='boolean')errors.push(label+' '+k+' must be true or false.');}else if(typeof v!=='string'||v.length>max)errors.push(label+' '+k+' supports up to '+max+' characters.');else if(k==='date'&&label!=='story'&&v&&!dates.validDay(v))errors.push('Choose a real date.');else if(k==='mapsLink'&&v&&!safeLink(v))errors.push('Use a valid HTTP(S) directions link.');}};
    for(const [g,fields] of Object.entries(groups))if(raw[g]!==undefined)check(raw[g],fields,g);
    dates.timeWords(groups.couple, raw.couple, null, errors);
    for(const [g,{max,fields}] of Object.entries(lists)){if(raw[g]===undefined)continue;if(!Array.isArray(raw[g])||raw[g].length>max){errors.push(g+' supports up to '+max+' entries.');continue;}const ids=new Set();for(const row of raw[g]){check(row,fields,g);if(fields.id&&object(row)&&row.id){if(!/^[a-z0-9][a-z0-9-]{0,59}$/i.test(row.id)||ids.has(row.id))errors.push('Use unique '+g+' IDs.');ids.add(row.id);}if(g==='contacts'&&object(row))for(const k of ['phone','whatsapp'])if(row[k]&&!/^\+?[0-9 ()-]{7,30}$/.test(row[k]))errors.push('Use a valid contact phone number.');}}
    if(raw.copy!==undefined){if(!object(raw.copy))errors.push('Check invitation wording.');else for(const k of copyKeys)if(raw.copy[k]!==undefined&&(typeof raw.copy[k]!=='string'||raw.copy[k].length>240))errors.push('Headings support up to 240 characters.');}
    if(raw.photos!==undefined){if(!Array.isArray(raw.photos)||raw.photos.length>40)errors.push('Choose up to 40 photographs.');else {const roles=new Set();raw.photos.forEach(p=>{if(!object(p)){errors.push('Check the photograph.');return;}if(p.src!==undefined&&(typeof p.src!=='string'||p.src&&!image(p.src)))errors.push('Choose an uploaded photograph.');if(p.caption!==undefined&&(typeof p.caption!=='string'||p.caption.length>500))errors.push('Photo captions support up to 500 characters.');const role=p.role||'gallery';if(!['gallery','groom','bride'].includes(role)&&!/^family:[a-z0-9][a-z0-9-]{0,59}$/i.test(role))errors.push('Choose a valid photo placement.');if(p.src&&role!=='gallery'){if(roles.has(role))errors.push('Choose only one photograph per portrait.');roles.add(role);}});}}
    const c=object(raw.couple)?raw.couple:{};if(c.time&&!dates.validTime(c.time))errors.push('Choose a valid ceremony time.');if(c.timezone&&!dates.validZone(c.timezone))errors.push('Choose a valid time zone.');if(c.date&&c.time&&c.timezone&&!dates.dateTime(c.date,c.time,c.timezone))errors.push('Choose an existing local date and time.');if(raw.rsvp?.deadline&&!dates.validDay(raw.rsvp.deadline))errors.push('Choose a valid reply deadline.');
    if(settings.required){
      const required=['groom','bride'];
      if(['date','countdown','scratch'].some(section=>enabled(raw,section)))required.push('date','time','timezone');
      for(const k of required)if(typeof c[k]!=='string'||!c[k].trim())errors.push('Enter '+k+' before publishing.');
      for(const g of ['events','families','venues','contacts','wishes'])if(enabled(raw,g))for(const row of Array.isArray(raw[g])?raw[g]:[])if(!object(row)||typeof row.name!=='string'||!row.name.trim())errors.push('Each '+g+' entry needs a name.');
    }
    return errors;
  }
  function enabled(config,section){
    if(section==='rsvp')return options.sectionEnabled(config,section,config?.rsvp?.show!==false);
    // Older projects controlled all three date scenes with the date plaque setting.
    const fallback=['countdown','scratch'].includes(section)?options.sectionEnabled(config,'date',true):true;
    return options.sectionEnabled(config,section,fallback);
  }
  const timeWordingPath = path => path?.join('.') === 'couple.time' ? ['couple', 'timeWording'] : undefined;
  const model=Object.freeze({id,key,configKey:key,name:'Royal Gateway',defaults:demo,sections,sectionOptions,maxPhotos:40,optionalPhotos:true,photoCount:0,createAuthorDraft,normalize,create:source=>source===undefined?clone(demo):normalize(source),validate,isSectionEnabled:enabled,timeWordingPath});
  return Object.freeze({models:{[id]:model},model,groups,lists,copyKeys,image,safeLink,...Object.fromEntries(['validDay','validTime','validZone','dateTime','formatDay','formatInstant'].map(k=>[k,dates[k]]))});
});
