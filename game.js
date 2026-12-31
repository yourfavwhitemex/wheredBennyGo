// Where'd Benny Go? The engine: crowd, camera, taps, screens.
{
const $=id=>document.getElementById(id),clamp=(v,a,b)=>v<a?a:v>b?b:v,hyp=Math.hypot;
const glc=$('gl');let useGL=false,classic=false;try{classic=localStorage.getItem('benny-look')==='classic'}catch(e){}
const cv=$('cv'),ctx=cv.getContext('2d',{alpha:false}),buf=mk(8,8);let b=buf.getContext('2d',{alpha:false});
const C=8;let GW=W0/C,GH=H0/C,HW=W0/16|0;const TOP={swap:46,beach:216,arcade:120,fair:44,rain:208,grave:106,finale:26};
const calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
const img={};let cw=0,ch=0,dpr=1;
// inside an X post the game runs in a small square frame (?x=1). XP is on while the frame really is that small and square;
// if X opens it full screen instead, the normal layout takes over.
const INX=/[?&]x\b/.test(location.search);let XP=false;
const cam={x:W0/2,y:H0/2,z:2,vx:0,vy:0};
let W=null,mode='load',T=0,hud=null;
const S={i:0,endless:false,left:0,miss:0,got:[],whistles:1,found:0,used:0};
let save={stars:{},best:{},endless:0};try{Object.assign(save,JSON.parse(localStorage.getItem('benny-save')||'{}'))}catch(e){}
const store=()=>{try{localStorage.setItem('benny-save',JSON.stringify(save))}catch(e){}};

/* ---------- people ---------- */
const HATC='#b4f02a',JAC='#6d31d8';
const suit=(o)=>randomPerson(Object.assign({kid:false,hold:null,pack:null,glasses:null,beard:false,wide:0,hat:null,long:true,leg:'long'},o));
const EXTRA={
  boombox:()=>({p:suit({top:'#ff5fa2',pat:'solid',top2:'#ffd21f',long:false,hairStyle:'curly',hair:'#2a1b1c',bottom:'#28324e',hold:'boombox',glasses:'sun'})}),
  redballoon:()=>({p:suit({kid:true,top:'#ffc21f',pat:'stripe',top2:'#1f7fd6',hairStyle:'short',leg:'shorts',long:false}),balloon:balloon('#e8442e'),sp:24}),
  wiener:()=>({a:animal(DOG),sp:40,h:12}), bennydog:()=>({a:animal(BDOG),sp:36,h:14}), duck:()=>({a:animal(DUCK),sp:16,h:10}),
  shark:()=>({p:suit({top:'#6d8aa0',pat:'shark',bottom:'#6d8aa0',hat:'sharktop',hatc:'#6d8aa0',shoe:'#4f6a80'})}),
  surf:()=>({p:suit({top:'#e0a070',skin:'#e0a070',pat:'tank',long:false,leg:'shorts',bottom:'#e8442e',hold:'surf',hairStyle:'long',hair:'#e2b04a',shoe:'#e0a070'})}),
  bigcone:()=>({p:suit({kid:true,top:'#28b0d8',pat:'solid',leg:'shorts',long:false,hold:'bigcone',hairStyle:'pony'})}),
  hotdogsuit:()=>({p:suit({top:'#e8a04c',pat:'hotdog',hat:'dogtop',bottom:'#2b2b3a',hairStyle:'short'})}),
  crown:()=>({p:suit({kid:true,top:'#e8442e',pat:'number',hat:'crown',long:false,leg:'shorts',hairStyle:'short',sp:26})}),
  bear:()=>({p:suit({kid:true,top:'#2f9e57',pat:'solid',hold:'bear',hairStyle:'bob'})}),
  clown:()=>({p:suit({top:'#ffd21f',pat:'clown',bottom:'#ffd21f',hat:'clown',skin:'#ffffff',hairStyle:'bald',shoe:'#e8442e'})}),
  cotton:()=>({p:suit({top:'#1f7fd6',pat:'plaid',hat:'cowboy',hatc:'#8a5a34',bottom:'#2f4f8f',hold:'cotton'})}),
  chicken:()=>({p:suit({top:'#ffffff',pat:'chicken',hat:'comb',bottom:'#ffa51f',shoe:'#ffa51f',hairStyle:'short'})}),
  raincoat:()=>({p:suit({kid:true,top:'#ffd21f',pat:'solid',hat:'rainhood',hatc:'#ffd21f',skin:'#9a5f38',bottom:'#ffd21f',shoe:'#e8442e',hairStyle:'short'}),sp:28}),
  astro:()=>({p:suit({top:'#f2f0e6',pat:'astro',bottom:'#f2f0e6',hat:'helmet',shoe:'#c9c4c0'})}),
  babybenny:()=>({p:Object.assign({},BENNY,{kid:true,keys:false}),sp:26}),
  penguin:()=>({a:animal(PENG),sp:14,h:12}), hen:()=>({a:animal(HEN),sp:26,h:11}), cat:()=>({a:animal(CAT),sp:24,h:12}),
  kite:()=>({p:suit({kid:true,top:'#2f9e57',pat:'stripe',top2:'#f2f0e6',long:false,leg:'shorts',hairStyle:'short'}),balloon:kite(),kite:1,sp:26}),
  pizza:()=>({p:suit({top:'#e8442e',pat:'solid',long:false,hat:'cap',hatc:'#e8442e',bottom:'#2b2b3a',hold:'pizza'})}),
  guitar:()=>({p:suit({top:'#2b2b3a',pat:'solid',long:false,hairStyle:'long',hair:pick(['#2a1b1c','#e2b04a','#8f2f1e']),bottom:'#2f4f8f',hold:'guitar'})}),
  wizard:()=>({p:suit({top:'#2f4fa8',pat:'solid',leg:'dress',hat:'wizard',hatc:'#2f4fa8',hair:'#e9e6f5',beard:true,hairStyle:'long'})}),
  viking:()=>({p:suit({top:'#8a5a34',pat:'open',top2:'#e4d3a8',hat:'viking',hair:'#e2b04a',beard:true,hairStyle:'long',bottom:'#6d747e'})}),
  ninja:()=>({p:suit({top:'#2b2b3a',pat:'solid',bottom:'#2b2b3a',hat:'ninja',hairStyle:'bald',shoe:'#171420'}),sp:34}),
  chef:()=>({p:suit({top:'#ffffff',pat:'solid',hat:'chef',bottom:'#6d747e',hairStyle:'short',stache:'#2a1b1c'})}),
  pirate:()=>({p:suit({top:'#f2f0e6',pat:'stripe',top2:'#b3342e',hat:'pirate',bottom:'#33303a',beard:true,hair:'#2a1b1c',hairStyle:'short'})}),
  robot:()=>({p:suit({top:'#b9bccb',pat:'robot',bottom:'#8d90a3',hat:'robot',skin:'#b9bccb',hairStyle:'bald',shoe:'#5a5d70'}),sp:15}),
  ghost:()=>({p:suit({top:'#f7f5ff',pat:'ghost',bottom:'#f7f5ff',hat:'ghost',skin:'#f7f5ff',hairStyle:'bald',shoe:'#2b2b3a'})}),
  bones:()=>({p:suit({top:'#2b2b3a',pat:'bones',bottom:'#2b2b3a',hat:'skull',skin:'#f7f5ff',hairStyle:'bald',shoe:'#2b2b3a'})}),
  banana:()=>({p:suit({top:'#ffd21f',pat:'banana',hat:'banana',bottom:'#2b2b3a',hairStyle:'short'})}),
  bride:()=>({p:suit({top:'#ffffff',pat:'solid',leg:'dress',long:false,hat:'veil',hair:pick(HAIR),hairStyle:'long',shoe:'#ffffff'}),sp:30}),
  alien:()=>({p:suit({skin:'#7fd84a',top:'#c9a86a',pat:'coat',hat:'fedora',hatc:'#8a6a3a',glasses:'sun',hairStyle:'bald',bottom:'#33303a'})}),
  flowers:()=>({p:suit({top:'#f58bb0',pat:'solid',leg:'dress',long:true,hair:'#c9c4c0',hairStyle:'bun',glasses:'clear',hold:'flowers'}),sp:12}),
  foam:()=>({p:suit({top:'#1f7fd6',pat:'number',long:false,hat:'cap',hatc:'#1f7fd6',leg:'shorts',hold:'foam'})}),
  plunger:()=>({p:suit({top:'#3f6cb0',pat:'overalls',bottom:'#3a4a68',long:true,hat:'backcap',hatc:'#ffc21f',hold:'plunger'}),sp:28})
};
const CAST={boombox:'Boombox lady',redballoon:'Kid with a red balloon',wiener:'Runaway wiener dog',shark:'Guy in a shark suit',surf:'Surfer with his board',bigcone:'Kid with a huge ice cream',hotdogsuit:'Guy in a hot dog suit',crown:'Birthday kid in a crown',bear:'Kid with a giant bear',clown:'Clown on his break',cotton:'Cowboy with cotton candy',chicken:'Somebody in a chicken suit',raincoat:'Kid in a yellow raincoat',duck:'A very happy duck',astro:'Lost astronaut',bennydog:'Dog in a bucket hat',babybenny:'Tiny Benny',penguin:'Escaped penguin',hen:'Someone’s chicken',cat:'Orange cat, no owner',kite:'Kid with a kite',pizza:'Pizza delivery, very late',guitar:'Guitar guy',wizard:'An actual wizard',viking:'Lost viking',ninja:'Ninja, hiding badly',chef:'Chef on the run',pirate:'Pirate, no ship',robot:'Cardboard robot',ghost:'Bedsheet ghost',bones:'Guy in a skeleton suit',banana:'Banana, late for work',bride:'Runaway bride',alien:'“Totally normal human”',flowers:'Grandma with flowers',foam:'World’s biggest fan',plunger:'Plumber, big emergency'};
// jobs that take a few grabs
const JOBS={
  balloons:{name:'Pop 3 balloons',need:3,say:['POP!','My balloon!','Rude!'],icon:()=>({p:suit({top:'#1f7fd6',pat:'solid',kid:true}),balloon:balloon('#ffc21f')}),make:(add,c)=>{for(let i=0;i<6;i++)add({p:randomPerson({kid:i%2===0,hold:null}),balloon:balloon(pick(['#1f7fd6','#ffc21f','#2f9e57','#f58bb0'])),pop:1})}},
  ducks:{name:'Round up 3 ducks',need:3,say:['Quack.','Quack!','…quack?'],icon:()=>({a:animal(DUCK),h:10}),make:add=>{for(let i=0;i<5;i++)add({a:animal(DUCK),sp:18,h:10})}},
  pups:{name:'Catch 3 loose pups',need:3,say:['Arf!','*lick*','Good dog.'],icon:()=>({a:animal(DOG),h:12}),make:add=>{for(let i=0;i<5;i++)add({a:animal(DOG),sp:38,h:12})}},
  fakes:{name:'Bust 2 fake Bennys',need:2,say:['Okay, you got me.','The mustache is a sticker!','I just liked the hat.'],icon:()=>({p:fake()}),make:add=>{for(let i=0;i<4;i++)add({p:fake()})}},
  hats:{name:'Snatch 3 cowboy hats',need:3,say:['My hat!','Yeehaw?','Hey, partner!'],icon:()=>({p:suit({top:'#e8442e',pat:'plaid',hat:'cowboy',hatc:'#ffd21f',bottom:'#2f4f8f'})}),make:add=>{for(let i=0;i<5;i++)add({p:suit({top:pick(TOPS),pat:'plaid',hat:'cowboy',hatc:'#ffd21f',bottom:'#2f4f8f'})})},sub:'yellow ones'}
};
const fake=()=>Object.assign({},BENNY,{keys:false,stache:null,fanny:null,leg:'long',bottom:'#2f4f8f',glasses:'sun',skin:pick(SKIN)});
// three fresh side missions every play, never the ones you just had
let recent=[];try{recent=JSON.parse(localStorage.getItem('benny-recent')||'[]')}catch(e){}
function draw3(L){const no=new Set(recent.concat(L.no||[]));if(L.clones)no.add('fakes');const people=Object.keys(CAST).filter(k=>!no.has(k)).sort(()=>Math.random()-.5),jobs=Object.keys(JOBS).filter(k=>!no.has(k));
  const job=jobs.length&&chance(.7)?pick(jobs):null;const clash={balloons:['redballoon','kite'],ducks:['duck'],pups:['wiener','bennydog'],fakes:['babybenny'],hats:['cotton']}[job]||[];
  const out=people.filter(k=>!clash.includes(k)).slice(0,job?2:3);if(job)out.splice(Math.random()*3|0,0,'job:'+job);
  recent=out.map(k=>k.replace('job:','')).concat(recent).slice(0,15);try{localStorage.setItem('benny-recent',JSON.stringify(recent))}catch(e){}return out}
const LOOKS=[ // near misses
  ()=>({hat:'bucket',hatc:HATC,pat:pick(['solid','stripe','plaid','hawaii'])}),
  ()=>({top:JAC,pat:'benny',long:true,hat:pick([null,'cap','backcap']),hatc:'#e8442e'}),
  ()=>({hat:'bucket',hatc:HATC,top:pick(['#1f7fd6','#28b0d8','#3a4a68']),pat:'solid',long:true}),
  ()=>({hat:'bucket',hatc:pick(['#2f9e57','#ffc21f','#6fc3a0']),top:JAC,pat:'benny',long:true}),
  ()=>({hat:'bucket',hatc:HATC,top:JAC,pat:'benny',long:true,hairStyle:'long',hair:'#e2b04a',beard:false,leg:'long',bottom:'#2f4f8f'})];
function clone(){ // finale: everyone wears the fit, each with something off
  const o=Object.assign({},BENNY,{keys:false,skin:pick(SKIN),hair:pick(HAIR),kid:chance(.12)});
  const w=1+Math.random()*3|0;if(w===1)o.stache=null;else if(w===2)o.bottom=pick(['#2f4f8f','#33303a','#6d747e','#2f9e57']);else o.fanny=null;
  if(o.kid)o.stache=null;if(chance(.45)){if(chance(.5))o.stache=null;else o.fanny=pick([null,'#e8442e'])}
  if(!o.stache&&chance(.3))o.beard=true;if(chance(.3))o.hairStyle=pick(['long','bob','curly']);if(chance(.12)&&!o.stache)o.glasses='sun';return o}

/* ---------- world ---------- */
const FLAT=new Set(['flowers','gMound','gCoffin']);
const grounds=new Map();
// how far past the map the screen can see when it is zoomed all the way out
function viewBox(pad=0){const z=zFit(),[a,c,d,e]=MG().map(v=>v/z),hw=cw/z/2,hh=ch/z/2,x=W0/2+(e-d)/2,y=H0/2+(c-a)/2,dn=v=>Math.floor((v-pad)/16)*16,up=v=>Math.ceil((v+pad)/16)*16;return{x0:Math.min(0,dn(x-hw)),y0:Math.min(0,dn(y-hh)),x1:Math.max(W0,up(x+hw)),y1:Math.max(H0,up(y+hh))}}
// paint the map plus its surroundings; also run again if the browser's bars slide away and show more
function skirt(w){const L=w.L,B=w.box=viewBox(40),E=EDGE[L.id];w.ground=groundOf(L,B);w.props=w.props.filter(p=>!p.deco);
  const add=layoutOf((P,R)=>E.props(P,R,B),seeded(L.id.length*53+5));for(const p of add){p.deco=1;p.poi=0}w.props.push(...add);w.props.sort((a,b)=>a.y-b.y);w.edgeLamps=L.light&&E.lamps?E.lamps(B):[];w.glDirty=1}
function groundOf(L,B){const key=[L.id,W0,B.x0,B.y0,B.x1,B.y1].join();let g=grounds.get(key);if(!g){g=mk(B.x1-B.x0,B.y1-B.y0);const c=g.getContext('2d');c.translate(-B.x0,-B.y0);EDGE[L.id].ground(c,seeded(L.id.length*71+3),B);c.beginPath();c.rect(0,0,W0,H0);c.clip();L.ground(c,seeded(L.id.length*91+7));grounds.set(key,g);if(grounds.size>2)grounds.delete(grounds.keys().next().value)}return g}
// one shared set of attention-grabber sprites
let SH=null;const PLANES=['BENNY IS NOT HERE','EAT AT JOE’S SECOND CART','LOOK UP, NOT AT HIM','HI MOM'];
function sheets(){return SH||(SH={ufo:ufoSprite(),planes:PLANES.map(planeSprite),arrows:['HIM!','HERE!','BENNY?'].map(t=>[arrowSprite(t,0),arrowSprite(t,1)]),tubes:['#e8442e','#1f7fd6','#f27a1a'].map(tubeFrames),dogs:[DOG,BDOG].map(animal),fly:[BATS,GULLS].map(F=>[F.map(x=>strSprite(x)),F.map(x=>strSprite(x,true))]),rise:(()=>{const p=suit({top:'#2b2b3a',pat:'bones',bottom:'#2b2b3a',hat:'skull',skin:'#f7f5ff',hairStyle:'bald',shoe:'#f7f5ff'});return{p,sh:personSheet(p)}})(),conga:[{top:'#e8a04c',pat:'hotdog',hat:'dogtop',bottom:'#2b2b3a',hairStyle:'short'},{top:'#ffffff',pat:'chicken',hat:'comb',bottom:'#ffa51f',shoe:'#ffa51f',hairStyle:'short'},{top:'#f2f0e6',pat:'astro',bottom:'#f2f0e6',hat:'helmet',shoe:'#c9c4c0'}].map(o=>{const p=suit(o);return{p,sh:personSheet(p)}})})}
const TUBES={swap:[[58,690,0],[668,690,1],[360,1004,2]],beach:[[372,640,2],[694,700,1]],arcade:[],fair:[[140,500,0],[584,500,1]],rain:[[414,470,0],[692,724,1]],finale:[[288,300,0],[440,820,1]]};
function layoutOf(f,R){const out=[];
  f((k,x,y,o={})=>{
    if(k==='ferris'){out.push({k,x,y,w:150,h:176,l:x-75,t:y-176,poi:1,fw:120,fd:26});return}
    const p=PROPS[k];if(!p)return;const s=SLIM[k],f=s?p.h:Math.min(p.f,p.h),ax=s?p.bx:p.w/2;
    out.push({k,x,y,w:p.w,h:p.h,sx:p.x,sy:p.y,l:Math.round(x-ax),t:Math.round(y-f),poi:o.poi,jet:o.jet,flat:FLAT.has(k),
      fw:s?s[0]:p.w-4,fd:(o.solid===0||FLAT.has(k))?0:s?s[1]:clamp(p.f-p.b,6,60)})},R);return out}
function layout(L){const out=layoutOf((P,R)=>L.props(P,R),seeded(L.id.length*37+11));
  for(const[x,y,c]of L.tubes?L.tubes():TUBES[L.id]||[])out.push({k:'tube',c,x,y,w:56,h:96,l:x-28,t:y-95,fw:20,fd:6,ph:x});
  return out.sort((a,b)=>a.y-b.y)}
// tall map for an upright screen, wide map for a sideways one
const RAIL=()=>ch<560?108:124;
const wantLand=()=>XP||cw>ch,wantAspect=()=>XP?cw/(ch-XB[0]-XB[1]):(cw-2*RAIL())/ch,XB=[48,58];
function shape(){setShape(wantLand(),wantAspect());GW=W0/C;GH=H0/C;HW=W0/16|0}
function build(i,opt={}){
  shape();const L=levelFor(i),w={L,i,land:isLand,W0,H0,opt,props:layout(L),ppl:[],pois:[],hides:[],fields:[],fx:[],t:0,dance:0,danceT:14,fwT:4,flash:0,bolt:rnd(6,14),thunder:0};
  const bl=w.bl=new Uint8Array(GW*GH);
  for(let y=0;y<GH;y++)for(let x=0;x<GW;x++){const px=x*C+4,py=y*C+4;if(px<14||px>W0-14||py>H0-10||py<TOP[L.id])bl[y*GW+x]=1}
  for(const p of w.props)if(p.fd){const l=p.x-p.fw/2-3,r=p.x+p.fw/2+3,t=p.y-p.fd-2,bt=p.y+4;
    for(let y=Math.max(0,t/C|0);y<=Math.min(GH-1,bt/C|0);y++)for(let x=Math.max(0,l/C|0);x<=Math.min(GW-1,r/C|0);x++){const px=x*C+4,py=y*C+4;if(px>l&&px<r&&py>t&&py<bt)bl[y*GW+x]=1}}
  // keep only the ground that is connected to the biggest open area
  const seen=new Int16Array(GW*GH);let bestN=0,bestId=0,id=0;
  for(let s=0;s<bl.length;s++)if(!bl[s]&&!seen[s]){id++;let n=0;const q=[s];seen[s]=id;while(q.length){const c=q.pop();n++;const x=c%GW;for(const d of[x?c-1:-1,x<GW-1?c+1:-1,c-GW,c+GW])if(d>=0&&d<bl.length&&!bl[d]&&!seen[d]){seen[d]=id;q.push(d)}}if(n>bestN){bestN=n;bestId=id}}
  const open=[];for(let s=0;s<bl.length;s++){if(seen[s]!==bestId)bl[s]=1;else open.push(s)}
  w.open=open;const free=(x,y)=>x>0&&y>0&&x<W0&&y<H0&&!bl[(y/C|0)*GW+(x/C|0)];w.free=free;
  for(const p of w.props)if(p.poi&&p.fd){let y=p.y+6;for(let k=0;k<4&&!free(p.x,y);k++)y+=C;if(free(p.x,y))w.pois.push({x:p.x,y,face:1});
    const hy=p.y-p.fd-7;if(p.h>34&&free(p.x,hy))w.hides.push({x:p.x,y:hy,face:0,hide:1})}
  for(let k=0;k<16;k++){const c=pick(open);w.pois.push({x:c%GW*C+4,y:(c/GW|0)*C+4,face:-1})}
  w.nPoi=w.pois.length;w.pois.push(...w.hides);
  // crowd
  const spot=()=>{const c=pick(open);return[c%GW*C+rnd(1,7),(c/GW|0)*C+rnd(1,7)]};
  const add=o=>{const[x,y]=o.at||spot();const p=Object.assign({x,y,vx:0,vy:0,dir:pick([0,2,3]),ph:Math.random()*4,st:'idle',t:rnd(0,3),poi:0,arr:1+Math.random()*4|0,bias:rnd(-2.5,2.5),bi:rnd(-2.5,2.5),sp:rnd(13,23),h:30,stuck:0},o);
    if(o.p){p.sh=personSheet(o.p);p.h=o.p.kid?23:30;if(o.p.kid&&!o.sp)p.sp=rnd(20,28)}w.ppl.push(p);return p};
  const n=Math.round(L.crowd*(opt.dens||1)),looks=Math.round((opt.looks??L.looks));
  const umb=['#1f7fd6','#e8442e','#2b2b3a','#ffc21f','#2f9e57','#f58bb0'].map((c,k)=>umbrella(c,k%3?shade(c,-.18):'#f2f0e6'));
  for(let k=0;k<n;k++){const p=add({p:L.clones?clone():randomPerson(k<looks?Object.assign({kid:false},LOOKS[k%LOOKS.length]()):L.costumes&&chance(L.costumes)?Object.assign({glasses:null,beard:false,pack:null,wide:0},pick(COSTUMES)()):{})});p.look=k<looks||!!L.clones;
    if(L.umb&&chance(L.umb)&&!(k<looks&&chance(.6)))p.umb=pick(umb);
    if(!p.look&&!L.umb&&k>9&&chance(.2)){p.lead=w.ppl[k-1-(Math.random()*3|0)];if(p.lead.lead)p.lead=null;else{p.lx=pick([-13,13]);p.ly=rnd(-4,6);p.x=p.lead.x;p.y=p.lead.y}}
    if(!p.look&&!L.umb&&!L.clones&&chance(.03))p.balloon=balloon(pick(['#1f7fd6','#ffc21f','#2f9e57','#f58bb0']))}
  for(let k=0;k<(L.skaters||0);k++){const v=pick([-1,1])*rnd(58,92);add({p:randomPerson({kid:false,hold:null,leg:pick(['long','shorts']),balloon:null}),skate:1,at:[rnd(0,W0),rnd(...(L.lane||[830,878]))],vx:v,dir:v>0?2:3})}
  const three=opt.keys||(opt.demo?[]:draw3(L));w.keys=three;
  w.extras=three.map(k=>{if(!k.startsWith('job:')){const p=add(EXTRA[k]());p.extra=CAST[k];p.key=k;p.tgt=1;return p}
    const J=JOBS[k.slice(4)],m=Object.assign({extra:J.name,key:k,need:J.need,n:0,say:J.say,job:1},J.icon());if(m.p){m.sh=personSheet(m.p);m.h=m.p.kid?23:30}J.make(o=>{const p=add(o);p.ms=m;p.tgt=1;return p});return m});
  const by=w.benny=add({p:BENNY,sp:20+Math.min(8,i*1.4+(opt.fast||0))});by.benny=1;by.tgt=1;by.jt=2.5;
  for(let k=0;k<40&&hyp(by.x-W0/2,by.y-H0/2)<(k<30?270:0);k++)[by.x,by.y]=spot();
  skirt(w);if(L.light)w.light=lightmap(L.light);
  if(w.props.some(p=>p.k==='ferris'))w.ferris=ferris();
  w.sky=[];w.mov=[];w.last=[];w.heat=0;w.ev=[];w.beams=[];w.evT=rnd(2.6,4);w.glows=[];w.sheets=sheets();w.pick=[];
  for(let k=0;k<80;k++)tick(w,.1,true); // let them settle in before the curtain goes up
  return w}
const BAY=[0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5];
function lightmap({amb,pools}){const w=W0/2,h=H0/2,c=mk(w,h),g=c.getContext('2d'),im=g.createImageData(w,h),d=im.data,I=new Float32Array(w*h),K=new Uint8Array(w*h),M=new Float32Array(w*h);
  for(const[x,y,r,t]of pools()){const cx=x/2,cy=y/2,R=r/2;for(let j=Math.max(0,cy-R|0);j<Math.min(h,cy+R);j++)for(let i=Math.max(0,cx-R|0);i<Math.min(w,cx+R);i++){const v=1-hyp(i-cx,(j-cy)*1.3)/R;if(v>0){const q=j*w+i;I[q]+=v*1.25;if(v>M[q]){M[q]=v;K[q]=t}}}}
  const tint=[[255,238,204],[255,214,236],[212,240,255],[255,190,120]];
  for(let q=0;q<w*h;q++){const x=q%w,y=q/w|0,v=clamp(Math.floor(Math.min(1,I[q])*5+BAY[(y&3)*4+(x&3)]/16)/5,0,1),t=tint[K[q]];for(let k=0;k<3;k++)d[q*4+k]=amb[k]+(t[k]-amb[k])*v;d[q*4+3]=255}
  g.putImageData(im,0,0);return c}
function ferris(){const N=24,w=150,h=176,a=mk(w*N,h),l=mk(w*N,h),g=a.getContext('2d'),e=l.getContext('2d');const cs=['#e8442e','#ffc21f','#28b0d8'];
  const line=(g,x0,y0,x1,y1,c,s=1)=>{g.fillStyle=c;const n=Math.max(Math.abs(x1-x0),Math.abs(y1-y0))|0;for(let i=0;i<=n;i++)g.fillRect(x0+(x1-x0)*i/n|0,y0+(y1-y0)*i/n|0,s,s)};
  for(let f=0;f<N;f++){const ox=f*w,cx=ox+75,cy=74,r=62;
    line(g,cx,cy,cx-34,172,'#221830',7);line(g,cx,cy,cx+34,172,'#221830',7);line(g,cx+1,cy,cx-33,171,'#a9a6bd',5);line(g,cx+1,cy,cx+35,171,'#8482a0',5);
    for(let i=0;i<12;i++){const a=(i+f*3/N)/12*Math.PI*2;line(g,cx,cy,cx+Math.cos(a)*r,cy+Math.sin(a)*r,'#d8d4e6');}
    for(const[q,c]of[[r+1,'#221830'],[r,'#f2f0e6'],[r-1,'#e8442e'],[r-2,'#221830'],[r-16,'#b7b2cc']]){g.fillStyle=c;for(let i=0;i<460;i++){const a=i/460*6.2832;g.fillRect(cx+Math.cos(a)*q|0,cy+Math.sin(a)*q|0,1,1)}}
    for(let i=0;i<12;i++){const a=(i+f*3/N)/12*Math.PI*2,x=cx+Math.cos(a)*r|0,y=cy+Math.sin(a)*r|0;g.fillStyle='#221830';g.fillRect(x-7,y-1,14,13);g.fillStyle=cs[i%3];g.fillRect(x-6,y,12,4);g.fillRect(x-6,y+7,12,4);g.fillStyle='#3a2f56';g.fillRect(x-6,y+4,12,3);
      for(let k=0;k<4;k++){const q=r*(.3+k*.2);e.fillStyle=['#ffe49a','#ff7fc0','#8fe8ff'][(i+k+(f>>2))%3];e.fillRect(cx+Math.cos(a)*q|0,cy+Math.sin(a)*q|0,2,2)}}
    e.fillStyle='#fff2c0';for(let i=0;i<36;i++)if((i+(f>>1))%2){const a=i/36*6.2832;e.fillRect(cx+Math.cos(a)*(r-1)|0,cy+Math.sin(a)*(r-1)|0,2,2)}
    g.fillStyle='#221830';g.fillRect(cx-6,cy-6,12,12);g.fillStyle='#ffc21f';g.fillRect(cx-5,cy-5,10,10)}
  return{a,l,N,w,h}}

/* ---------- crowd movement ---------- */
function field(w,k){let f=w.fields[k];if(f)return f;f=w.fields[k]=new Uint16Array(GW*GH).fill(65535);const p=w.pois[k];let q=[(p.y/C|0)*GW+(p.x/C|0)],d=0;f[q[0]]=0;
  while(q.length){d++;const n=[];for(const c of q){const x=c%GW;const T=[x?c-1:-1,x<GW-1?c+1:-1,c-GW,c+GW];for(const e of T)if(e>=0&&e<f.length&&!w.bl[e]&&f[e]===65535){f[e]=d;n.push(e)}}q=n}return f}
function newGoal(w,p){
  if(p.benny){p.poi=chance(.26)&&w.hides.length?w.nPoi+(Math.random()*w.hides.length|0):Math.random()*w.nPoi|0;p.arr=1+Math.random()*2|0}
  else{let best=0,bd=1e9;for(let k=0;k<3;k++){const j=Math.random()*w.nPoi|0,d=hyp(w.pois[j].x-p.x,w.pois[j].y-p.y)*rnd(.5,1.5);if(d<bd&&d>30){bd=d;best=j}}p.poi=best;p.arr=1+Math.random()*5|0}
  p.st='walk';p.stuck=0}
const HS=16;
function tick(w,dt,quiet){
  w.t+=dt;const L=w.L;
  if(L.dance&&!quiet){w.danceT-=dt;if(w.danceT<=0){if(w.dance){w.dance=0;w.danceT=15;Snd.duck(.34)}else{w.dance=1;w.danceT=6;for(const p of w.ppl)if(!p.tgt&&chance(.09))emo(p,'music',rnd(2,5));toast('Everybody dance!');Snd.duck(.6)}}}
  if(L.fireworks&&!quiet){w.fwT-=dt;if(w.fwT<=0){w.fwT=rnd(5,8);w.fx.push({k:'firework',sx:rnd(.2,.8),sy:rnd(.2,.42),t:0});w.flash=0;w.pop=1.15}if(w.pop>0&&(w.pop-=dt)<=0){w.flash=1;if(mode==='play')Snd.play('thunder',{v:.35,rate:2.4})}}
  if(L.rain&&!quiet){w.bolt-=dt;if(w.bolt<=0){w.bolt=rnd(11,19);w.flash=1;setTimeout(()=>mode==='play'&&Snd.play('thunder',{v:.6}),500)}}
  w.flash=Math.max(0,w.flash-dt*(L.rain||L.bolts?1.8:.55));
  // hash for gentle elbow room
  const hash=w.hash||(w.hash=new Map());hash.clear();for(const p of w.ppl){const k=(p.y/HS|0)*HW+(p.x/HS|0);const a=hash.get(k);a?a.push(p):hash.set(k,[p])}
  const freeze=w.dance;
  for(const p of w.ppl){
    if(p.em&&(p.em.t-=dt)<=0)p.em=null;if(p.party&&!p.run)p.ph=w.t*9+p.bias;
    if(p.up)continue;
    if(p.fl>0){p.fl-=dt;let ax=p.x-p.fx,ay=p.y-p.fy;const d=hyp(ax,ay)||1,s=74*Math.min(1,p.fl*1.5+.2),mx=(ax/d*s+Math.sin(p.fl*9+p.bias)*16)*dt,my=ay/d*s*.85*dt;if(w.free(p.x+mx,p.y))p.x+=mx;if(w.free(p.x,p.y+my))p.y+=my;p.vx=ax/d*s;p.vy=0;p.ph+=dt*13;if(p.fl<=0){p.st='idle';p.t=rnd(.2,1.6)}continue}
    if(p.run){p.x+=p.run*dt;if(p.x<-400||p.x>W0+400)continue;p.y+=Math.sin(w.t*6+p.ph)*8*dt;p.ph+=dt*9;continue}
    if(p.hold>0){p.hold-=dt;p.vx=p.vy=0;continue}
    if(p.skate){p.x+=p.vx*dt;if(p.x<w.box.x0-20){p.vx=Math.abs(p.vx);p.dir=2}if(p.x>w.box.x1+20){p.vx=-Math.abs(p.vx);p.dir=3}continue}
    if(freeze){p.vx=p.vy=0;continue}
    let tx=0,ty=0,go=false,sp=p.sp;
    if(p.lead){const q=p.lead;tx=q.x+p.lx-p.x;ty=q.y+p.ly-p.y;const d=hyp(tx,ty);if(d>5){go=true;sp=Math.min(p.sp+d*.8,40)}else if(p.st!=='idle'){p.st='idle';p.dir=q.dir}
    }else if(p.st==='idle'){p.t-=dt;if(p.t<=0)newGoal(w,p);else if(p.a&&chance(dt*.4))p.dir=pick([2,3]);else if(chance(dt*.12))p.dir=pick([0,0,1,2,3])}
    else{const F=field(w,p.poi);let c=(p.y/C|0)*GW+(p.x/C|0);
      if(F[c]<=p.arr){p.st='idle';const q=w.pois[p.poi];p.t=p.benny?(q.hide?rnd(1.6,3):rnd(1.5,5)):rnd(2,11);if(q.face>=0)p.dir=q.face&&p.y>=q.y-4?1:q.face?0:0;else p.dir=pick([0,0,2,3]);if(q.face===1&&chance(.35))p.dir=pick([0,2,3])}
      else{let e=c;for(let s=0;s<3;s++){const x=e%GW;let bs=F[e],bn=e;for(const[dx,dy]of N8){const n=e+dy*GW+dx;if(x+dx<0||x+dx>=GW||n<0||n>=F.length||w.bl[n])continue;if(dx&&dy&&(w.bl[e+dx]||w.bl[e+dy*GW]))continue;const v=F[n]-(dx&&dy?.4:0)+((n*7+p.arr*13)%5)*.05;if(v<bs){bs=v;bn=n}}if(bn===e)break;e=bn}
        if(F[c]===65535){e=pick(w.open);p.x=e%GW*C+4;p.y=(e/GW|0)*C+4;newGoal(w,p);continue}
        tx=e%GW*C+4+p.bias-p.x;ty=(e/GW|0)*C+4+p.bi-p.y;go=true}}
    const d=hyp(tx,ty)||1,k=Math.min(1,dt*7),ux=go?tx/d*sp:0,uy=go?ty/d*sp*.85:0;p.vx+=(ux-p.vx)*k;p.vy+=(uy-p.vy)*k;
    // shove apart
    let sx=0,sy=0;const hx=p.x/HS|0,hy=p.y/HS|0;for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const a=hash.get((hy+j)*HW+hx+i);if(a)for(const q of a)if(q!==p&&!q.skate){const ex=p.x-q.x,ey=(p.y-q.y)*1.5,dd=ex*ex+ey*ey;if(dd<100&&dd>.01){const m=(10-Math.sqrt(dd))*.9;sx+=ex/10*m;sy+=ey/10*m}}}
    const mx=(p.vx+clamp(sx*3,-16,16))*dt,my=(p.vy+clamp(sy*3,-16,16))*dt;let moved=0;
    if(w.free(p.x+mx,p.y)){p.x+=mx;moved+=Math.abs(mx)}if(w.free(p.x,p.y+my)){p.y+=my;moved+=Math.abs(my)}
    if(go){if(moved<sp*dt*.25){if((p.stuck+=dt)>1.6&&!p.lead){newGoal(w,p)}else if(p.lead&&p.stuck>3){p.lead=null}}else p.stuck=0;p.st==='idle'&&p.lead&&(p.st='walk');
      p.ph+=dt*sp/5.2;if(p.a){if(Math.abs(p.vx)>2)p.dir=p.vx>0?2:3}else if(Math.abs(p.vx)>Math.abs(p.vy)*1.15)p.dir=p.vx>0?2:3;else if(Math.abs(p.vy)>2)p.dir=p.vy>0?0:1}
  }
  if(!quiet)chaos(w,dt);
  for(const f of w.fx)f.t+=dt;w.fx=w.fx.filter(f=>!f.done&&(f.loop||f.t*FX[f.k].fps<FX[f.k].n));
}
const N8=[[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[1,-1],[-1,1],[1,1]];

/* ---------- drawing ---------- */
const shadow=mk(18,7);{const g=shadow.getContext('2d');g.fillStyle='rgba(24,14,40,.34)';[[5,8],[2,14],[0,18],[0,18],[0,18],[2,14],[5,8]].forEach(([x,w],y)=>g.fillRect(x,y,w,1))}
let off={x:0,y:0,w:0,h:0},iris=null;
let mild=false;try{mild=localStorage.getItem('benny-chaos')==='mild'}catch(e){}
function drawGL(w,dt){const z=cam.z,vw=Math.ceil(cw/z)+2,vh=Math.ceil(ch/z)+2,lx=cam.x-cw/z/2,ly=cam.y-ch/z/2,ox=Math.floor(lx),oy=Math.floor(ly),s=z*dpr;off={x:lx,y:ly};
  const r=GLR.render(w,{ox,oy,vw,vh,s,dx:Math.round((ox-lx)*s),dy:Math.round((oy-ly)*s),pw:cv.width,ph:cv.height,dt,cam,iris,pose,es:isWide()?2:1,blur:mode==='play'&&!calm});if(!r){useGL=false;glc.hidden=true}return r}
function setLook(c){classic=c;try{localStorage.setItem('benny-look',c?'classic':'new')}catch(e){}useGL=!c&&GLR.ok;glc.hidden=!useGL}
function fxDraw(k,t,x,y){if(t<0)return;const f=FX[k],n=(t*f.fps|0)%f.n;b.drawImage(img['fx_'+k],n%f.c*f.w,(n/f.c|0)*f.h,f.w,f.h,Math.round(x-f.px),Math.round(y-f.py),f.w,f.h)}
function pose(w,p){ // which cell of the sheet, and how far off the ground
  const up=p.up||0;
  if(p.a){const mv=p.run||p.fl>0||(p.st==='walk'&&!(p.hold>0)&&!w.dance),fr=mv?(p.ph*1.4|0)&1:w.dance?(w.t*5|0)&1:0;return{fr,lift:up+(w.dance&&fr?3:0)}}
  if(p.party)return{col:[0,6,0,6][0]+9+((p.ph*.5|0)&1),lift:Math.abs(Math.sin(p.ph*.8))*6|0};
  if(up)return{col:9+((w.t*7|0)&1),lift:up};
  if(p.fl>0)return{col:9+((p.ph|0)&1),lift:Math.abs(Math.sin(p.ph))*5|0};
  if(p.cheer)return{col:9+((w.t*6|0)&1),lift:0};
  if(w.dance&&!p.skate){if(p.benny)return{col:[0,6,3,11][(w.t*2.3|0)%4],lift:0};const f=(w.t*4|0)&1;return{col:9+f,lift:f?2:0}}
  const mv=!(p.hold>0)&&p.st==='walk'&&hyp(p.vx,p.vy)>3;return{col:[0,3,6,11][p.dir]+(p.skate?0:mv?[0,1,0,2][(p.ph|0)&3]:0),lift:p.skate?2:0}}
function propDraw(p,ox,oy){if(p.flip){b.save();b.translate(p.l-ox+p.w,p.t-oy);b.scale(-1,1);b.drawImage(img.props,p.sx,p.sy,p.w,p.h,0,0,p.w,p.h);b.restore()}else b.drawImage(img.props,p.sx,p.sy,p.w,p.h,p.l-ox,p.t-oy,p.w,p.h)}
function drawPerson(w,p,ox,oy){const x=Math.round(p.x)-ox,y=Math.round(p.y)-oy,q=pose(w,p);
  b.drawImage(shadow,x-9,y-4);
  if(p.a){const s=p.a[p.dir===3?'l':'r'][q.fr];b.drawImage(s,x-(s.width>>1),y-s.height+2-q.lift);return}
  if(p.skate){b.fillStyle='#221830';b.fillRect(x-10,y-1,20,3);b.fillStyle='#e8442e';b.fillRect(x-9,y-1,18,1);b.fillStyle='#f2f0e6';b.fillRect(x-7,y+2,3,2);b.fillRect(x+4,y+2,3,2)}
  b.drawImage(p.sh,q.col*CW,0,CW,CH,x-CX,y-FY-q.lift,CW,CH);
  if(p.balloon)b.drawImage(p.balloon,x+3+Math.round(Math.sin(w.t*1.4+p.bias)*2),y-p.h-(p.kite?40:22)-q.lift);
  if(p.umb)b.drawImage(p.umb,x-17,y-p.h-8-q.lift);
}

/* ---------- explosions and other distractions. Benny never notices any of it. ---------- */
const YELL=['WHOA!','What was THAT?!','My eyebrows!','AGAIN! AGAIN!','Was that the grill?','I’m fine! I’m FINE!','Not the churros!','Who brought fireworks?'];
function blast(w,x,y,big=1,noFx){if(!noFx)w.fx.push({k:'boom',x,y:y+4,t:.13});if(!noFx&&chance(.35))w.fx.push({k:'pow',x:x+rnd(-12,12),y:y-62,t:0});if(w.glows.length<7)w.glows.push({x,y,z:34,r:250*big,c:[3.0,1.6,.55],k:1.25,d:.9});
  if(!calm)shake=Math.max(shake,.55*big);const sx=(x-cam.x)*cam.z/(cw/2);Snd.boom(clamp(1.15-hyp(x-cam.x,y-cam.y)/700,.25,1),clamp(sx,-1,1));w.debris={x,y,n:46};
  let yell=0;for(const p of w.ppl){if(p.benny||p.skate||p.up||p.run||p.hold>5)continue;const d=hyp(p.x-x,(p.y-y)*1.3);if(d<165*big){if(chance(.45)&&emoRoom(w))emo(p,pick(PANIC),2);p.fl=rnd(1.1,2.3)*(1.25-d/(165*big)*.6);p.fx=x;p.fy=y;p.lead=null;if(yell<2&&d<110&&d>26&&chance(.12)&&!p.a){yell++;setTimeout(()=>mode==='play'&&say(p,pick(YELL),'',1.4),260+yell*300)}}}}
const seen=(x,y,m=20)=>Math.abs(x-cam.x)<cw/cam.z/2-m&&Math.abs(y-cam.y)<ch/cam.z/2-m;
function near1(w,f){let best=null,n=0;for(const p of w.ppl)if(f(p)&&Math.random()<1/++n)best=p;return best}
const EV={
  boom(w){shout(pick(['KABOOM!','WHO LIT THAT?!','THE GRILL!']));const s=safeSpot(w,70);w.ev.push({k:'fuse',x:s[0],y:s[1],t:0,n:2+(Math.random()*3|0)})},
  ufo(w){const n=1+(w.heat>.45?1:0)+(w.heat>.75?1:0);let ok=0;for(let i=0;i<n;i++){const p=near1(w,p=>plain(p)&&!p.lead&&seen(p.x,p.y,34)&&p.y>cam.y-8&&p.y<cam.y+ch/cam.z*.3&&!w.ev.some(e=>e.p===p));if(!p)break;ok=1;const o={c:w.sheets.ufo,x:p.x-420,y:p.y,h:150,em:.18};w.sky.push(o);w.ev.push({k:'ufo',o,p,t:-i*.5});p.hold=9}if(!ok)return EV.boom(w);shout(n>1?'THEY BROUGHT FRIENDS!':'ALIENS?!');Snd.tones([660,520,700,560,740,600,780,640],.16,.05,'sine')},
  arrow(w){let c=0;for(let i=0;i<1+w.heat*4;i++){const p=near1(w,p=>plain(p)&&seen(p.x,p.y+10,40)&&(p.look||chance(.1))&&!w.ev.some(e=>e.p===p));if(!p)break;c++;const a=pick(w.sheets.arrows),o={c:a[0],a,x:p.x,y:p.y,h:46,em:.55};w.sky.push(o);w.ev.push({k:'arrow',o,p,t:-i*.25})}if(!c)return EV.boom(w);shout('THAT’S HIM! PROBABLY!');Snd.tones([880,1175,880,1175,880,1175],.11,.06)},
  plane(w){const c=pick(w.sheets.planes),y=clamp(cam.y+rnd(-60,90),200,H0),o={c,x:cam.x-cw/cam.z/2-c.width/2-20,y:y+110,h:150,em:.1};w.sky.push(o);w.ev.push({k:'plane',o,t:0,end:cam.x+cw/cam.z/2+c.width/2+60});Snd.tones(Array(22).fill(0).map((_,i)=>86+(i%2)*9),.12,.05,'sawtooth')},
  dogs(w){shout('WHO LET THESE OUT?!');herd(w,22,i=>({a:w.sheets.dogs[i===7?1:0],h:12,run:rnd(112,140)}),13,26);Snd.tones([420,520,400,540,430,560,410,520],.13,.07)},
  conga(w){const k=[0,1,2].filter(i=>!w.keys.includes(['hotdogsuit','chicken','astro'][i]))[0];shout(['HOT DOG PARADE!','CHICKEN CONGA!','SPACE CONGA!'][k]);herd(w,13,()=>({sh:w.sheets.conga[k].sh,p:w.sheets.conga[k].p,h:30,run:64,party:1}),20,2);Snd.tones([523,523,523,659,523,523,523,784],.15,.07)},
  food(w){const f=w.L.id==='grave'?'Pumpkin':pick(['Taco','Donut','Burger','Cake','Melon']);shout({Pumpkin:'PUMPKIN DROP!',Taco:'TACO METEOR!',Donut:'DONUTS FROM HEAVEN!',Burger:'BURGER INCOMING!',Cake:'WHO THREW A CAKE?!',Melon:'MELON DOWN!'}[f]);const n=2+Math.round(w.heat*4);for(let i=0;i<n;i++){const s=safeSpot(w,66),m=mover(w,f,s[0],s[1],{up:330});m.fd=0;w.ev.push({k:'food',m,t:-i*.42})}},
  chicken(w){const d=chance(.5)?1:-1,l=lane(w,70),m=mover(w,'Chicken',cam.x-d*(cw/cam.z/2+70),l,{flip:d<0});shout('CHICKENZILLA!');w.ev.push({k:'chicken',m,d,t:0,hop:0});Snd.tones([300,260,330,240,420,380],.14,.09)},
  chase(w){const d=chance(.5)?1:-1,l=lane(w,60),x=cam.x-d*(cw/cam.z/2+90),cars=['delivery','police','police','police','Garbage'].map((k,i)=>mover(w,k,x-d*i*112,l+(i%2)*16-6,{flip:d<0}));shout('STOP THAT TACO TRUCK!');w.ev.push({k:'train',cars,d,t:0,sp:235,cops:1});Snd.tones(Array(18).fill(0).map((_,i)=>i%2?740:988),.2,.05,'triangle')},
  pirates(w){const o=mover(w,'Ship',cam.x-cw/cam.z/2-120,clamp(cam.y+rnd(60,150),260,H0),{up:150},w.sky);shout('SKY PIRATES!');w.ev.push({k:'pirates',m:o,t:0,shot:1.1,end:cam.x+cw/cam.z/2+150});Snd.tones([196,247,294,392,294,392],.17,.07)},
  tornado(w){const s=safeSpot(w,90),f={k:'tornado',x:s[0],y:s[1],t:0,loop:1};w.fx.push(f);shout('IS THAT A TORNADO?!');w.ev.push({k:'tornado',f,t:0,got:[],a:rnd(0,6)});Snd.tones(Array(26).fill(0).map((_,i)=>90+Math.sin(i*.7)*30),.18,.06,'sawtooth')},
  hole(w){const s=safeSpot(w,110),f={k:'hole',x:s[0],y:s[1],t:0,loop:1};w.fx.push(f);shout('WHO OPENED THAT?!');w.ev.push({k:'hole',f,x:s[0],y:s[1],t:0});Snd.tones([220,196,174,155,138,123,110,98],.32,.08,'sine')},
  rise(w){const G=w.props.filter(p=>p.k==='gMound'&&seen(p.x,p.y,20)&&hyp(p.x-w.benny.x,p.y-w.benny.y)>50).sort(()=>Math.random()-.5).slice(0,8+w.heat*8|0);if(G.length<3)return EV.boom(w);shout(pick(['THE DEAD WANT TO DANCE!','WHO WOKE THEM UP?!']));at('bell',cam.x,cam.y,.8);w.ev.push({k:'rise',t:0,G,b:[]})},
  ghosts(w){shout('GHOSTS! REAL ONES!');const d=chance(.5)?1:-1;for(let i=0;i<5+w.heat*5;i++){const y=clamp(cam.y+rnd(-.36,.42)*ch/cam.z,TOP[w.L.id]+40,H0-20),o=mover(w,'gGhost',cam.x-d*(cw/cam.z/2+40+i*46),y,{up:40+rnd(0,40),flip:d<0,em:.38},w.sky);w.ev.push({k:'ghost',o,d,t:0,y,v:rnd(105,150),ph:rnd(0,6)})}Snd.tones([880,830,784,740,698,740,784,830],.24,.05,'sine')},
  zap(w){shout(pick(['ZEUS IS MAD!','OW! AGAIN?!']));for(let i=0;i<3+w.heat*3;i++){const s=safeSpot(w,60);w.ev.push({k:'zap',x:s[0],y:s[1],t:-i*.55})}}
};
const MIX={grave:['rise','ghosts','food','boom','zap','rise','ufo','ghosts','arrow','tornado','hole','conga'],swap:['boom','food','arrow','dogs','plane','chicken','conga','ufo','chase','tornado'],beach:['plane','ufo','pirates','food','dogs','arrow','chicken','tornado','boom'],arcade:['boom','hole','arrow','dogs','conga','food','zap','chicken'],fair:['boom','ufo','chicken','food','arrow','pirates','conga','hole'],rain:['zap','ufo','chase','tornado','boom','conga','arrow','food'],finale:['pirates','food','chicken','ufo','hole','conga','chase','tornado','plane','zap','arrow']};
const plain=p=>!p.tgt&&!p.a&&!p.skate&&!p.run&&!p.up&&!(p.fl>0);
const quietPick=w=>({x:w.benny.x,y:w.benny.y});
function safeSpot(w,d){let x,y,k=0;do{const c=pick(w.open);x=c%GW*C+4;y=(c/GW|0)*C+4}while(++k<80&&!(seen(x,y,34)&&hyp(x-w.benny.x,y-w.benny.y)>d));return[x,y]}
function lane(w,d){let best=cam.y,bs=1e9;for(let i=0;i<16;i++){const y=clamp(cam.y+rnd(-ch/cam.z*.3,ch/cam.z*.34),TOP[w.L.id]+50,H0-20);let s=Math.abs(y-w.benny.y)<d?60:0;for(let x=Math.max(0,cam.x-cw/cam.z/2);x<Math.min(W0,cam.x+cw/cam.z/2);x+=C)for(const o of[0,-10])s+=w.bl[((y+o)/C|0)*GW+(x/C|0)]?1:0;if(s<bs){bs=s;best=y}}return best}
function mover(w,k,x,y,o={},to=w.mov){const p=PROPS[k],m=Object.assign({k,x,y,up:0,w:p.w,h:p.h,sx:p.x,sy:p.y,fw:p.w*.7,fd:6,mv:1},o);m.f=Math.min(p.f,p.h);place(m);to.push(m);return m}
function place(m){m.l=Math.round(m.x-m.w/2);m.t=Math.round(m.y-m.f-m.up)}
function herd(w,n,f,gap,spread){const y=lane(w,20),d=chance(.5)?1:-1,x=cam.x-d*(cw/cam.z/2+16);for(let i=0;i<n;i++){const o=f(i);w.ppl.push(Object.assign({x:x-d*i*gap,y:y+rnd(-spread,spread),vx:0,vy:0,dir:d>0?2:3,ph:o.party?i:rnd(0,4),st:'walk',t:0,sp:0,bias:0,stray:1},o,{run:d*o.run}))}w.ev.push({k:'herd',t:0,d:o=>o.stray})}
// little icons over heads. Benny never gets one: he never notices anything.
const PANIC=['exclamation','exclamation','exclamations','drops','alert'];
function emo(p,k,t=1.7){if(!p||p.benny||p.stray||p.up&&k!=='exclamations'&&k!=='swirl')return;p.em={k:EMO[k],t,T:t}}
const emoRoom=w=>{let n=0;for(const p of w.ppl)if(p.em)n++;return n<(isWide()?36:26)};
function mood(w,dt){if(chance(dt*(isWide()?1.1:.6))){const p=near1(w,p=>!p.benny&&!p.tgt&&!p.stray&&!p.skate&&!p.em&&seen(p.x,p.y,10));if(p)emo(p,pick(p.st==='idle'?['music','laugh','heart','dots3','cash','question','idea','sleeps']:['music','question','star','faceHappy']),2.1)}}
let shT=0;function shout(t){const e=$('shout');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');shT=1.5}
const scare=(w,x,y,r,t=1)=>{for(const p of w.ppl)if(!p.benny&&!p.skate&&!p.up&&!p.run&&!(p.fl>.3)&&!(p.hold>5)&&hyp(p.x-x,(p.y-y)*1.4)<r){if(!p.em&&chance(.4)&&emoRoom(w))emo(p,pick(PANIC));p.fl=t*rnd(.8,1.2);p.fx=x;p.fy=y+rnd(-6,6);p.lead=null}};
const at=(n,x,y,v=.9,rate=1)=>Snd.play(n,{v:v*clamp(1.1-hyp(x-cam.x,y-cam.y)/900,.2,1),pan:clamp((x-cam.x)*cam.z/(cw/2),-1,1)*.8,rate});
const thud=(s,x,y)=>{at('thud',x,y,1);if(!calm)shake=Math.max(shake,s);Snd.boom(clamp(.75-hyp(x-cam.x,y-cam.y)/900,.12,.7),clamp((x-cam.x)*cam.z/(cw/2),-1,1))};
function land(w,p,x,y){if(!w.free(x,y)){const c=w.open.reduce((a,c)=>{const d=hyp(c%GW*C+4-x,(c/GW|0)*C+4-y);return d<a[0]?[d,c]:a},[1e9,0])[1];x=c%GW*C+4;y=(c/GW|0)*C+4}p.x=x;p.y=y;p.up=0;p.hold=.6;p.st='idle';p.t=1}
function flock(w,n,kind){const d=chance(.5)?1:-1,y=clamp(cam.y+rnd(-.2,.4)*ch/cam.z,TOP[w.L.id],H0),F=w.sheets.fly[kind][d>0?0:1];for(let i=0;i<n;i++)w.sky.push({c:F[0],fly:{F,v:d*rnd(70,96),d,ph:rnd(0,6),y:y+rnd(-50,50)},x:cam.x-d*(cw/cam.z/2+20+i*rnd(12,30)),y,h:120+rnd(0,40),em:kind?.1:0})}
function weather(w,dt){const L=w.L,k={grave:0,beach:1,finale:1}[L.id];
  if(k!==undefined&&(w.flT=(w.flT??rnd(2,6))-dt)<=0){w.flT=rnd(9,16);flock(w,k?5+Math.random()*4|0:8+Math.random()*8|0,k)}
  for(const o of w.sky)if(o.fly){const f=o.fly;f.ph+=dt*(f.F[0].width?9:9);o.x+=f.v*dt;o.y=f.y+Math.sin(f.ph*.5)*8;o.c=f.F[(f.ph|0)&1];if((o.x-W0/2)*f.d>W0/2+260||(o.x-cam.x)*f.d>cw/cam.z/2+300)o.done=1}
  // the fog bank: rolls across, thins out, comes back from the other side
  if(L.bank){const b=w.bank||(w.bank={t:-7,d:chance(.5)?1:-1});b.t+=dt;const T=19,u=b.t/T;if(u>1){b.t=-rnd(6,11);b.d*=-1}else if(u>0){const hw=W0*.30;w.bankS=[b.d>0?-hw+(W0+hw*2)*u:W0+hw-(W0+hw*2)*u,hw,.84*Math.min(1,u*6,(1-u)*6)]}else w.bankS=null}
  if(L.bolts){w.bolt-=dt;if(w.bolt<=0){w.bolt=mild?rnd(24,36):rnd(13,22);w.flash=1;setTimeout(()=>mode==='play'&&Snd.play('thunder',{v:.5,rate:.85}),650)}}}
function chaos(w,dt){
  weather(w,dt);if(!w.dance)mood(w,dt);
  w.heat=S.endless?Math.min(1,.15+S.found*.12+w.t*.004):clamp(1-S.left/w.L.time,0,1);
  if(mild)w.heat*=.25;
  if(!S.endless&&!w.total&&S.left<25&&!mild){w.total=1;shout('TOTAL CHAOS!');w.evT=1.2}
  w.evT-=dt;if(w.evT<=0&&!w.dance){const dogsy=w.keys.some(k=>['wiener','bennydog','job:pups'].includes(k));const m=MIX[w.L.id].filter(k=>!w.last.includes(k)&&!(dogsy&&k==='dogs')&&!(mild&&['zap','hole','boom'].includes(k)));const k=pick(m);w.last.push(k);if(w.last.length>4)w.last.shift();w.evT=mild?rnd(12,18):w.total?rnd(1.8,2.8):rnd(5.2,7.4)*(1-w.heat*.5);EV[k](w)}
  const dodge=(m,r)=>scare(w,m.x,m.y,r,.7);
  for(const e of w.ev){e.t+=dt;if(e.t<0)continue;
    if(e.k==='fuse'){if(!e.said){e.said=1;Snd.tones([1200,1500,1800,2100],.13,.05);w.glows.push({x:e.x,y:e.y,z:8,r:60,c:[3,1.6,.4],k:1.2,d:.75,b:1})}if(e.t>.75){blast(w,e.x,e.y,e.big||1);e.n--;if(e.n>0){e.t=.32;let k=0,x,y;do{x=e.x+rnd(-95,95);y=e.y+rnd(-75,75)}while(++k<20&&(!w.free(x,y)||hyp(x-w.benny.x,y-w.benny.y)<55));e.x=x;e.y=y}else e.done=1}}
    if(e.k==='ufo'){const{o,p}=e;if(e.t<1.3){const u=1-(1-e.t/1.3)**3;o.x=p.x-420*(1-u)}else if(e.t<5.2){o.x=p.x+Math.sin(e.t*2)*3;o.h=150+Math.sin(e.t*3)*4;const u=clamp((e.t-1.6)/1.6,0,1);p.up=e.t>1.6?1+u*82+Math.sin(e.t*5)*3:0;if(!e.said&&e.t>2){e.said=1;emo(p,'exclamations',3);say(p,pick(['NOT AGAIN','Tell my dog I love him','Finally!','I left the stove on!','Can I bring a snack?']),'',2)}e.beam=1}
      else if(e.t<5.9){p.up=Math.max(0,p.up-dt*190);e.beam=0}else if(!e.dr){e.dr=1;p.up=0;p.hold=1.4;at('whump',p.x,p.y,.8);w.fx.push({k:'poof',x:p.x,y:p.y,t:0});thud(.12,p.x,p.y);say(p,pick(['…five stars.','They had snacks!','Legroom: great.']),'',1.3)}else{o.x+=dt*620;o.h+=dt*60;if(e.t>8)e.done=o.done=1}}
    if(e.k==='arrow'){const{o,p}=e;o.x=p.x;o.y=p.y;o.h=p.h+14+Math.abs(Math.sin(e.t*6))*12+(p.up||0);o.c=o.a[(e.t*4|0)&1];if(e.t>4.4)e.done=o.done=1}
    if(e.k==='plane'){e.o.x+=dt*118;e.o.h=150+Math.sin(e.t*2)*5;if(e.o.x>e.end+260||e.t>16)e.done=e.o.done=1}
    if(e.k==='herd'&&(e.t>22||(e.t>3&&!w.ppl.some(p=>p.stray&&p.x*Math.sign(p.run)<(p.run>0?W0+20:20)))))e.done=1;
    if(e.k==='food'){const m=e.m;if(!e.hit){m.up=Math.max(0,330-430*e.t*e.t);if(m.up<=0){e.hit=e.t;m.fd=10;w.fx.push({k:'slam',x:m.x,y:m.y+4,t:.1});blast(w,m.x,m.y,.6,1);at(m.k==='Melon'||m.k==='Pumpkin'?'thud':'whump',m.x,m.y,1,.72);const q=near1(w,p=>plain(p)&&hyp(p.x-m.x,p.y-m.y)<130);if(m.k!=='Pumpkin')setTimeout(()=>{for(let i=0;i<4;i++)emo(near1(w,p=>plain(p)&&!p.em&&hyp(p.x-m.x,p.y-m.y)<150),'heart')},900);setTimeout(()=>q&&mode==='play'&&say(q,pick(['Free food!','Is it still hot?','Five-second rule!','I ordered that!']),'',1.5),700)}}
      else{const u=e.t-e.hit;m.up=u<.5?Math.abs(Math.sin(u*12.5))*14*(1-u*2):0;if(u>4){w.fx.push({k:'poof',x:m.x,y:m.y,t:0});e.done=m.done=1}}place(m)}
    if(e.k==='chicken'){const m=e.m,ph=(e.t*1.35)%1,n=e.t*1.35|0;m.up=Math.sin(ph*Math.PI)*46;m.x+=e.d*dt*92;if(n>e.hop){e.hop=n;thud(.2,m.x,m.y);w.debris={x:m.x,y:m.y,n:14,dust:1};scare(w,m.x,m.y,88);if(n%3===0)w.ev.push({k:'fuse',x:m.x-e.d*46,y:m.y+3,t:-.5,n:1,big:.8});if(n===2)say({x:m.x,y:m.y,h:96},'BAWK.','',1.2)}place(m);if(e.t>16||(m.x-cam.x)*e.d>cw/cam.z/2+160)e.done=m.done=1}
    if(e.k==='train'){let far=true;for(const m of e.cars){m.x+=e.d*e.sp*dt;m.up=(e.t*22+m.x*.05|0)%4===0?1:0;place(m);if((m.x-cam.x)*e.d<cw/cam.z/2+120)far=false}dodge({x:e.cars[0].x+e.d*50,y:e.cars[0].y},82);e.cars.forEach((m,i)=>i%2&&dodge(m,46));
      if(chance(dt*16)){const m=e.cars[0];w.puff={x:m.x+(e.cops?-46:34)*e.d,y:m.y,h:e.cops?6:70}}if(!e.sh||e.t-e.sh>.24){e.sh=e.t;if(!calm)shake=Math.max(shake,.06);if(chance(.3))at('clang',e.cars[0].x,e.cars[0].y,.35,rnd(.8,1.2))}if(far&&e.t>1.5){e.done=1;e.cars.forEach(m=>m.done=1)}}
    if(e.k==='pirates'){const m=e.m;m.x+=dt*78;m.up=150+Math.sin(e.t*1.7)*7;place(m);if(e.t>e.shot&&seen(m.x,m.y,10)){e.shot=e.t+rnd(.7,1.15);const x=m.x+rnd(-70,70),y=m.y+rnd(-50,40);if(hyp(x-w.benny.x,y-w.benny.y)>60)w.ev.push({k:'fuse',x,y,t:.2,n:1})}if(!e.said&&e.t>2.2){e.said=1;say({get x(){return m.x},get y(){return m.y-m.up},h:80},pick(['ARRR, WRONG ADDRESS!','SURRENDER THE CHURROS!']),'',2.2)}if(m.x>e.end||e.t>18)e.done=m.done=1}
    if(e.k==='tornado'){const f=e.f;f.x=clamp(f.x+Math.cos(e.a+e.t*.5)*46*dt,60,W0-60);f.y=clamp(f.y+Math.sin(e.a*1.3+e.t*.7)*26*dt,TOP[w.L.id]+70,H0-30);if(e.t<4.6&&e.got.length<14)for(const p of w.ppl)if(plain(p)&&hyp(p.x-f.x,(p.y-f.y)*1.4)<58&&e.got.length<14){e.got.push(p);p.up=1;p.tA=rnd(0,6);p.tH=22+e.got.length*7;emo(p,'swirl',4);if(e.got.length===2)say(p,'WHEEEEE!','',1.6)}
      if(e.t<4)for(const p of w.ppl)if(plain(p)){const d=hyp(p.x-f.x,p.y-f.y);if(d<120&&d>50&&chance(dt*2)){p.fl=.4;p.fx=p.x*2-f.x;p.fy=p.y*2-f.y}}
      for(const p of w.ppl)if(!p.benny&&plain(p)&&hyp(p.x-f.x,p.y-f.y)>120&&hyp(p.x-f.x,p.y-f.y)<170&&chance(dt*3)){p.fl=.9;p.fx=f.x;p.fy=f.y}for(const p of e.got)if(p.up){p.tA+=dt*(7-p.tH*.03);const r=12+p.tH*.34;p.x=f.x+Math.cos(p.tA)*r;p.y=f.y+Math.sin(p.tA)*r*.4+2;p.up+=(p.tH-p.up)*Math.min(1,dt*3);p.hold=1}
      if(chance(dt*30))w.puff={x:f.x+rnd(-30,30),y:f.y+rnd(-8,8),h:3};if(e.t>5.6){for(const p of e.got){const a=rnd(0,6.28),r=rnd(30,95);land(w,p,clamp(f.x+Math.cos(a)*r,20,W0-20),clamp(f.y+Math.sin(a)*r*.7,TOP[w.L.id]+10,H0-14));w.fx.push({k:'poof',x:p.x,y:p.y,t:rnd(-.3,0)})}f.done=1;e.done=1}}
    if(e.k==='hole'){w.glows=w.glows.filter(g=>!g.hole);if(e.t<3.4){w.glows.push({x:e.x,y:e.y,z:30,r:210,c:[1.3,.5,2.6],k:.9,d:.4,hole:1});for(const p of w.ppl)if(plain(p)||(p.fl>0&&p.pull)){const d=hyp(p.x-e.x,p.y-e.y);if(d<170&&d>16&&!p.tgt&&!p.skate&&!p.a){p.fl=.3;p.pull=1;p.fx=p.x*2-e.x;p.fy=p.y*2-e.y}}}else{for(const p of w.ppl)p.pull=0;e.f.done=1;e.done=1;blast(w,e.x,e.y,1.2);shout('…AND IT’S GONE.')}}
    if(e.k==='zap'){if(!e.said){e.said=1;w.fx.push({k:'zap',x:e.x,y:e.y,t:.9})}if(e.t>.45&&!e.hit){e.hit=1;w.glows.push({x:e.x,y:e.y,z:70,r:330,c:[1.3,1.7,3],k:1.5,d:.55});thud(.25,e.x,e.y);scare(w,e.x,e.y,105,1.2)}if(e.t>1.2)e.done=1}}
  for(const e of w.ev){
    if(e.k==='rise'){while(e.G.length&&e.t>.5+e.b.length*.13){const g=e.G.pop(),p={x:g.x,y:g.y+2,vx:0,vy:0,dir:0,ph:0,st:'idle',t:0,sp:0,h:30,bias:rnd(0,6),sh:w.sheets.rise.sh,p:w.sheets.rise.p,stray:1,party:1,hold:99,born:e.t};w.ppl.push(p);e.b.push(p);w.fx.push({k:'poof',x:p.x,y:p.y,t:0});w.debris={x:p.x,y:p.y,n:10,dust:1};at(e.b.length%2?'stone':'wood',p.x,p.y,.7,rnd(.8,1.15));scare(w,p.x,p.y,74,1.1)}
      if(e.t>6.4&&!e.end){e.end=1;for(const p of e.b){p.gone=1;w.fx.push({k:'poof',x:p.x,y:p.y,t:rnd(-.25,0)})}at('stone',cam.x,cam.y,.8,.8)}if(e.t>7)e.done=1}
    if(e.k==='ghost'){const o=e.o;o.x+=e.d*e.v*dt;o.y=e.y+Math.sin(e.t*2.2+e.ph)*16;o.up=54+Math.sin(e.t*3.1+e.ph)*20;o.vx=e.d*e.v;place(o);if(chance(dt*5))scare(w,o.x,o.y,52,.8);if((o.x-cam.x)*e.d>cw/cam.z/2+80&&e.t>2)e.done=o.done=1}}
  w.beams=w.ev.filter(e=>e.k==='ufo'&&e.beam&&!e.done).map(e=>({x:e.p.x,y:e.p.y}));
  w.ev=w.ev.filter(e=>!e.done);w.sky=w.sky.filter(o=>!o.done);w.mov=w.mov.filter(o=>!o.done);w.ppl=w.ppl.filter(p=>!p.gone);if(!w.ev.some(e=>e.k==='herd'||e.k==='rise'))w.ppl=w.ppl.filter(p=>!p.stray);
  for(const g of w.glows)g.d-=dt;w.glows=w.glows.filter(g=>g.d>0)}
function cracker(){if(S.booms<1||mode!=='play')return;S.booms--;tray();const w=W;let x=cam.x,y=cam.y+10;if(!w.free(x,y)){const c=w.open.reduce((a,c)=>{const d=hyp(c%GW*C-x,(c/GW|0)*C-y);return d<a[0]?[d,c]:a},[1e9,0])[1];x=c%GW*C+4;y=(c/GW|0)*C+4}w.ev.push({k:'fuse',x,y,t:0,n:2})}

function draw(dt=.016){
  const w=W;if(!w)return;if(useGL&&drawGL(w,dt))return;const z=cam.z,vw=Math.ceil(cw/z)+2,vh=Math.ceil(ch/z)+2;
  const lx=cam.x-cw/z/2,ly=cam.y-ch/z/2,ox=Math.floor(lx),oy=Math.floor(ly);off={x:lx,y:ly};
  if(buf.width<vw||buf.height<vh){buf.width=Math.max(buf.width,vw);buf.height=Math.max(buf.height,vh);b=buf.getContext('2d',{alpha:false});b.imageSmoothingEnabled=false}
  b.fillStyle='#171420';b.fillRect(0,0,vw,vh);b.drawImage(w.ground,w.box.x0-ox,w.box.y0-oy);
  if(w.L.sea)sea(w,ox,oy,vw);
  if(w.L.floor){const[fx,fy,nx,ny,s]=w.L.floor,k=w.t*(w.dance?4:1.2)|0;const c=['#ff5fa2','#28d0d8','#ffd21f','#7be04a','#9a6bff'];for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){b.fillStyle='#221830';b.fillRect(fx+i*s-ox,fy+j*s-oy,s,s);b.fillStyle=c[(i*3+j*5+k*(1+(i+j)%2))%5];b.globalAlpha=(i+j+k)%2?1:.55;b.fillRect(fx+i*s+1-ox,fy+j*s+1-oy,s-2,s-2);b.globalAlpha=1}}
  const list=[];
  for(const p of w.props)if(p.l<ox+vw&&p.l+p.w>ox&&p.t<oy+vh&&p.t+p.h>oy){if(p.flat)b.drawImage(img.props,p.sx,p.sy,p.w,p.h,p.l-ox,p.t-oy,p.w,p.h);else list.push(p)}
  // soft ground shade under props
  b.fillStyle='rgba(24,14,40,.22)';for(const p of list)if(p.fd&&p.k!=='fountain')b.fillRect(Math.round(p.x-p.fw/2)-2-ox,Math.round(p.y)-3-oy,p.fw+7,5);
  list.push(...w.mov);for(const p of w.ppl)if(p.x>ox-24&&p.x<ox+vw+24&&p.y>oy-6&&p.y<oy+vh+62)list.push(p);
  list.sort((a,c)=>a.y-c.y);
  for(const p of list){if(!p.k)drawPerson(w,p,ox,oy);else if(p.k==='tube'){const F=w.sheets.tubes[p.c],f=(w.t*11+p.ph|0)%F.N;b.drawImage(F.a,f*F.w,0,F.w,F.h,p.l-ox,p.t-oy,F.w,F.h)}else if(p.k==='ferris'){const F=w.ferris,f=(w.t*7|0)%F.N;b.drawImage(F.a,f*F.w,0,F.w,F.h,p.l-ox,p.t-oy,F.w,F.h)}
    else{propDraw(p,ox,oy);if(p.jet)jet(w,p.x-ox,p.t+24-oy)}}
  if(w.L.bunting)for(const s of w.L.bunting)rope(w,s,ox,oy,vw,vh,0);
  if(w.light){b.globalCompositeOperation='multiply';b.globalAlpha=1-(calm?w.flash*.5:w.flash)*.85;b.drawImage(w.light,-ox,-oy,W0,H0);b.fillStyle=`rgb(${w.L.light.amb})`;b.fillRect(0,0,vw,-oy);b.fillRect(0,H0-oy,vw,vh);b.fillRect(0,-oy,-ox,H0);b.fillRect(W0-ox,-oy,vw,H0);b.globalAlpha=1;b.globalCompositeOperation='source-over'}
  if(w.L.strings)for(const s of w.L.strings)rope(w,s,ox,oy,vw,vh,1);
  if(w.ferris)for(const p of w.props)if(p.k==='ferris'){const F=w.ferris,f=(w.t*7|0)%F.N;b.globalCompositeOperation='lighter';b.drawImage(F.l,f*F.w,0,F.w,F.h,p.l-ox,p.t-oy,F.w,F.h);b.globalCompositeOperation='source-over'}
  if(w.L.rain)rain(w,vw,vh,ox,oy);
  for(const f of w.fx){if(f.k==='firework')fxDraw(f.k,f.t,f.sx*vw,f.sy*vh);else fxDraw(f.k,f.t,f.x-ox,f.y-oy)}
  for(const B of w.beams){b.fillStyle='rgba(190,255,220,.3)';for(let i=0;i<130;i++){const h=3+(130-i)*.02+i*0,q=8+(130-i)*.17|0;b.fillRect(B.x-ox-q|0,B.y-oy-i|0,q*2,1)}}
  for(const o of w.sky)if(o.k)propDraw(o,ox,oy);else b.drawImage(o.c,Math.round(o.x-o.c.width/2)-ox,Math.round(o.y-o.h-o.c.height)-oy);
  if(w.bankS&&w.bankS[2]>0){const[x,hw,a]=w.bankS;for(let y=0;y<vh;y+=6){const e=Math.sin((y+oy)*.03+w.t)*26+Math.sin((y+oy)*.011-w.t*.4)*40;b.fillStyle=`rgba(120,150,146,${a*.32})`;b.fillRect(x-hw*.9+e-ox|0,y,hw*1.8,6);b.fillRect(x-hw*.62+e*.6-ox|0,y,hw*1.24,6);b.fillRect(x-hw*.4-e*.5-ox|0,y,hw*.8,6)}}
  const es=isWide()?2:1;for(const p of w.ppl)if(p.em)b.drawImage(img.emotes,p.em.k*18,0,18,18,Math.round(p.x)-ox-9*es,Math.round(p.y)-oy-p.h-(p.umb?10:0)-4-18*es-pose(w,p).lift,18*es,18*es);
  if(iris)drawIris(vw,vh,Math.round(iris.x)-ox,Math.round(iris.y)-oy,iris.r);
  ctx.imageSmoothingEnabled=false;const s=z*dpr;ctx.drawImage(buf,0,0,vw,vh,Math.round((ox-lx)*s),Math.round((oy-ly)*s),vw*s,vh*s);
}
function rope(w,[x0,y0,x1,y1],ox,oy,vw,vh,lit){if(Math.max(x0,x1)<ox||Math.min(x0,x1)>ox+vw||y0+30<oy||y0-40>oy+vh)return;const n=Math.abs(x1-x0)|0,Y=-46;
  for(let i=0;i<=n;i+=2){const u=i/n,x=x0+(x1-x0)*u-ox|0,y=y0+Y+Math.sin(u*Math.PI)*16-oy|0;b.fillStyle='#221830';b.fillRect(x,y,2,1);
    if(i%14===0){const c=['#ffe49a','#ff7fc0','#8fe8ff','#c8ff8a'],k=i/14|0;if(lit){const on=(k+(w.t*2|0))%3;b.fillStyle=c[k%4];b.globalAlpha=on?1:.45;b.fillRect(x-1,y+1,3,3);b.globalAlpha=.22;b.fillRect(x-3,y-1,7,7);b.globalAlpha=1}
      else{b.fillStyle='#221830';b.fillRect(x-3,y+1,8,3);b.fillRect(x-2,y+4,6,2);b.fillRect(x-1,y+6,4,2);b.fillStyle=['#e8442e','#ffc21f','#1f7fd6','#f2f0e6'][k%4];b.fillRect(x-2,y+1,6,2);b.fillRect(x-1,y+3,4,2);b.fillRect(x,y+5,2,2)}}}}
function sea(w,ox,oy,vw){if(oy>210)return;const t=w.t;for(let r=-15;r<13;r++){const y=8+r*14;b.fillStyle=r%3?'rgba(160,226,246,.5)':'rgba(255,255,255,.55)';const bw=w.box.x1-w.box.x0+60;for(let i=0;i<bw/52;i++){const x=((i*52+r*31+t*(5+(r+15)%4*3))%bw+bw)%bw+w.box.x0-30,l=8+((i*7+(r+15)*5)%14);b.fillRect(x-ox|0,y+Math.sin(t+i+r)*2-oy|0,l,1)}}
  for(let x=ox&~1;x<ox+vw;x+=2){const y=192+Math.sin(x*.03+t*.7)*4+Math.sin(x*.011-t*.5)*6|0;b.fillStyle='#49bbe2';b.fillRect(x-ox,180-oy,2,y-180);b.fillStyle='#ffffff';b.fillRect(x-ox,y-oy,2,3);b.fillStyle='#bfe9f4';b.fillRect(x-ox,y-2-oy,2,2)}}
function jet(w,x,y){for(let i=0;i<34;i++){const u=(w.t*.9+i/34)%1,a=i*2.399,sp=6+(i%5)*5;b.fillStyle=i%3?'#e8fbff':'#8fd8f0';b.fillRect(x+Math.cos(a)*sp*u*1.7|0,y+18-Math.sin(u*Math.PI)*(30+i%7*2)+Math.sin(a)*sp*u*.7|0,2,u<.5?3:2)}}
function rain(w,vw,vh,ox,oy){b.fillStyle='rgba(206,224,255,.62)';const t=w.t;for(let i=0;i<vw*vh/1500;i++){const x=((i*97.3+t*-70)%vw+vw)%vw,y=(i*61.7+t*(330+i%5*40))%vh;b.fillRect(x|0,y|0,1,6);b.fillRect((x|0)-1,(y|0)+5,1,3)}
  b.fillStyle='rgba(230,240,255,.8)';const k=t*8|0;for(let i=0;i<vw*vh/3600;i++){const h=(i*7919+k*104729)%99991,x=h%vw,y=(h*13)%vh;b.fillRect(x-2,y,1,1);b.fillRect(x+2,y,1,1);b.fillRect(x,y-1,1,1)}}
function drawIris(vw,vh,cx,cy,r){b.fillStyle='#171420';for(let y=0;y<vh;y++){const d=y-cy,s=r*r-d*d;if(s<=0)b.fillRect(0,y,vw,1);else{const q=Math.sqrt(s)|0;if(cx-q>0)b.fillRect(0,y,cx-q,1);if(cx+q<vw)b.fillRect(cx+q,y,vw-cx-q,1);
  b.fillStyle='rgba(23,20,32,.5)';if(y&1){b.fillRect(cx-q,y,4,1);b.fillRect(cx+q-4,y,4,1)}else{b.fillRect(cx-q,y,2,1);b.fillRect(cx+q-2,y,2,1)}b.fillStyle='#171420'}}}

/* ---------- camera and touch ---------- */
const MG=()=>XP?[XB[0],XB[1],0,0]:wantLand()?[4,4,RAIL(),RAIL()]:[70,112,0,0]; // room the controls take: top, bottom, left, right
const zFit=()=>{const m=MG();return Math.min((cw-m[2]-m[3])/W0,(ch-m[0]-m[1])/H0)},zClose=()=>Math.max(1.6*zFit(),Math.round((Math.min(cw,ch)<600?5/3:2)*dpr)/dpr),isWide=()=>cam.z<zFit()+(zClose()-zFit())*.35;
const snapZ=z=>z<zFit()*1.12?zFit():z*dpr<2.5?z:Math.round(z*dpr)/dpr;
const zMin=zFit,zMax=()=>Math.max(4,zClose()*1.5);
function clampCam(){const z=cam.z,hw=cw/z/2,hh=ch/z/2,[a,c,d,e]=MG().map(v=>v/z);cam.x=hw*2>=W0+d+e-1?W0/2+(e-d)/2:clamp(cam.x,hw-d,W0-hw+e);cam.y=hh*2>=H0+a+c-1?H0/2+(c-a)/2:clamp(cam.y,hh-a,H0-hh+c)}
let glide=null;function glideTo(z,x,y){glide={t:0,z0:cam.z,x0:cam.x,y0:cam.y,z,x,y};cam.vx=cam.vy=0}
function glideStep(dt){if(!glide)return;const g=glide;g.t+=dt;const u=calm?1:clamp(g.t/.34,0,1),e=1-(1-u)**3;cam.z=g.z0*Math.pow(g.z/g.z0,e);const k=g.z===g.z0?e:(1/g.z0-1/cam.z)/(1/g.z0-1/g.z);cam.x=g.x0+(g.x-g.x0)*k;cam.y=g.y0+(g.y-g.y0)*k;clampCam();if(u>=1){glide=null;zoomIcon()}}

const toggleZoom=()=>{if(mode!=='play')return;Snd.play('click',{v:.5});isWide()?glideTo(zClose(),cam.x,cam.y):glideTo(zFit(),W0/2,H0/2)};
let zi=null,taught=false;function zoomIcon(){const w=isWide();if(zi===w)return;if(zi===true&&!w&&!taught&&mode==='play'){taught=true;toast('Tap to grab. Double tap to zoom out.',2.8)}zi=w;const g=$('zoomic').getContext('2d');g.clearRect(0,0,12,12);const R=(x,y,a,b,c)=>{g.fillStyle=c;g.fillRect(x,y,a,b)};R(3,0,4,1,'#fff');R(3,9,4,1,'#fff');R(0,3,1,4,'#fff');R(9,3,1,4,'#fff');R(1,1,2,2,'#fff');R(7,1,2,2,'#fff');R(1,7,2,2,'#fff');R(7,7,2,2,'#fff');R(9,9,3,3,'#fff');R(3,4,4,2,'#ffd21f');if(w)R(4,3,2,4,'#ffd21f');$('bzoom').setAttribute('aria-label',w?'Zoom in':'See the whole map')}
let turnT=0;
function turned(){const w=W;if(!w||!['title','intro','play','pause'].includes(mode))return;const land=wantLand(),as=wantAspect(),want=land?Math.max(928,Math.min(1536,704*as)):720;if(w.land===land&&Math.abs(want-w.W0)<w.W0*.14)return;
  const n=build(w.i,Object.assign({},w.opt,{keys:w.keys}));n.t=0;n.total=w.total;n.evT=Math.max(2,w.evT);n.last=w.last;
  w.extras.forEach((e,k)=>{const q=n.extras[k];if(e.got)q.got=1;if(e.job){q.n=e.n;let c=e.got?99:e.n;for(const p of n.ppl)if(p.ms===q&&c-->0){p.got=1;p.balloon=null}}});
  for(const o of bubs)o.t=0;W=n;iris=null;glide=null;cam.z=mode==='title'||mode==='intro'?zClose():zFit();cam.x=W0/2;cam.y=H0/2;clampCam();zi=null;zoomIcon();if(!$('hud').hidden)tray();if(mode==='pause')draw(0)}
function resize(){clearTimeout(turnT);turnT=setTimeout(turned,220);dpr=Math.min(3,devicePixelRatio||1);cw=innerWidth;ch=innerHeight;XP=INX&&cw/ch>.8&&cw/ch<1.45&&Math.max(cw,ch)<=820;document.documentElement.classList.toggle('xp',XP);cv.width=cw*dpr;cv.height=ch*dpr;cam.z=clamp(cam.z,zMin(),zMax());clampCam();if(W&&W.box&&W.land===wantLand()){const v=viewBox(),b=W.box;if(v.x0<b.x0||v.y0<b.y0||v.x1>b.x1||v.y1>b.y1)skirt(W)}if(!$('board').hidden)paintBoard()}
const toW=(x,y)=>[cam.x+(x-cw/2)/cam.z,cam.y+(y-ch/2)/cam.z];
function zoomAt(z,x,y){const[a,c]=toW(x,y);cam.z=clamp(z,zMin(),zMax());cam.x=a-(x-cw/2)/cam.z;cam.y=c-(y-ch/2)/cam.z;clampCam()}
const pt=new Map();let pinch=0,tap=null;
// one tap grabs, two taps zoom back out: a grab waits DBL ms so the first half of a double tap never counts as a wrong guess
const DBL=260;let pend=null,zap=null;const near2=(o,e)=>hyp(e.clientX-o.x,e.clientY-o.y)<48;
function flushTap(){const p=pend;pend=null;if(!p)return;clearTimeout(p.id);if(p.w===W&&mode==='play')grab(p.hit)}
const zoomTap=(e,z,x,y,rate)=>{zap={x:e.clientX,y:e.clientY,t:performance.now()};Snd.play('open',{v:.4,rate});glideTo(z,x,y)};
cv.addEventListener('pointerdown',e=>{if(mode!=='play')return;const now=performance.now(),skip=!pt.size&&zap&&now-zap.t<DBL+40&&near2(zap,e);if(!skip)glide=null;let dbl=false;if(pend&&!pt.size){if(near2(pend,e)){clearTimeout(pend.id);dbl=true}else flushTap();if(mode!=='play')return}try{cv.setPointerCapture(e.pointerId)}catch(_){}pt.set(e.pointerId,{x:e.clientX,y:e.clientY});cam.vx=cam.vy=0;
  if(pt.size===1)tap={x:e.clientX,y:e.clientY,t:now,dbl,skip};else{tap=null;glide=null;const[a,c]=[...pt.values()];pinch=hyp(a.x-c.x,a.y-c.y)}});
cv.addEventListener('pointermove',e=>{const p=pt.get(e.pointerId);if(!p||mode!=='play')return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
  if(pt.size===1){if(tap&&hyp(e.clientX-tap.x,e.clientY-tap.y)>9){tap=null;glide=null}if(!tap){cam.x-=dx/cam.z;cam.y-=dy/cam.z;const n=performance.now(),k=Math.max(8,n-(p.t||n-16))/1000;cam.vx=cam.vx*.6-dx/cam.z/k*.4;cam.vy=cam.vy*.6-dy/cam.z/k*.4;p.t=n;clampCam()}else return}
  p.x=e.clientX;p.y=e.clientY;
  if(pt.size===2){const[a,c]=[...pt.values()],d=hyp(a.x-c.x,a.y-c.y);if(pinch>0)zoomAt(cam.z*d/pinch,(a.x+c.x)/2,(a.y+c.y)/2);pinch=d}});
const up=e=>{const p=pt.get(e.pointerId);if(!p)return;pt.delete(e.pointerId);if(pt.size===0){if(performance.now()-(p.t||0)>70)cam.vx=cam.vy=0;const z=snapZ(cam.z);if(Math.abs(z-cam.z)>.001)cam.z=clamp(z,zMin(),zMax());const ok=tap&&e.type==='pointerup'&&performance.now()-tap.t<600;
    if(ok&&tap.dbl){pend=null;zoomTap(e,zFit(),W0/2,H0/2,.8)}
    else if(pend)flushTap();
    else if(ok&&!tap.skip){const[x,y]=toW(e.clientX,e.clientY);if(isWide())zoomTap(e,zClose(),clamp(x,0,W0),clamp(y,0,H0),1);else{const hit=pickAt(x,y);if(hit&&!(hit.hold>.4))hit.hold=.4;pend={x:e.clientX,y:e.clientY,hit,w:W,id:setTimeout(flushTap,DBL)}}}
    tap=null;zoomIcon()}else tap=null};
cv.addEventListener('pointerup',up);cv.addEventListener('pointercancel',up);
addEventListener('wheel',e=>{if(mode!=='play')return;if(INX){if(e.deltaY>0&&cam.z<=zFit()*1.01)return;e.preventDefault()}glide=null;zoomAt(cam.z*Math.exp(-clamp(e.deltaY,-60,60)*.0045),e.clientX,e.clientY);cam.wt=.18;zoomIcon()},{passive:!INX});
const keys={};addEventListener('keydown',e=>{keys[e.key.toLowerCase()]=1;if(e.key==='Escape'||e.key==='p'){if(mode==='play')pause();else if(mode==='pause')resume()}if(e.key==='m'||e.key==='z')toggleZoom();if(e.key===' '&&mode==='play'){e.preventDefault();whistle()}});addEventListener('keyup',e=>keys[e.key.toLowerCase()]=0);addEventListener('blur',()=>{for(const k in keys)keys[k]=0;if(mode==='play'&&document.hidden)pause()});
document.addEventListener('visibilitychange',()=>{if(document.hidden&&mode==='play')pause()});

/* ---------- play ---------- */
const NOPE=['Do I know you?','Wrong guy.','Not Benny.','Personal space?','Uh, hi?','Who’s Benny?','I’m on break.','Try again, detective.','Sir, this is my hat.','Nope!'];
const NEAR=['I get that a lot.','We just have the same hat.','This? Got it on sale.','Benny who?','You’re the third one today.','It’s vintage, actually.'];
const CLONE=['I’m Benny! …No, I’m Kevin.','Two for ten bucks, man.','Close. Check the mustache.','Everyone’s Benny today.','Look at the fanny pack.','Wrong Benny.'];
const FOUNDX=['You found me!','Oh, hi!','Is this for TV?','Best day ever.'];
const bubs=[];
function say(p,text,cls='',dur=1.7){for(const o of bubs)if(o.p===p)o.t=0;const el=document.createElement('div');el.className='bub px '+cls;el.textContent=text;$('bubbles').append(el);bubs.push({p,el,t:dur,w:el.offsetWidth,h:el.offsetHeight})}
function placeBubs(dt){for(const o of bubs){o.t-=dt;if(o.p.x===undefined)continue;if(o.t<=0){o.el.remove();continue}const x=(o.p.x-off.x)*cam.z,y=(o.p.y-off.y-(o.p.a?14:o.p.h+(o.p.umb?10:5)))*cam.z;o.el.style.transform=`translate(${Math.round(clamp(x-o.w/2,MG()[2]+6,cw-o.w-6-MG()[3]))}px,${Math.round(Math.max(wantLand()?6:66,y-o.h-4))}px)`}
  for(let i=bubs.length;i--;)if(bubs[i].t<=0)bubs.splice(i,1)}
let toastT=0;function toast(s,d=1.8){const t=$('toast');t.textContent=s;t.classList.add('on');toastT=d}
const w_fx=(k,p)=>W.fx.push({k,x:p.x,y:p.y,t:0});
function pickAt(x,y){const m=5/cam.z;let hit=null,bd=1e9;
  for(const p of W.ppl){const hw=(p.a?11:10)+m,h=p.a?14:p.h;if(p.up)continue;if(Math.abs(p.x-x)<hw&&y>p.y-h-m-(p.skate?2:0)&&y<p.y+3+m){if(p.tgt&&!p.got){const d=Math.abs(p.x-x)*.35-1000;if(d<bd){bd=d;hit=p}}else{const d=Math.abs(p.x-x)-p.y*.15;if(d<bd){bd=d;hit=p}}}}
  return hit}
function grab(hit){if(!hit)return;
  if(hit.ms&&!hit.got){const m=hit.ms;hit.got=1;hit.hold=1.4;m.n++;say(hit,m.say[(m.n-1)%m.say.length],'',1.3);w_fx('poof',hit);if(hit.pop){hit.balloon=null;Snd.boom(.35)}if(m.n>=m.need){m.got=1;S.got.push(m.key);S.left+=8;Snd.play('extra',{v:.8});toast('Mission done! +8 seconds')}else{S.left+=2;Snd.play('step',{v:.8,rate:.92+m.n*.1});toast(m.n+' of '+m.need+', +2 seconds')}tray();return}
  if(hit.stray){say(hit,hit.a?'Arf!':pick(['Can’t stop!','Join the line!','Cha cha cha!']),'',.8);return}
  if(hit.benny)return caught();
  hit.hold=1.8;if(!hit.a)hit.dir=0;
  if(hit.tgt&&!hit.got){hit.got=1;hit.cheer=!hit.a;S.got.push(hit.key);S.left+=8;Snd.play('extra',{v:.8});say(hit,hit.a?({duck:'Quack.',penguin:'Honk.',hen:'Bok bok.',cat:'Meow. (No.)'}[hit.key]||'Arf!'):pick(FOUNDX));toast('+8 seconds');W.fx.push({k:'poof',x:hit.x,y:hit.y,t:0});setTimeout(()=>hit.cheer=0,1800);emo(hit,'heart',2.4);tray();return}
  if(hit.got){say(hit,'Still here!');return}
  emo(hit,pick(['anger','question','faceAngry']));
  S.miss++;S.left-=5;Snd.play('miss',{v:.7});Snd.play('v'+(1+Math.random()*4|0),{v:.7,rate:rnd(.8,1.4)});say(hit,pick(W.L.clones?CLONE:hit.look?NEAR:NOPE));toast('−5 seconds');shake=calm?0:.25}
let shake=0;
function whistle(){if(S.whistles<1||mode!=='play')return;S.whistles--;S.used++;Snd.whistle();const p=W.benny;setTimeout(()=>{if(mode!=='play')return;Snd.play('v2',{v:1,rate:.8});p.hold=1.6;p.dir=0;
    const x=(p.x-off.x)*cam.z,y=(p.y-off.y-14)*cam.z;W.fx.push({k:'excl',x:p.x,y:p.y-4,t:0});if(x>0&&x<cw&&y>50&&y<ch-60)say(p,'Huh?','b',1.6);else{const a=$('arrow'),an=Math.atan2(y-ch/2,x-cw/2);const dir=['→','↘','↓','↙','←','↖','↑','↗'][(Math.round(an/(Math.PI/4))+8)%8];a.textContent=dir[0]==='←'?dir+' Huh?':'Huh? '+dir;a.hidden=false;const k=Math.min((cw/2-(wantLand()?190:70))/Math.abs(Math.cos(an)||1e-6),(ch/2-(wantLand()?50:130))/Math.abs(Math.sin(an)||1e-6));a.style.transform=`translate(${cw/2+Math.cos(an)*k-52|0}px,${ch/2+Math.sin(an)*k-22|0}px)`;setTimeout(()=>a.hidden=true,2200)}},520);tray()}
const near=()=>{if(isWide())return 1;const p=W.benny,d=hyp(p.x-cam.x,(p.y-14-cam.y));return d<95?4:d<210?3:d<360?2:d<560?1:0};
let barsT=0;
function jingle(){const p=W.benny,d=hyp(p.x-cam.x,p.y-cam.y),n=near();Snd.jingle(isWide()?.6:clamp(1.05-d/720,.05,1)**1.4,clamp((p.x-cam.x)/(cw/cam.z/2+60),-1,1));const k=$('keys');k.classList.remove('ring');void k.offsetWidth;k.classList.add('ring');[...k.querySelectorAll('i')].forEach((e,i)=>e.classList.toggle('on',i<n));barsT=2.2}
let seq=null;
function caught(){mode='found';$('shout').classList.remove('on');W.mov=[];W.sky=[];W.ev=[];W.beams=[];W.glows=[];W.fx=[];W.bankS=null;W.bank=null;for(const q of W.ppl){q.up=0;q.fl=0;q.em=null}W.ppl=W.ppl.filter(q=>!q.stray);pt.clear();const p=W.benny;p.hold=99;p.dir=0;W.dance=0;for(const q of W.ppl)if(q!==p)q.hold=Math.max(q.hold||0,99);S.found++;$('hud').hidden=true;$('arrow').hidden=true;for(const o of bubs)o.t=0;Snd.duck(.1);Snd.play('win',{v:.9});
  iris={x:p.x,y:p.y-14,r:Math.max(cw,ch)/cam.z};seq={t:0,z0:cam.z,x0:cam.x,y0:cam.y,z1:3,said:0,r0:iris.r}}
function foundStep(dt){const p=W.benny,q=seq;q.t+=dt;const u=clamp(q.t/.7,0,1),e=1-(1-u)**3;cam.z=q.z0+(q.z1-q.z0)*e;cam.x=q.x0+(p.x-q.x0)*e;cam.y=q.y0+(p.y-14-q.y0)*e;iris.r=q.r0+(46-q.r0)*e;
  if(q.t>.7&&!q.said){q.said=1;p.cheer=1;W.fx.push({k:'confetti',x:p.x,y:p.y+6,t:0});say(p,S.endless?pick(['Oh. Hey.','You again?','I was coming right back.','One more thing, hold on.','Did you move the car?']):W.L.quip,'b',S.endless?1.5:3)}
  if(S.endless){if(q.t>2.1){iris.r=46*(1-clamp((q.t-2.1)/.3,0,1));if(q.t>2.45)nextEndless()}}
  else if(q.t>3.2){mode='result';showResult(true)}}
function timeUp(){mode='over';W.bankS=null;for(const q of W.ppl)q.em=null;Snd.play('lose',{v:.8});Snd.duck(.08);$('hud').hidden=true;$('arrow').hidden=true;for(const o of bubs)o.t=0;const p=W.benny;iris={x:p.x,y:p.y-14,r:400};seq={t:0,z0:cam.z,x0:cam.x,y0:cam.y,z1:Math.max(2,cam.z),r0:400};p.hold=99;p.dir=0}
function overStep(dt){const p=W.benny,q=seq;q.t+=dt;const u=clamp(q.t/.9,0,1),e=u*u*(3-2*u);cam.z=q.z0+(q.z1-q.z0)*e;cam.x=q.x0+(p.x-q.x0)*e;cam.y=q.y0+(p.y-14-q.y0)*e;iris.r=q.r0+(50-q.r0)*e;if(q.t>.95&&!q.said){q.said=1;say(p,'I was right here.','b',1.6)}if(q.t>2.4){mode='result';showResult(false)}}

/* ---------- screens ---------- */
const show=id=>{for(const s of['title','board','intro','result','pause','fxp'])$(s).hidden=s!==id};
function photo(c,p,z=2,face){const g=c.getContext('2d');g.clearRect(0,0,c.width,c.height);if(p.a){const s=p.a.r[0];g.drawImage(s,(c.width-s.width)>>1,(c.height-s.height)>>1);return}g.drawImage(p.sh,0,0,CW,CH,(c.width-CW)>>1,face?-(FY-p.h-9):c.height-CH+1,CW,CH);if(p.balloon)p.kite?g.drawImage(p.balloon,0,0,26,24,c.width-19,-1,18,17):g.drawImage(p.balloon,18,-3)}
function tray(){const t=$('tray');t.textContent='';const card=(p,cls,name)=>{const d=document.createElement('div');d.className='card px '+cls;d.title=name;const c=mk(27,27);photo(c,p,2,!p.a);d.append(c);t.append(d);return d};
  card(W.benny,'benny','Benny');for(const e of W.extras){const d=card(e,e.got?'got':'',e.extra);if(e.job&&!e.got){const n=document.createElement('i');n.textContent=e.n+'/'+e.need;d.append(n)}}
  const col=document.createElement('div');col.id='tools';const tool=(id,n,k,fn,tip)=>{const w=document.createElement('button');w.id=id;w.className='px';w.disabled=k<1;w.title=tip;w.innerHTML='<b>'+n+'</b><i>'+k+'</i>';w.onclick=fn;col.append(w)};
  tool('whistle','Whistle',S.whistles,whistle,'Benny answers back');tool('cracker','Boom',S.booms,cracker,'Everybody runs. Benny doesn’t notice.');t.append(col)}
const starPix=on=>{const c=mk(15,15),g=c.getContext('2d');['.......k.......','......kyk......','......kyk......','.....kyyyk.....','kkkkkkyyykkkkkk','kyyyyyyyyyyyyyk','.kyyyyyyyyyyyk.','..kyyyyyyyyyk..','...kyyyyyyyk...','...kyyyyyyyk...','..kyyyyyyyyyk..','..kyyyykyyyyk..','.kyyykk.kkyyyk.','.kykk.....kkyk.','.kk.........kk.'].forEach((r,y)=>[...r].forEach((q,x)=>{if(q!=='.'){g.fillStyle=q==='k'?'#171420':on?'#e8442e':'rgba(255,255,255,.6)';g.fillRect(x,y,1,1)}}));return c};
function intro(i){Snd.play('paper');mode='intro';S.i=i;S.endless=false;setup(build(i));const L=LEVELS[i],f=$('introf');f.style.setProperty('--paper',L.paper);
  f.innerHTML=`<h2>${L.name}</h2><div class="photo"><canvas width="64" height="52" class="ip"></canvas></div><p>${L.twist}</p><p class="fine"><b style="font-weight:400;text-decoration:underline">${L.clones?'Mustache. Tan shorts. Yellow fanny pack.':'Lime bucket hat. Purple windbreaker. Mustache.'}</b> More key bars means closer. When things blow up, Benny never notices.</p><p class="fine" style="margin-bottom:0">Side missions, +8 seconds each:</p><div class="ex"></div><button class="go px">Start looking</button><div class="alts" style="padding-bottom:14px"><button class="alt">All flyers</button></div>`;
  portrait(f.querySelector('.photo canvas'));const ex=f.querySelector('.ex');W.extras.forEach(e=>{const d=document.createElement('div'),c=mk(33,33);photo(c,e,2,!e.a);d.append(c,e.extra);ex.append(d)});
  f.querySelector('.go').onclick=()=>{Snd.play('open',{v:.6});start()};f.querySelector('.alt').onclick=board;f.style.animation='none';void f.offsetWidth;f.style.animation='';$('hud').hidden=true;$('intro').scrollTop=0;show('intro')}
function setup(w){W=w;iris=null;seq=null;for(const o of bubs)o.t=0;S.got=[];cam.x=W0/2;cam.y=H0/2;glide=null;cam.z=zClose();clampCam()}
function start(){const L=W.L;cam.z=zFit();cam.x=W0/2;cam.y=H0/2;clampCam();zi=null;zoomIcon();if(!S.endless){S.left=L.time;S.miss=0;S.whistles=1;S.booms=1;S.used=0;S.found=0}mode='play';W.danceT=12;show('');$('hud').hidden=false;tray();barsT=.01;W.benny.jt=1.6;iris={x:cam.x,y:cam.y,r:0,open:1};Snd.music(L.music,!!L.rain);if(!S.endless)toast(matchMedia('(pointer:fine)').matches?'Click or scroll to zoom in':'Tap or pinch to zoom in',2.6)}
function endless(){S.endless=true;S.i=-1;S.left=70;S.miss=0;S.whistles=1;S.booms=1;S.used=0;S.found=0;nextEndless()}
let lastE=-1;
function nextEndless(){const n=S.found;if(n){S.left+=Math.max(14,30-n*2);if(n%3===0)S.whistles++;if(n%2===0)S.booms++}let i;do i=n<1?0:Math.random()*Math.min(LEVELS.length,2+n)|0;while(i===lastE);lastE=i;setup(build(i,{dens:Math.min(1.25,.75+n*.05),looks:LEVELS[i].clones?0:Math.min(26,4+n*2),fast:Math.min(8,n)}));start();toast(n?`Found ${n}. He’s gone again.`:'He’s loose. Keep finding him.',2.2)}
function showResult(win){const L=W.L,f=$('resultf');Snd.play('paper');f.style.setProperty('--paper',win||S.endless?L.paper:'#fff');
  const btn=(t,fn,c)=>{const x=document.createElement('button');x.className=c;x.textContent=t;x.onclick=()=>{Snd.play('click');fn()};return x};f.innerHTML='';const add=h=>f.insertAdjacentHTML('beforeend',h);
  if(S.endless){const rec=S.found>save.endless;if(rec){save.endless=S.found;store()}add(`<h2>${rec&&S.found?'New record':'Out of time'}</h2><div class="big" style="font-size:120px;line-height:.8;margin:18px 0 22px">${S.found}</div><p>Times you found him before the lot closed. Best: ${save.endless}.</p>`);f.append(btn('Lose him again',endless,'go px'));const a=document.createElement('div');a.className='alts';a.style.paddingBottom='16px';a.append(btn('All flyers',board,'alt'));f.append(a);show('result');return}
  if(win){const st=[1,S.got.length===3?1:0,S.miss===0?1:0],n=st.reduce((a,c)=>a+c),used=Math.max(1,Math.round(L.time+S.got.length*8-S.miss*5-S.left));const pb=save.best[L.id]===undefined||used<save.best[L.id];if(pb)save.best[L.id]=used;save.stars[L.id]=st.map((v,k)=>v||(save.stars[L.id]||[])[k]||0);store();
    add(`<h2>Found him in ${used}s</h2><div class="photo"><canvas width="64" height="52" style="width:224px;height:182px"></canvas></div><div class="stamp">FOUND</div><div class="stars"></div><p>${pb?'Your fastest here so far.':'Your best here is '+save.best[L.id]+'s.'}</p>`);portrait(f.querySelector('canvas'),1);
    ['Got Benny','All side missions','No wrong grabs'].forEach((t,k)=>{const d=document.createElement('div');d.append(starPix(st[k]),t);f.querySelector('.stars').append(d);if(st[k])setTimeout(()=>Snd.play('star',{v:.45,rate:.9+k*.15}),400+k*260)});
    const last=S.i===LEVELS.length-1;if(last)add('<p>He had the keys the whole time. Let’s go home.</p>');f.append(last?btn('Endless hunt',endless,'go px'):btn('He wandered off again',()=>intro(S.i+1),'go px'))}
  else{add(`<h2>They’re closing up</h2><div class="photo"><canvas width="64" height="52" style="width:192px;height:156px"></canvas></div><p>Benny was right there. You’re taking the bus.</p>`);portrait(f.querySelector('canvas'));f.append(btn('Look again',()=>intro(S.i),'go px'))}
  const a=document.createElement('div');a.className='alts';a.style.paddingBottom='16px';if(win)a.append(btn('Play again',()=>intro(S.i),'alt'));a.append(btn('All flyers',board,'alt'));f.append(a);$('result').scrollTop=0;show('result')}
function pause(){mode='pause';pt.clear();Snd.duck(.1);show('pause')}
function resume(){mode='play';Snd.duck(.34);show('')}
function board(){mode='board';$('hud').hidden=true;$('arrow').hidden=true;for(const o of bubs)o.t=0;show('board');Snd.music('t_theme',false);paintBoard();const w=$('wall');w.textContent='';
  LEVELS.forEach((L,i)=>{const open=i===0||save.stars[LEVELS[i-1].id]||save.stars[L.id],m=document.createElement('button');m.className='mini'+(open?'':' lock');m.style.setProperty('--paper',L.paper);m.style.setProperty('--r',[-1.6,1.2,.6,-1,1.5,-.7][i%6]+'deg');m.disabled=!open;const c=mk(136,84);m.append(c,L.name);
    const s=document.createElement('span');s.className='s';if(open)(save.stars[L.id]||[0,0,0]).forEach(v=>s.append(starPix(v)));else s.textContent='Find him at the last place first';m.append(s);if(save.best[L.id]){const e=document.createElement('em');e.textContent='Best '+save.best[L.id]+'s';m.append(e)}m.onclick=()=>intro(i);w.append(m);thumb(c,L,i)});
  const m=document.createElement('button');m.className='mini';m.style.setProperty('--paper','#ffffff');m.style.setProperty('--r','1deg');const c=mk(136,84);portrait(c);m.append(c,'Endless hunt');const e=document.createElement('em');e.textContent=save.endless?'Record: '+save.endless+' finds':'He keeps wandering off';m.append(e);m.onclick=endless;w.append(m)}
const thumbs={};
function thumb(c,L,i){const g=c.getContext('2d');if(thumbs[L.id]){g.drawImage(thumbs[L.id],0,0);return}g.fillStyle='#171420';g.fillRect(0,0,136,84);setTimeout(()=>{const keep=[W0,H0,isLand];setShape(false);const t=mk(136,84),q=t.getContext('2d'),[x,y]=[[300,196],[150,560],[10,180],[30,176],[270,330],[224,131],[290,470]][i];q.imageSmoothingEnabled=false;
  const G=mk(272,168),h=G.getContext('2d');const gr=mk(W0,H0);L.ground(gr.getContext('2d'),seeded(L.id.length*91+7));h.drawImage(gr,-x,-y);const all=layout(L);if(L.clones||1)for(let k=0;k<26;k++)all.push({y:y+10+k*7,X:x+(k*97)%272,P:personSheet(L.clones?clone():randomPerson())});all.sort((a,b)=>a.y-b.y);
  for(const p of all){if(p.P)h.drawImage(p.P,0,0,CW,CH,p.X-x-CX,p.y-y-FY,CW,CH);else if(p.k==='tube'){const F=sheets().tubes[p.c];h.drawImage(F.a,0,0,F.w,F.h,p.l-x,p.t-y,F.w,F.h)}else if(p.k!=='ferris')h.drawImage(img.props,p.sx,p.sy,p.w,p.h,p.l-x,p.t-y,p.w,p.h);else{const F=ferris();h.drawImage(F.a,0,0,F.w,F.h,p.l-x,p.t-y,F.w,F.h)}}
  if(L.light){h.globalCompositeOperation='multiply';h.drawImage(lightmap(L.light),-x,-y,W0,H0)}q.drawImage(G,68,42,136,84,0,0,136,84);thumbs[L.id]=t;g.drawImage(t,0,0);[W0,H0,isLand]=keep},60+i*70)}
function paintBoard(){const c=$('boardbg'),w=c.width=Math.ceil(cw/2),h=c.height=Math.ceil(ch/2),g=c.getContext('2d'),R=seeded(5);g.fillStyle='#a77b4c';g.fillRect(0,0,w,h);for(let i=0;i<w*h/90;i++){g.fillStyle=['#96693c','#b58a5a','#9d7243'][R()*3|0];g.fillRect(R()*w,R()*h,1+R()*3,6+R()*26)}for(let x=0;x<w;x+=150){g.fillStyle='#5f3f22';g.fillRect(x,0,2,h);g.fillStyle='#c09a69';g.fillRect(x+2,0,1,h)}for(let i=0;i<40;i++){g.fillStyle=i%2?'#cdd0da':'#6d5a48';g.fillRect(R()*w|0,R()*h|0,6,1)}
  for(let i=0;i<7;i++){g.fillStyle=['#ffe100','#ff6fb0','#8fe04a'][i%3];const x=R()*w|0,y=R()*h|0;g.fillRect(x,y,10+R()*14,5+R()*9);g.fillStyle='#cdd0da';g.fillRect(x+2,y+2,5,1)}}
function portrait(c,happy){const w=c.width,h=c.height,g=c.getContext('2d'),ox=(w-64)>>1,oy=h-52;const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(ox+x,oy+y,w,h)};
  // parking lot behind him
  g.fillStyle='#8fd0e8';g.fillRect(0,0,w,h);g.fillStyle='#ffffff';g.fillRect(ox+4,oy+8,14,3);g.fillRect(ox+7,oy+6,7,2);g.fillRect(ox+48,oy+13,12,3);g.fillStyle='#d9b57e';g.fillRect(0,oy+31,w,3);g.fillStyle='#9a979a';g.fillRect(0,oy+34,w,60);
  const s=mk(64,52),q=s.getContext('2d',{willReadFrequently:true});const D=(x,y,w,h,k)=>{q.fillStyle=k;q.fillRect(x,y,w,h)};
  // jacket
  D(12,40,40,12,JAC);D(15,38,34,2,JAC);D(19,37,26,2,'#8f5cf0');D(12,45,40,3,'#19d3c5');D(12,48,40,2,'#ffd21f');D(48,40,4,12,'#4f1fa8');D(31,39,2,13,'#3d1784');D(24,36,16,4,'#5a25b8');
  D(27,33,10,5,'#b87a50');
  // face
  D(19,16,26,18,'#e0a070');D(21,34,22,2,'#e0a070');D(41,18,4,16,'#c98a5c');D(16,21,3,6,'#e0a070');D(45,21,3,6,'#c98a5c');D(19,15,2,7,'#3a2218');D(43,15,2,7,'#3a2218');
  D(24,21,5,5,'#ffffff');D(35,21,5,5,'#ffffff');D(happy?26:27,22,3,3,OL);D(happy?36:38,22,3,3,OL);D(24,18,6,2,'#3a2218');D(35,happy?18:17,6,2,'#3a2218');D(24,20,5,1,'#c98a5c');D(30,24,4,4,'#cf8f60');D(30,27,5,1,'#b87a50');
  D(23,28,18,3,'#2a1712');D(22,30,4,2,'#2a1712');D(38,30,4,2,'#2a1712');D(25,27,6,1,'#2a1712');D(33,27,6,1,'#2a1712');if(happy){D(27,31,10,2,'#ffffff');D(28,33,8,1,'#8f3a30')}else D(29,32,6,1,'#8a4a34');
  // hat
  D(19,5,26,10,HATC);D(21,3,22,2,'#d2ff6a');D(39,5,6,10,'#8cc41c');D(19,11,26,2,'#8cc41c');D(13,14,38,3,HATC);D(11,16,42,2,'#8cc41c');D(22,6,3,4,'#d2ff6a');
  // hand with the keys
  D(50,30,7,7,'#e0a070');D(51,36,6,6,JAC);D(52,26,2,5,'#ffe98a');D(49,20,7,7,'#ffd21f');D(51,22,3,3,'#8fd0e8');D(56,28,2,7,'#d8d4e6');D(58,33,2,2,'#d8d4e6');D(47,27,2,6,'#d8d4e6');
  outline(s);g.drawImage(s,ox,oy)}
function icons(){const k=$('keyic').getContext('2d');['..kkkk.........','.kyyyyk........','kyy..yyk.......','ky....yk.......','ky....ykkkkkkk.','kyy..yyyyyyyyyk','.kyyyyyyyyyyyyk','..kkkkkkkkykyk.','.........kykyk.','.........kykk..','..........k....'].forEach((r,y)=>[...r].forEach((c,x)=>{if(c!=='.'){k.fillStyle=c==='k'?'#6b5310':'#ffd21f';k.fillRect(x,y+2,1,1)}}));const p=$('pauseic').getContext('2d');p.fillStyle='#fff';p.fillRect(1,1,2,6);p.fillRect(5,1,2,6)}

/* ---------- loop ---------- */
let last=0;
function frame(now){requestAnimationFrame(frame);if(useGL&&mode==='play')GLR.watch(now-last);const dt=Math.min(.05,(now-last)/1000||0);last=now;T+=dt;if(!W||mode==='board')return;if(mode==='pause'){if(!$('fxp').hidden)draw(0);return}
  if(mode==='title'||mode==='intro'){tick(W,dt,true);if(mode==='title'&&!calm){cam.x=W0/2+Math.sin(T*.09)*W0*.28;cam.y=H0/2+Math.cos(T*.07)*H0*.23;clampCam()}}
  else if(mode==='play'){tick(W,dt);glideStep(dt);if(cam.wt>0&&(cam.wt-=dt)<=0){const z=snapZ(cam.z);if(z!==cam.z)zoomAt(z,cw/2,ch/2);zoomIcon()}
    if(!pt.size){cam.x+=cam.vx*dt;cam.y+=cam.vy*dt;const f=Math.exp(-dt*4.2);cam.vx*=f;cam.vy*=f}
    const kx=(keys.arrowright||keys.d?1:0)-(keys.arrowleft||keys.a?1:0),ky=(keys.arrowdown||keys.s?1:0)-(keys.arrowup||keys.w?1:0);cam.x+=kx*dt*420/Math.sqrt(cam.z);cam.y+=ky*dt*420/Math.sqrt(cam.z);clampCam();
    const by=W.benny;by.jt-=dt;if(by.jt<=0){jingle();by.jt=rnd(3.4,5)}if(barsT>0&&(barsT-=dt)<=0)for(const e of $('keys').querySelectorAll('i'))e.classList.remove('on');
    S.left-=dt;const s=Math.max(0,Math.ceil(S.left)),c=$('clock'),t=(s/60|0)+':'+String(s%60).padStart(2,'0');if(c.textContent!==t){c.textContent=t;c.classList.toggle('low',s<=15);if(s<=10&&s>0)Snd.play('click',{v:.6})}
    if(iris&&iris.open){iris.x=cam.x;iris.y=cam.y;iris.r+=dt*Math.max(cw,ch)/cam.z*1.5;if(iris.r>hyp(cw,ch)/cam.z/2)iris=null}
    if(S.left<=0&&pend)flushTap();if(mode==='play'&&S.left<=0)timeUp()}
  else if(mode==='found'){tick(W,dt,true);foundStep(dt)}else if(mode==='over'){tick(W,dt,true);overStep(dt)}
  if(shT>0&&(shT-=dt)<=0)$('shout').classList.remove('on');
  if(toastT>0&&(toastT-=dt)<=0)$('toast').classList.remove('on');
  let sx=0,sy=0;if(shake>0){shake-=dt;sx=rnd(-3,3)/cam.z;sy=rnd(-3,3)/cam.z}cam.x+=sx;cam.y+=sy;draw(dt);cam.x-=sx;cam.y-=sy;placeBubs(dt)}

function fxPanel(){const qs=$('fxq');qs.textContent='';['Low','Medium','High'].forEach((n,i)=>{const e=document.createElement('button');e.className='qb'+(!classic&&GLR.ok&&GLR.q===i?' on':'');e.textContent=n;e.setAttribute('aria-pressed',!classic&&GLR.q===i);e.onclick=()=>{if(!GLR.ok)return;Snd.play('click');if(classic)setLook(false);GLR.q=i;fxPanel()};qs.append(e)});const g=$('fxlist');g.textContent='';FXLIST.forEach((n,i)=>{const e=document.createElement('button');e.className='tg';const set=()=>{e.setAttribute('aria-pressed',!!GLR.on[i]);e.classList.toggle('off',!GLR.on[i]||classic||!GLR.ok)};e.innerHTML='<i></i>'+n;e.onclick=()=>{if(!GLR.ok)return;if(classic)setLook(false);GLR.on[i]=GLR.on[i]?0:1;GLR.persist();fxPanel()};set();g.append(e)});
  $('fxnote').textContent=!GLR.ok?'This device can’t run the new lighting, so you’re seeing the classic look.':classic?'Classic look is on. Tap any effect to switch back.':GLR.eff<GLR.q?'Running a step lower right now to keep your phone smooth.':GLR.q===0?'Low skips soft shadows, reflections, light beams and motion blur.':'Changes show behind this flyer right away.'}
const mL=()=>$('bmild').textContent='Mayhem: '+(mild?'mild':'full');$('bmild').onclick=()=>{mild=!mild;try{localStorage.setItem('benny-chaos',mild?'mild':'full')}catch(e){}mL()};mL();
$('bfx').onclick=()=>{$('pause').hidden=true;$('fxp').hidden=false;fxPanel()};$('fxback').onclick=()=>{$('fxp').hidden=true;$('pause').hidden=false};$('fxall').onclick=()=>{GLR.on.fill(1);GLR.persist();setLook(false);fxPanel()};$('fxnone').onclick=()=>{setLook(true);fxPanel()};
$('bplay').onclick=()=>{Snd.play('click');if(Object.keys(save.stars).length)board();else{intro(0);if(XP)start()}};$('bend').onclick=()=>{Snd.play('click');endless()};$('bback').onclick=()=>title();$('bpause').onclick=pause;$('bzoom').onclick=toggleZoom;$('bresume').onclick=resume;$('brestart').onclick=()=>S.endless?endless():intro(S.i);$('bquit').onclick=board;
const sndL=()=>document.querySelectorAll('[data-snd]').forEach(e=>e.textContent='Sound: '+(Snd.on?'on':'off'));document.querySelectorAll('[data-snd]').forEach(e=>e.onclick=()=>{Snd.toggle();sndL()});sndL();
function title(){setup(build(0,{demo:1}));mode='title';show('title')}
addEventListener('resize',resize);
if(INX){new IntersectionObserver(([e])=>{const away=e.intersectionRatio<.35;if(away&&mode==='play')pause();Snd.hush(away)},{threshold:[0,.35,.7]}).observe(document.documentElement);
  addEventListener('keydown',e=>{if(mode==='play'&&/^(Arrow|\s)/.test(e.key))e.preventDefault()})}
Promise.all([['props','props.png'],['emotes','emotes.png'],['props_a','props_a.png'],['props_n','props_n.png'],['props_m','props_m.png'],['skies','skies.png'],...Object.keys(FX).map(k=>['fx_'+k,'fx_'+k+'.png'])].map(([k,u])=>new Promise(r=>{const i=new Image();i.onload=r;i.onerror=r;if(INX)i.crossOrigin='anonymous';i.src=u;img[k]=i}))).then(()=>document.fonts?Promise.race([Promise.all([document.fonts.load('20px "Jersey 25"'),document.fonts.load('20px "Jersey 10"')]),new Promise(r=>setTimeout(r,1500))]):0).catch(()=>0).then(()=>{resize();icons();GLR.init(glc,img);setLook(classic);fxPanel();portrait($('bphoto'));if(!INX)Snd.music('t_theme',false);title();$('load').hidden=true;requestAnimationFrame(frame)});
if(/[?&]dev\b/.test(location.search))window.__g={EXTRA,JOBS,blast,EV,setLook,GLR,toWorld:toW,get W(){return W},cam,S,get mode(){return mode},intro,start,endless,board,build,tick,save,set left(v){S.left=v},grab,LEVELS};
}
