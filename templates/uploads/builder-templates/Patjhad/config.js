(function (root) {
  'use strict';
  const factory = root.EverafterInviteModel || (typeof require === 'function' ? require('../../shared/model.js') : null);
  const assets = '/wedding-invitations/uploads/builder-templates/Patjhad/assets/';
  const model = factory.make({
    id:'patjhad', name:'Patjhad', key:'everafter-patjhad-config', assets,
    sceneAssets:{
      garden:{image:assets + 'mehendi-garden-v5.webp', alt:'An intimate mehendi gathering beneath the autumn trees'},
      music:{image:assets + 'sangeet-garden-v5.webp', alt:'A sitar and tabla on a copper velvet stage in the lantern garden'},
      evening:{image:assets + 'celebration-evening.webp', alt:'An amber-lit garden celebration after sunset'},
      vows:{image:assets + 'celebration-garden.webp', alt:'An ivory garden ceremony beneath the autumn canopy'}
    },
    defaults:{
      couple:{bride:'Shaurya', groom:'Kabir', date:'2026-11-21', venue:'The Maple House, Dehradun', whatsapp:'', hashtag:'#ShauryaAndKabir'},
      invite:{show:true, blessing:'With the blessings of our families', brideFather:'Mr. Anand Kapoor', brideMother:'Mrs. Kavita Kapoor', groomFather:'Mr. Rajiv Sethi', groomMother:'Mrs. Anjali Sethi', familyMembers:[]},
      gate:{wordmark:'Some things are worth discovering.', hint:'Touch our hearts.'},
      hero:{image:assets + 'autumn-clearing-mobile-v32.webp'},
      events:[
        {id:'mehendi', name:'Mehendi in the Garden', date:'2026-11-20', time:'11:00 AM', venue:'The Autumn Courtyard', desc:'A little henna, a little sunshine, and all our favourite people.', dress:'Earthy colours & festive florals', scene:'garden', mapsLink:''},
        {id:'sangeet', name:'An Evening of Songs', date:'2026-11-20', time:'7:00 PM', venue:'The Lantern Garden', desc:'Bring the songs you love and the stories only you can tell.', dress:'Copper, garnet & a little sparkle', scene:'music', mapsLink:''},
        {id:'wedding', name:'Our Wedding', date:'2026-11-21', time:'4:00 PM', venue:'The Maple Garden', desc:'Beneath the turning leaves, we promise a lifetime of choosing each other.', dress:'Your favourite traditional attire', scene:'vows', mapsLink:''},
        {id:'reception', name:'Dinner Under the Stars', date:'2026-11-21', time:'7:00 PM', venue:'The Lantern Garden', desc:'Stay a little longer. There are toasts to make and memories to keep.', dress:'Evening celebrations', scene:'evening', mapsLink:''}
      ],
      story:{show:true, title:'The way we found each other.', text:'We met on a path neither of us had planned to take. A long walk became a longer conversation; a folded note became the first of many. Through changing cities and changing seasons, the quiet certainty stayed. Home was wherever we found each other.', tags:['One autumn afternoon', 'Letters worth keeping', 'All our tomorrows'], photo:assets + 'portrait.webp'},
      gallery:{show:true, photos:[{src:assets + 'portrait.webp',caption:'A walk we wished would never end.'},{src:assets + 'hero.webp',caption:'The place where our next chapter begins.'},{src:assets + 'vows-garden-v5.webp',caption:'A promise, beneath the turning leaves.'}]},
      travel:{show:true, title:'The garden is waiting.', intro:'Come for the celebration. Stay for the mountain air and another cup of chai.', address:'The Maple House, Dehradun, Uttarakhand', mapsLink:'', items:[
        {label:'Getting here', value:'Dehradun is connected by air and rail. Share your arrival details with our families so we can help with the onward journey.'},
        {label:'Your stay', value:'Please contact our families for accommodation suggestions before booking your rooms.'},
        {label:'What to bring', value:'The evenings can be cool. A warm shawl and comfortable shoes will help you enjoy the gardens.'},
        {label:'A little request', value:'Your presence is the gift we are hoping for. During the ceremony, please keep your phones away and share the moment with us.'}
      ]},
      rsvp:{show:true, mode:'native', heading:'Come, be part of our autumn.', subtext:'Our story would not be the same without you in it. Tell us if you can join the celebration.', btnText:'Send your RSVP', whatsapp:'', form_url:''},
      music:{enabled:true, src:'/wedding-invitations/uploads/builder-templates/Sargam/assets/music.mp3', name:'A melody for our autumn'},
      closing:{show:true, line:'Through every season, with all our love.'}
    }
  });
  root.PatjhadModel = model;
  if (typeof module !== 'undefined' && module.exports) module.exports = model;
})(typeof window !== 'undefined' ? window : globalThis);
