import {writeFileSync} from 'node:fs'; const base='file:///'+process.cwd().replace(/\\/g,'/')+'/mock/game.html?';
const L=[['hud','s=hud'],['talk-nghe','s=talk'],['talk-sai','s=talk&st=sai'],['talk-dung','s=talk&st=dung'],['talk-tung-cau','s=talk&st=cau&who=lily'],['talk-lily','s=talk&who=lily'],['menu','s=menu'],['tiem-qua','s=gifts'],['nhan-vat','s=person'],['nhan-vat-moi-quen','s=person&who=zoe'],['westbay','s=west']];
const only=process.argv[2]?process.argv[2].split(','):null; const mk=[];
for(const [n,q] of L){if(only&&!only.includes(n))continue;mk.push({url:base+q,out:`mock/out/${n}-phone.webp`,w:390,h:844,d:2,q:82});mk.push({url:base+q,out:`mock/out/${n}-desk.webp`,w:1280,h:800,d:1.25,q:80})}
if(!only||only.includes('en'))for(const [n,q] of [['hud','s=hud'],['talk-sai','s=talk&st=sai'],['menu','s=menu']])mk.push({url:base+q+'&lang=en',out:`mock/out/en-${n}-375.webp`,w:375,h:760,d:2,q:80});
const k=Math.ceil(mk.length/2);writeFileSync('jobsA.json',JSON.stringify(mk.slice(0,k)));writeFileSync('jobsB.json',JSON.stringify(mk.slice(k)));
