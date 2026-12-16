(function (root) {
  'use strict';
  const factory = root.EverafterInviteModel || (typeof require === 'function' ? require('../../shared/model.js') : null);
  const assets = '/wedding-invitations/uploads/builder-templates/Neelangan/assets/';
  const model = factory.make({
    id:'neelangan', name:'Neelangan', key:'everafter-neelangan-config', assets,
    sceneAssets:{
      mehendi:{image:assets+'emblem-mehendi-small.webp',alt:'A painted emblem for the mehendi celebration'},
      haldi:{image:assets+'emblem-haldi-small.webp',alt:'A painted emblem for the haldi celebration'},
      evening:{image:assets+'emblem-sangeet-small.webp',alt:'A painted emblem for the sangeet celebration'},
      vows:{image:assets+'emblem-wedding-small.webp',alt:'A painted emblem for the wedding ceremony'},
      reception:{image:assets+'emblem-reception-small.webp',alt:'A painted emblem for the reception'},
      vidaai:{image:assets+'emblem-vidaai-small.webp',alt:'A painted emblem for the vidaai farewell'},
      garden:{image:assets+'emblem-mehendi-small.webp',alt:'A painted emblem for the mehendi celebration'}
    },
    defaults:{
      couple:{bride:'Aarohi',groom:'Advait',date:'2027-02-21',venue:'Samode Palace, Jaipur',whatsapp:'',hashtag:'#AarohiAndAdvait'},
      invite:{show:true,blessing:'With the blessings of our families',brideFather:'Mr. Rajesh Mehta',brideMother:'Mrs. Nandita Mehta',groomFather:'Mr. Vikram Rathore',groomMother:'Mrs. Ananya Rathore'},
      gate:{wordmark:'A celebration, written in the stars.',hint:'Touch the feather'},
      events:[
        {id:'mehendi',name:'Mehendi',date:'2027-02-19',time:'4:00 PM',venue:'Garden Courtyard',desc:'',dress:'Sage & floral prints',scene:'mehendi',mapsLink:'https://www.google.com/maps/search/?api=1&query=Samode+Palace+Jaipur'},
        {id:'haldi',name:'Haldi',date:'2027-02-20',time:'10:00 AM',venue:'Garden Courtyard',desc:'',dress:'Marigold & ivory',scene:'haldi',mapsLink:'https://www.google.com/maps/search/?api=1&query=Samode+Palace+Jaipur'},
        {id:'sangeet',name:'Sangeet',date:'2027-02-20',time:'7:30 PM',venue:'Sheesh Mahal',desc:'',dress:'Jewel tones & sparkle',scene:'evening',mapsLink:'https://www.google.com/maps/search/?api=1&query=Samode+Palace+Jaipur'},
        {id:'wedding',name:'The Wedding',date:'2027-02-21',time:'10:00 AM',venue:'Palace Garden',desc:'',dress:'Traditional Indian attire',scene:'vows',mapsLink:'https://www.google.com/maps/search/?api=1&query=Samode+Palace+Jaipur'},
        {id:'reception',name:'Reception',date:'2027-02-21',time:'7:30 PM',venue:'Darbar Terrace',desc:'',dress:'Evening finery',scene:'reception',mapsLink:'https://www.google.com/maps/search/?api=1&query=Samode+Palace+Jaipur'},
        {id:'vidaai',name:'Vidaai',date:'2027-02-22',time:'9:00 AM',venue:'Palace Courtyard',desc:'',dress:'Soft colours & light layers',scene:'vidaai',mapsLink:'https://www.google.com/maps/search/?api=1&query=Samode+Palace+Jaipur'}
      ],
      story:{show:true,title:'Meet the Couple',text:'A shared umbrella and a conversation that outlasted the rain became our favourite beginning. Now, we cannot wait to share the next chapter with you.',tags:['One rainy afternoon','All our tomorrows'],photo:''},
      gallery:{show:true,photos:[
        {src:assets+'moments-portrait-v88.webp',caption:'A moment, just for us',alt:'The couple smiling together in a sunlit palace colonnade'},
        {src:assets+'moments-hands-v88.webp',caption:'A promise in the little things',alt:'The couple holding hands, with delicate mehendi and embroidered wedding clothes'},
        {src:assets+'couple-lake-v66.webp',caption:'All our tomorrows',alt:'The couple standing together beside the palace lake'}
      ]},
      travel:{show:true,title:'Things to Know',intro:'A few details to help you join the celebration.',address:'Samode Palace, Samode, Jaipur, Rajasthan',mapsLink:'',items:[
        {label:'Dress code',value:'Festive Indian attire. Each celebration has its own colour notes.'},
        {label:'Venue',value:'Samode Palace, Samode, Jaipur, Rajasthan.'},
        {label:'Your stay',value:'Please contact our families for accommodation suggestions before booking.'},
        {label:'Wedding hashtag',value:'#AarohiAndAdvait — share your favourite moments with us.'}
      ]},
      rsvp:{show:true,mode:'native',heading:'Will you join us?',subtext:'We have saved a place for you at our table and in this beautiful chapter. Let us know if you will be joining us.',btnText:'Send your reply',whatsapp:'',form_url:''},
      music:{enabled:true,src:'/wedding-invitations/uploads/builder-templates/Sargam/assets/music.mp3',name:'A melody for our celebration'},
      closing:{show:true,line:'A lifetime of love begins with a day together.'}
    }
  });
  root.NeelanganModel=model;
  if(typeof module!=='undefined'&&module.exports)module.exports=model;
})(typeof window!=='undefined'?window:globalThis);
