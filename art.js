// Pixel people for "Where'd Benny Go?" Every person is painted in code, one small sheet each.
// Sheet cells, left to right: down x3, up x3, right x3, arms-up x2, left x3.
const OL='#221830', CW=30, CH=46, CX=15, FY=44;
const shade=(c,f)=>{const n=parseInt(c.slice(1),16);const g=v=>Math.max(0,Math.min(255,Math.round(f<0?v*(1+f):v+(255-v)*f)));
  return '#'+[n>>16,n>>8&255,n&255].map(v=>g(v).toString(16).padStart(2,'0')).join('')};
const mk=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;return c};
const pick=a=>a[Math.random()*a.length|0], rnd=(a,b)=>a+Math.random()*(b-a), chance=p=>Math.random()<p;

function outline(cv){ // one dark pixel around every shape, kept inside each cell
  const g=cv.getContext('2d'),w=cv.width,h=cv.height,im=g.getImageData(0,0,w,h),d=im.data,s=new Uint8Array(w*h);
  for(let i=0;i<w*h;i++)s[i]=d[i*4+3]>40?1:0;
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){const i=y*w+x;if(s[i])continue;
    if((x&&s[i-1])||(x<w-1&&s[i+1])||(y&&s[i-w])||(y<h-1&&s[i+w])){d[i*4]=34;d[i*4+1]=24;d[i*4+2]=48;d[i*4+3]=255}}
  g.putImageData(im,0,0)}

const SKIN=['#ffd9b5','#f4c08f','#e0a070','#c68252','#9a5f38','#6f4128','#53301f'];
const HAIR=['#2a1b1c','#2a1b1c','#4a2c1c','#6e4224','#a8692e','#e2b04a','#c9c4c0','#8f2f1e'];
const TOPS=['#e8442e','#f27a1a','#ffc21f','#2f9e57','#1f7fd6','#28b0d8','#f2f0e6','#f2f0e6','#f58bb0','#3a4a68','#2b2b3a','#b3342e','#8a5a34','#6fc3a0','#e4d3a8'];
const PANTS=['#2f4f8f','#3f6cb0','#28324e','#6d747e','#b99a68','#33303a','#7a4a34','#e9e4d6'];
const HATS=['#e8442e','#1f7fd6','#2b2b3a','#f2f0e6','#ffc21f','#2f9e57','#8a5a34'];

function randomPerson(o={}){
  const kid=chance(.14),fem=chance(.5);
  const p={kid,skin:pick(SKIN),hair:pick(HAIR),
    hairStyle:pick(fem?['long','long','pony','bun','curly','bob']:['short','short','buzz','flat','curly','bald','spike']),
    top:pick(TOPS),pat:pick(['solid','solid','solid','stripe','block','number','hawaii','plaid','open','tank','overalls','logo']),
    top2:pick(TOPS),long:chance(.35),bottom:pick(PANTS),
    leg:pick(fem?['long','long','shorts','skirt','dress']:['long','long','shorts','shorts']),
    shoe:pick(['#f2f0e6','#2b2b3a','#e8442e','#8a5a34']),
    hat:chance(.3)?pick(fem?['straw','visor','cap','beanie']:['cap','backcap','cowboy','beanie','straw','cap']):null,hatc:pick(HATS),
    glasses:chance(.16)?'sun':chance(.08)?'clear':null,beard:!fem&&!kid&&chance(.18),
    pack:chance(.13)?pick(['#e8442e','#1f7fd6','#2f9e57','#3a4a68']):null,
    hold:chance(.26)?pick(['soda','corndog','bag','bag','cone','camera']):null,wide:!kid&&chance(.2)?1:0};
  if(p.leg==='dress'&&p.pat==='overalls')p.pat='solid';
  return Object.assign(p,o)}

const BENNY={skin:'#e0a070',hair:'#3a2218',hairStyle:'short',top:'#6d31d8',pat:'benny',long:true,bottom:'#e0c084',leg:'shorts',socks:'#ffffff',
  shoe:'#e8442e',hat:'bucket',hatc:'#b4f02a',stache:'#2a1712',fanny:'#ffd21f',keys:true,wide:0};

function drawPose(g,ox,p,dir,step){ // dir 0 down 1 up 2 right ; step 0 stand 1 A 2 B 3 arms up 4 arms up alt
  const R=(x,y,w,h,c)=>{if(c&&w>0&&h>0){g.fillStyle=c;g.fillRect(ox+x,y,w,h)}};
  const up=step>2,alt=step===4;if(up)step=0;
  const L=p.kid?5:8,T=p.kid?7:10,HW=10,HH=p.kid?9:9,wd=p.kid?-1:p.wide||0;
  const hip=FY-L,bob=step?1:alt?1:0,ty=hip-T+bob,hy=ty-HH+1;
  const sk=p.skin,sks=shade(sk,-.18),tp=p.top,tps=shade(tp,-.24),bt=p.leg==='dress'?tp:p.bottom,bts=shade(bt,-.25),hr=p.hair,hrs=shade(hr,.16);
  const side=dir===2,back=dir===1;
  const leg=(x,w,lift,dark)=>{const h=L-lift,c=dark?bts:bt,s=dark?sks:sk;
    if(p.leg==='long')R(x,hip,w,h,c);
    else{R(x,hip,w,h,s);if(p.socks)R(x,hip+h-5,w,3,p.socks);if(p.leg==='shorts')R(x,hip,w,Math.min(h-2,p.kid?3:4),c)}
    R(x,hip+h-2,w+(side?1:0),2,dark?shade(p.shoe,-.25):p.shoe)};
  // backpack and board behind the body
  if(p.pack&&side)R(CX-8-wd,ty+1,4,T-2,p.pack);
  if(p.pack&&dir===0){R(CX-6-wd,ty+2,1,5,p.pack);R(CX+5+wd,ty+2,1,5,p.pack)}
  if(p.hold==='surf'&&!back){R(CX+7,ty-13,5,34,'#28b0d8');R(CX+9,ty-13,1,34,'#f2f0e6');R(CX+8,ty-15,3,2,'#28b0d8');R(CX+7,ty+4,5,3,'#ffc21f')}
  if(side){
    if(step===0){leg(CX-3,4,0,true);leg(CX-2,4,0)}
    else{leg(CX-6,4,step===1?1:0,true);leg(CX+1,4,step===1?0:1);R(CX-3,hip,5,2,p.leg==='skirt'||p.leg==='dress'?bt:bts)}
    if(p.leg==='skirt'||p.leg==='dress'){R(CX-5,hip-1,9,3,bt);R(CX-6,hip+2,11,2,bts)}
  }else{
    leg(CX-4-(wd?1:0),4,step===1?2:0,true&&false);leg(CX+(wd?1:0),4,step===2?2:0);
    if(p.leg==='long'||p.leg==='shorts')R(CX,hip+1,1,p.leg==='long'?L-3:3,bts);
    if(p.leg==='skirt'||p.leg==='dress'){R(CX-5,hip-1,10,3,bt);R(CX-6,hip+2,12,2,bts)}
  }
  // torso
  const tx=side?CX-4-wd:CX-5-wd,tw=(side?8:10)+wd*2;
  const arm=(x,y,len,w,dark)=>{const c=p.pat==='tank'?sk:p.pat==='open'?p.top2:dark?tps:tp;const sl=p.pat==='tank'?0:p.long?len-2:3;
    R(x,y,w,len,dark?sks:sk);R(x,y,w,sl,c);if(p.pat==='benny')R(x,y+4,w,1,'#19d3c5')};
  if(side&&!up)arm(CX+(step===1?-6:step===2?3:-2)+1,ty+2,T-3,3,true);
  R(tx,ty+1,tw,T-1,tp);R(tx+1,ty,tw-2,1,tp);R(tx+tw-2,ty+1,2,T-1,tps);
  const t2=p.top2;
  switch(p.pat){
    case'stripe':for(let y=2;y<T;y+=3)R(tx,ty+y,tw,1,t2);break;
    case'block':R(tx,ty+(T>>1),tw,T-(T>>1),t2);R(tx+tw-2,ty+(T>>1),2,T-(T>>1),shade(t2,-.24));break;
    case'number':if(!side){R(CX-2,ty+3,1,4,'#f2f0e6');R(CX,ty+3,3,1,'#f2f0e6');R(CX+2,ty+3,1,4,'#f2f0e6')}break;
    case'logo':if(!side&&!back)R(CX-2,ty+3,4,3,t2);break;
    case'hawaii':for(const[a,b]of[[1,2],[4,4],[7,2],[2,7],[6,7],[8,5]])if(a<tw)R(tx+a,ty+b,1,1,t2===tp?'#f2f0e6':t2);break;
    case'plaid':for(let y=2;y<T;y+=4)R(tx,ty+y,tw,1,tps);for(let x=2;x<tw;x+=3)R(tx+x,ty+1,1,T-1,tps);break;
    case'open':R(tx,ty+1,tw,T-1,t2);if(!back){if(side)R(tx+tw-3,ty+1,3,T-1,tp);else R(CX-2,ty,4,T,tp)}break;
    case'tank':if(!side){R(tx,ty,2,3,sk);R(tx+tw-2,ty,2,3,sks)}break;
    case'overalls':R(tx,ty+4,tw,T-4,p.bottom);if(!side){R(tx+1,ty,2,4,p.bottom);R(tx+tw-3,ty,2,4,p.bottom)}break;
    case'benny':R(tx,ty+4,tw,2,'#19d3c5');R(tx,ty+6,tw,1,'#ffd21f');if(!side&&!back)R(CX,ty,1,T,shade(tp,-.4));R(tx+1,ty,tw-2,1,'#8f5cf0');break;
    case'hotdog':R(tx-1,ty-6,tw+2,T+8,'#e8a04c');R(CX-3,ty-7,6,T+9,'#c8412a');for(let y=0;y<T;y+=4){R(CX-2,ty+y-1,3,1,'#ffd21f');R(CX,ty+y+1,3,1,'#ffd21f')}break;
    case'shark':R(side?tx:CX-3,ty+2,side?3:6,T-2,'#f2f0e6');if(side){R(tx-3,ty+2,3,4,tp);R(tx-4,ty+1,2,2,tp)}if(back){R(CX-1,ty+1,2,6,tps);R(CX-2,ty+4,4,3,tps)}break;
    case'astro':R(tx,ty+T-2,tw,1,'#1f7fd6');if(!back&&!side){R(CX-3,ty+3,6,4,'#c9c4c0');R(CX-2,ty+4,1,1,'#e8442e');R(CX+1,ty+4,1,1,'#2f9e57')}break;
    case'clown':for(const[a,b,c]of[[1,2,'#e8442e'],[5,4,'#1f7fd6'],[2,7,'#2f9e57'],[7,7,'#e8442e'],[7,1,'#1f7fd6']])R(tx+a,ty+b,2,2,c);break;
    case'banana':R(tx-1,ty-4,tw+2,T+5,'#ffd21f');R(tx+tw-1,ty-2,2,T+2,'#e0a81a');R(tx+(side?1:3),ty+1,1,T-2,'#e0a81a');break;
    case'robot':R(tx-1,ty,tw+2,T,'#b9bccb');R(tx+tw-1,ty,2,T,'#8d90a3');if(!back){R(tx+1,ty+2,side?4:6,4,'#2b2b3a');R(tx+2,ty+3,1,1,'#e8442e');R(tx+4,ty+3,1,1,'#7be04a')}break;
    case'ghost':R(tx-1,ty-1,tw+2,T+7,'#f7f5ff');R(tx+tw-1,ty,2,T+6,'#d2cfe6');for(let x=0;x<tw+2;x+=4)R(tx-1+x,ty+T+6,2,2,'#f7f5ff');break;
    case'bones':for(let y=2;y<T;y+=2)R(side?tx+2:CX-3,ty+y,side?4:6,1,'#f7f5ff');if(!side)R(CX-1,ty+1,2,T-1,'#f7f5ff');break;
    case'coat':R(tx,ty,tw,T+4,tp);R(tx+tw-2,ty+1,2,T+3,tps);if(!side&&!back){R(CX,ty+1,1,T+2,tps);R(CX-3,ty+4,1,1,'#ffe98a');R(CX-3,ty+7,1,1,'#ffe98a')}break;
    case'chicken':R(tx-1,ty+3,tw+2,T-4,'#ffffff');for(let x=0;x<tw;x+=3)R(tx+x,ty+T-3,2,2,'#dcd6c8');break;
  }
  if(p.fanny){R(tx,ty+T-2,tw,1,'#3a2a18');if(!back)R(side?tx+tw-3:CX-3,ty+T-3,side?4:5,3,p.fanny)}
  if(p.keys&&!back){const kx=side?CX-1:CX+4;R(kx,ty+T-1,1,3,'#ffe98a');R(kx+1,ty+T,1,2,'#ffc21f')}
  // arms
  if(up){for(const s of[-1,1]){const x=s<0?tx-2:tx+tw;const h=alt===(s>0)?8:6;R(x,ty+3-h,2,h,p.pat==='tank'?sk:p.long?tp:sk);R(x,ty+2,2,3,p.pat==='open'?p.top2:tp);R(x,ty+1-h,2,2,sk)}}
  else if(side)arm(CX+(step===1?3:step===2?-5:-1),ty+2,T-2,3);
  else{arm(tx-2,ty+1+(step===1?-1:0),T-2+(step===2?1:0),2);arm(tx+tw,ty+1+(step===2?-1:0),T-2+(step===1?1:0),2,true)}
  if(p.pack&&back)R(CX-4,ty+1,8,T-2,p.pack),R(CX-3,ty+4,6,1,shade(p.pack,-.3));
  // held things
  const hx=side?CX+(step===1?5:step===2?-4:1):tx+tw,hY=ty+T-2;
  if(!up&&!back)switch(p.hold){
    case'soda':R(hx,hY-4,4,5,'#e8442e');R(hx,hY-4,4,1,'#f2f0e6');R(hx+2,hY-7,1,3,'#f2f0e6');break;
    case'corndog':R(hx+1,hY-7,3,6,'#b5662a');R(hx+2,hY-1,1,3,'#f4dca8');break;
    case'cone':R(hx,hY-6,4,4,'#f58bb0');R(hx+1,hY-2,2,3,'#e0a04c');break;
    case'bigcone':R(hx-1,hY-14,8,9,'#f58bb0');R(hx,hY-16,6,2,'#ffb8d0');R(hx+1,hY-5,4,3,'#e0a04c');R(hx+2,hY-2,2,3,'#c07a34');R(hx+2,hY-18,2,2,'#e8442e');break;
    case'camera':R(CX-2,ty+4,5,3,'#2b2b3a');R(CX,ty+5,1,1,'#8fd8f0');break;
    case'boombox':R(hx-5,hY,12,8,'#3a3a4a');R(hx-4,hY+2,3,4,'#c9c4c0');R(hx+3,hY+2,3,4,'#c9c4c0');R(hx-1,hY+2,3,2,'#ffc21f');R(hx-3,hY-2,8,1,'#c9c4c0');break;
    case'cotton':R(hx-1,hY-12,8,8,'#ff9fce');R(hx,hY-14,6,2,'#ffc4e2');R(hx+2,hY-4,1,6,'#f2f0e6');break;
    case'pizza':R(hx-3,hY-3,14,4,'#f4e6c8');R(hx-3,hY,14,1,'#c9a86a');R(hx+1,hY-3,6,1,'#e8442e');break;
    case'guitar':for(let i=0;i<13;i++)R(CX+i-2,hY+1-i,2,2,i>9?'#3a2a18':'#8a5a34');R(CX-7,hY-3,8,8,'#d2762a');R(CX-9,hY,7,7,'#d2762a');R(CX-5,hY,3,3,'#3a2218');break;
    case'flowers':R(hx-1,hY-4,6,7,'#2f9e57');for(const[a,b,c]of[[-3,-9,'#ff5fa2'],[1,-11,'#ffd21f'],[5,-9,'#e8442e'],[-1,-6,'#ffffff'],[3,-6,'#ff9fce']])R(hx+a,hY+b,4,4,c);break;
    case'foam':R(hx-2,hY-14,8,13,'#1f7fd6');R(hx,hY-22,4,9,'#1f7fd6');R(hx+5,hY-9,3,4,'#1f7fd6');R(hx+1,hY-9,2,5,'#ffffff');break;
    case'plunger':R(hx+1,hY-12,2,14,'#d8a868');R(hx-2,hY-17,8,5,'#e8442e');R(hx-1,hY-19,6,2,'#b3342e');break;
    case'bear':R(CX-1,hY-9,9,9,'#c07a34');R(CX-2,hY-14,10,7,'#d2904a');R(CX-3,hY-16,3,3,'#c07a34');R(CX+6,hY-16,3,3,'#c07a34');R(CX+1,hY-12,1,1,OL);R(CX+5,hY-12,1,1,OL);R(CX+2,hY-10,3,2,'#f4dca8');break;
  }
  if(p.hold==='bag'&&!up)R(side?hx-1:tx-4,hY,5,6,p.top2),R(side?hx:tx-3,hY-2,3,1,p.top2);
  // head
  const hx0=CX-5;
  R(CX-2,hy+HH-1,4,2,sks);
  R(hx0,hy+1,HW,HH-2,sk);R(hx0+1,hy,HW-2,HH,sk);R(hx0+HW-2,hy+2,2,HH-3,sks);
  const st=p.hairStyle;
  if(side){
    if(st!=='bald'){R(hx0,hy-1,HW-1,3,hr);R(hx0,hy+2,4,3,hr);if(st==='buzz'||st==='flat')R(hx0,hy+4,3,1,hr);
      if(st==='long'||st==='bob')R(hx0-1,hy+1,4,st==='long'?10:7,hr);if(st==='pony'){R(hx0-3,hy+2,3,3,hr);R(hx0-3,hy+5,2,4,hr)}
      if(st==='bun')R(hx0-2,hy-2,4,4,hr);if(st==='curly'){R(hx0-1,hy-3,HW,5,hr);R(hx0-2,hy,5,6,hr)}if(st==='spike')for(let i=0;i<8;i+=2)R(hx0+i,hy-3,1,3,hr);if(st==='flat')R(hx0,hy-3,HW-1,3,hr)}
    R(CX+3,hy+4,1,2,OL);R(CX+5,hy+5,1,2,sk);
    if(p.glasses)R(CX+1,hy+4,4,2,p.glasses==='sun'?'#1a1626':'#bfe6f4');
    if(p.beard)R(CX,hy+6,5,3,hr);if(p.stache)R(CX+2,hy+6,4,2,p.stache);
  }else if(back){
    if(st!=='bald'){R(hx0,hy-1,HW,HH-2,hr);R(hx0+2,hy,5,1,hrs);if(st==='long')R(hx0-1,hy+2,HW+2,10,hr);if(st==='bob')R(hx0-1,hy+2,HW+2,6,hr);
      if(st==='pony'){R(CX-1,hy+3,3,8,hr)}if(st==='bun')R(CX-2,hy-4,4,4,hr);if(st==='curly')R(hx0-1,hy-3,HW+2,9,hr);if(st==='spike')for(let i=0;i<9;i+=2)R(hx0+i,hy-3,1,3,hr);if(st==='flat')R(hx0,hy-3,HW,3,hr)}
  }else{
    if(st!=='bald'){
      if(st==='long')R(hx0-1,hy+1,2,10,hr),R(hx0+HW-1,hy+1,2,10,hr);if(st==='bob')R(hx0-1,hy+1,2,7,hr),R(hx0+HW-1,hy+1,2,7,hr);
      if(st==='curly'){R(hx0-1,hy-3,HW+2,5,hr);R(hx0-2,hy,3,6,hr);R(hx0+HW-1,hy,3,6,hr)}
      if(st==='bun')R(CX-2,hy-4,4,4,hr);if(st==='spike')for(let i=0;i<9;i+=2)R(hx0+i,hy-3,1,3,hr);if(st==='flat')R(hx0,hy-3,HW,3,hr);
      R(hx0,hy-1,HW,3,hr);R(hx0+1,hy-1,4,1,hrs);R(hx0,hy+2,1,2,hr);R(hx0+HW-1,hy+2,1,2,hr);if(st==='pony')R(hx0+HW,hy+3,2,5,hr)}
    R(CX-3,hy+4,1,2,OL);R(CX+2,hy+4,1,2,OL);
    if(p.glasses)R(CX-4,hy+4,3,2,p.glasses==='sun'?'#1a1626':'#bfe6f4'),R(CX+1,hy+4,3,2,p.glasses==='sun'?'#1a1626':'#bfe6f4'),R(CX-1,hy+4,2,1,'#1a1626');
    if(p.beard){R(CX-4,hy+6,8,3,hr);R(CX-1,hy+7,2,1,'#b3544a')}else if(p.stache){R(CX-3,hy+6,6,2,p.stache);R(CX-4,hy+7,1,1,p.stache);R(CX+3,hy+7,1,1,p.stache)}
    else R(CX-1,hy+7,2,1,shade(sk,-.4));
  }
  // hats
  const hc=p.hatc,hs=hc&&shade(hc,-.25);
  switch(p.hat){
    case'cap':R(hx0,hy-2,HW,4,hc);R(hx0+1,hy-3,HW-2,1,hc);if(side)R(CX+4,hy+1,5,1,hs);else if(!back)R(hx0,hy+2,HW,1,hs);break;
    case'backcap':R(hx0,hy-2,HW,4,hc);R(hx0+1,hy-3,HW-2,1,hc);if(side)R(hx0-3,hy+1,4,1,hs);if(back)R(hx0,hy+2,HW,1,hs);break;
    case'beanie':R(hx0,hy-2,HW,3,hc);R(hx0+1,hy-3,HW-2,1,hc);R(hx0,hy+1,HW,2,hs);R(CX-1,hy-5,3,2,'#f2f0e6');break;
    case'visor':R(hx0,hy+1,HW,1,hc);if(side)R(CX+4,hy+1,4,1,hs);else if(!back)R(hx0-1,hy+2,HW+2,1,hs);break;
    case'straw':R(hx0+1,hy-4,HW-2,4,'#efcf82');R(hx0+1,hy-1,HW-2,1,'#b3342e');R(hx0-3,hy,HW+6,2,'#e0b862');break;
    case'cowboy':R(hx0+1,hy-5,HW-2,5,hc);R(CX-1,hy-5,2,1,hs);R(hx0+1,hy-1,HW-2,1,hs);R(hx0-3,hy,HW+6,1,hc);R(hx0-4,hy-1,2,1,hc);R(hx0+HW+2,hy-1,2,1,hc);break;
    case'bucket':R(hx0+1,hy-4,HW-2,1,shade(hc,.3));R(hx0,hy-3,HW,4,hc);R(hx0+HW-2,hy-3,2,4,hs);R(hx0-2,hy+1,HW+4,2,hc);R(hx0-2,hy+2,HW+4,1,hs);break;
    case'crown':R(hx0+1,hy-2,HW-2,3,'#ffd21f');for(const i of[1,4,7])R(hx0+i,hy-4,1,2,'#ffd21f');R(CX-1,hy-1,2,1,'#e8442e');break;
    case'dogtop':R(hx0-1,hy-4,HW+2,5,'#e8a04c');R(CX-3,hy-6,6,6,'#c8412a');R(CX-2,hy-4,3,1,'#ffd21f');R(CX,hy-2,3,1,'#ffd21f');break;
    case'sharktop':R(hx0-1,hy-2,HW+2,4,tp);R(hx0-1,hy,2,HH,tp);R(hx0+HW-1,hy,2,HH,tps);if(back)R(hx0-1,hy,HW+2,HH,tp);R(CX-1,hy-6,3,4,tp);R(CX,hy-7,2,1,tp);
      if(!back){for(let i=1;i<HW;i+=2)R(hx0+i,hy+2,1,1,'#ffffff')}break;
    case'helmet':R(hx0-2,hy-3,HW+4,HH+4,'#f2f0e6');if(back)break;R(side?CX-1:hx0,hy,side?7:HW,HH-2,'#e0a02a');R(side?CX+1:hx0+1,hy+1,3,2,'#ffe49a');break;
    case'clown':R(hx0-3,hy-1,4,6,'#e8442e');R(hx0+HW-1,hy-1,4,6,'#e8442e');R(CX-2,hy-5,4,5,'#1f7fd6');if(!back)R(side?CX+4:CX-1,hy+5,2,2,'#e8442e');break;
    case'comb':R(hx0-1,hy-1,HW+2,3,'#ffffff');R(hx0-1,hy,2,HH,'#ffffff');if(back)R(hx0-1,hy,HW+2,HH,'#ffffff');R(CX-3,hy-4,2,3,'#e8442e');R(CX-1,hy-5,2,4,'#e8442e');R(CX+1,hy-4,2,3,'#e8442e');if(!back)R(side?CX+4:CX-1,hy+5,side?4:2,2,'#ffa51f');break;
    case'wizard':for(let i=0;i<12;i++)R(CX-1-(11-i)*-.0-i*.42|0,hy-13+i,2+i*.84|0,1,hc);R(hx0-3,hy-1,HW+6,2,hs);R(CX-1,hy-6,2,2,'#ffd21f');R(CX+1,hy-10,1,1,'#ffd21f');break;
    case'viking':R(hx0,hy-3,HW,5,'#b9bccb');R(hx0,hy+1,HW,1,'#8d90a3');R(hx0-3,hy-3,3,3,'#f4e6c8');R(hx0-4,hy-6,2,4,'#f4e6c8');R(hx0+HW,hy-3,3,3,'#f4e6c8');R(hx0+HW+2,hy-6,2,4,'#f4e6c8');break;
    case'ninja':R(hx0-1,hy-2,HW+2,HH+2,'#2b2b3a');if(back){R(CX-1,hy+2,3,7,'#e8442e');break}R(side?CX:hx0+1,hy+3,side?5:HW-2,3,sk);R(CX+(side?3:-3),hy+4,1,2,OL);if(!side)R(CX+2,hy+4,1,2,OL);R(hx0-1,hy+1,HW+2,1,'#e8442e');break;
    case'chef':R(hx0,hy-3,HW,4,'#f7f5ff');R(hx0-1,hy-8,HW+2,6,'#ffffff');R(hx0+HW-2,hy-8,3,5,'#d8d4e6');R(CX-3,hy-9,6,1,'#ffffff');break;
    case'pirate':R(hx0-3,hy-2,HW+6,3,'#2b2b3a');R(hx0,hy-5,HW,4,'#2b2b3a');R(hx0-3,hy-3,HW+6,1,'#ffd21f');if(!back){R(CX-1,hy-4,2,2,'#ffffff');R(side?CX+2:CX-4,hy+4,3,2,'#171420');R(hx0,hy+3,HW,1,'#171420')}break;
    case'robot':R(hx0-1,hy-3,HW+2,HH+2,'#c9ccd8');R(hx0+HW-1,hy-3,2,HH+2,'#8d90a3');R(CX,hy-7,1,4,'#8d90a3');R(CX-1,hy-8,3,2,'#e8442e');if(back)break;R(side?CX:hx0+1,hy+1,side?5:HW-2,3,'#2b2b3a');R(CX+(side?2:-3),hy+2,2,1,'#7be04a');if(!side)R(CX+1,hy+2,2,1,'#7be04a');R(CX-2+(side?3:0),hy+6,4,1,'#5a5d70');break;
    case'ghost':R(hx0-1,hy-1,HW+2,HH+3,'#f7f5ff');R(hx0,hy-3,HW,2,'#f7f5ff');R(hx0+HW-1,hy-1,2,HH+3,'#d2cfe6');if(back)break;R(side?CX+1:CX-3,hy+2,2,3,OL);R(side?CX+4:CX+1,hy+2,2,3,OL);if(!side)R(CX-1,hy+6,2,2,OL);break;
    case'skull':R(hx0,hy-2,HW,HH+1,'#f7f5ff');R(hx0+HW-2,hy-1,2,HH,'#d2cfe6');if(back)break;R(side?CX+1:CX-4,hy+2,3,3,OL);R(side?CX+4:CX+1,hy+2,side?1:3,3,OL);for(let i=0;i<3;i++)R(CX-3+i*2+(side?2:0),hy+6,1,2,OL);break;
    case'banana':R(hx0-1,hy-3,HW+2,4,'#ffd21f');R(hx0-1,hy,2,HH,'#ffd21f');R(hx0+HW-1,hy,2,HH,'#e0a81a');if(back)R(hx0-1,hy,HW+2,HH,'#ffd21f');R(CX-3,hy-6,6,3,'#ffd21f');R(CX-1,hy-9,3,3,'#8a5a34');break;
    case'veil':R(hx0-2,hy-2,HW+4,3,'#ffffff');R(hx0-2,hy,3,14,'#eef0ff');R(hx0+HW-1,hy,3,14,'#d9dcf2');if(back)R(hx0-2,hy,HW+4,15,'#eef0ff');for(let i=0;i<4;i++)R(hx0+i*3,hy-3,2,2,i%2?'#ff9fce':'#ffffff');break;
    case'pumpkin':R(hx0-2,hy-2,HW+4,HH+2,'#f07a1e');R(hx0-1,hy-3,HW+2,HH+4,'#f07a1e');for(const x of[1,5,9])R(hx0+x,hy-3,1,HH+4,'#c9560f');R(CX-1,hy-6,3,3,'#2f7a3a');if(back)break;R(side?CX+1:CX-4,hy+2,3,2,'#ffe15a');R(side?CX+4:CX+1,hy+2,side?2:3,2,'#ffe15a');R(CX-3+(side?3:0),hy+6,side?4:7,2,'#ffe15a');break;
    case'fedora':R(hx0+1,hy-4,HW-2,4,hc);R(hx0+1,hy-1,HW-2,1,'#171420');R(hx0-2,hy,HW+4,1,hs);break;
    case'rainhood':R(hx0-1,hy-2,HW+2,4,hc);R(hx0-1,hy,2,HH+1,hc);R(hx0+HW-1,hy,2,HH+1,hs);if(back)R(hx0-1,hy,HW+2,HH+1,hc);break;
  }
}
function personSheet(p){
  const cv=mk(CW*14,CH),g=cv.getContext('2d',{willReadFrequently:true});
  for(let d=0;d<3;d++)for(let s=0;s<3;s++)drawPose(g,(d*3+s)*CW,p,d,s);
  drawPose(g,9*CW,p,0,3);drawPose(g,10*CW,p,0,4);outline(cv);
  const f=mk(CW,CH),fg=f.getContext('2d');
  for(let s=0;s<3;s++){fg.setTransform(1,0,0,1,0,0);fg.clearRect(0,0,CW,CH);fg.setTransform(-1,0,0,1,CW,0);fg.drawImage(cv,(6+s)*CW,0,CW,CH,0,0,CW,CH);g.drawImage(f,(11+s)*CW,0)}
  return cv}

// string sprites: animals and small floating things
const PAL={'.':null,a:'#a8562a',b:'#7c3c1c',k:'#221830',w:'#ffffff',r:'#e8442e',y:'#ffd21f',o:'#ffa51f',g:'#2f9e57',c:'#28b0d8',p:'#f58bb0',n:'#d8d2c4',l:'#b4f02a',s:'#e0a070'};
function strSprite(rows,flip){const h=rows.length,w=Math.max(...rows.map(r=>r.length)),cv=mk(w+2,h+2),g=cv.getContext('2d');
  rows.forEach((r,y)=>{for(let x=0;x<r.length;x++){const c=PAL[r[x]];if(c){g.fillStyle=c;g.fillRect(flip?w-x:x+1,y+1,1,1)}}});outline(cv);return cv}
const DOG=[['..............aa..','..............aaa.','a............aakaa','.a..........baaaak','.baaaaaaaaaaaaa...','.aaaaaaaaaaaaaa...','.abbbbbbbbbbaaa...','..a.a......a.a....','..a..a.....a..a...'],
           ['a.............aa..','a.............aaa.','.a...........aakaa','.a..........baaaak','.baaaaaaaaaaaaa...','.aaaaaaaaaaaaaa...','.abbbbbbbbbbaaa...','...aa.......aa....','...aa.......aa....']];
const DUCK=[['....yy....','...ykyy...','.oooyyy...','....yyyy.y','..yyyyyyyy','..yyynyyyy','...yyyyyy.','....o.o...'],['....yy....','...ykyy...','.oooyyy...','....yyyy.y','..yyyyyyyy','..yyynyyyy','...yyyyyy.','.....oo...']].map(f=>f.map(r=>[...r.padEnd(10,'.')].reverse().join('')));
const BDOG=DOG.map(f=>['.............ll...','............llll..','...........llllll.',...f.map((r,i)=>r)]);
const PENG=[['...kkk...','..kkkkk..','..kwkkooo','..kkkkk..','.kkwwwkk.','.kwwwwwk.','.kwwwwwk.','..kwwwk..','..oo.oo..'],['...kkk...','..kkkkk..','..kwkkooo','..kkkkk..','.kkwwwkk.','kkwwwwwkk','.kwwwwwk.','..kwwwk..','...ooo...']];
const HEN=[['......rr..','......www.','n....wwkoo','ww..wwwwr.','wwwwwwww..','.wwnnwww..','..wwwww...','...o.o....'],['......rr..','......www.','n....wwkoo','ww..wwwwr.','wwwwwwww..','.wwnnwww..','..wwwww...','....oo....']];
const CAT=[['.........o.o..','.o.......ooo..','.o......okoko.','.oo....ooooop.','..oobooboooo..','...ooboobooo..','...ooooooooo..','...o.o...o.o..','...o.o...o.o..'],['o........o.o..','.o.......ooo..','.o......okoko.','.oo....ooooop.','..oobooboooo..','...ooboobooo..','...ooooooooo..','....oo....oo..','....oo....oo..']];
const animal=f=>({r:f.map(x=>strSprite(x)),l:f.map(x=>strSprite(x,true))});

function balloon(c){const cv=mk(15,30),g=cv.getContext('2d');const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  R(4,1,7,1,c);R(2,2,11,3,c);R(1,4,13,6,c);R(2,10,11,2,c);R(4,12,7,2,c);R(6,14,3,1,c);R(4,3,2,3,'#ffffff');R(11,5,2,5,shade(c,-.25));outline(cv);
  R(7,16,1,14,'#f2f0e6');return cv}
function kite(){const cv=mk(26,44),g=cv.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};for(let y=0;y<20;y++){const w=y<8?y+1:Math.max(1,(20-y)*.75|0);R(16-w,2+y,w,1,y<8?'#ff5fa2':'#28b0d8');R(16,2+y,w,1,y<8?'#ffd21f':'#e8442e')}outline(cv);for(let i=0;i<20;i++)R(16-i*.7,23+i,1,1,'#f2f0e6');R(10,27,4,2,'#ffd21f');R(7,33,4,2,'#ff5fa2');return cv}
function umbrella(c,c2){const cv=mk(34,22),g=cv.getContext('2d');const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  const rows=[4,8,12,14,15,16,16,16,16,15];rows.forEach((r,i)=>{for(let x=-r;x<r;x++){const seg=Math.floor((x/r+1)*3);R(17+x,2+i,1,1,seg%2?c2:c)}});
  for(let x=-15;x<15;x+=6){R(17+x,12,4,1,c)}for(let i=0;i<5;i++)R(19+i,4+i,1,4,'rgba(0,0,0,.12)');R(16,0,2,2,'#f2f0e6');outline(cv);return cv}

// ---------- things that want your attention ----------
function pixelText(g,t,x,y,c,size=10){const w=Math.ceil(t.length*size*.7)+4,cv=mk(w,size+6),q=cv.getContext('2d',{willReadFrequently:true});q.font=size+'px "Jersey 10",monospace';q.textBaseline='top';q.fillStyle='#fff';q.fillText(t,1,1);const im=q.getImageData(0,0,w,size+6),d=im.data;let r=0;for(let j=0;j<size+6;j++)for(let i=0;i<w;i++){const k=(j*w+i)*4;if(d[k+3]>110){r=Math.max(r,i);if(g){g.fillStyle=c;g.fillRect(x+i,y+j,1,1)}}}return r+1}
function ufoSprite(){const c=mk(74,34),g=c.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};
  for(let y=0;y<12;y++){const w=Math.sqrt(1-((12-y)/13)**2)*17|0;R(37-w,2+y,w*2,1,y<4?'#d6fbff':'#7fe0f0');R(37+w-6,2+y,5,1,'#4fb4cc')}R(33,8,8,6,'#8be04a');R(34,9,2,2,OL);R(38,9,2,2,OL);R(35,12,4,1,OL);
  for(let y=0;y<14;y++){const w=Math.sqrt(1-((y-6)/8)**2)*35|0;R(37-w,13+y,w*2,1,y<4?'#e9e6f5':y<8?'#b3adc9':'#7a7396')}for(let i=0;i<7;i++)R(8+i*9,19,4,3,['#ff5fa2','#ffd21f','#28d0d8'][i%3]);R(26,27,22,3,'#ffe98a');outline(c);return c}
function planeSprite(text){const tw=pixelText(null,text,0,0,'#000',20),c=mk(tw+104,40),g=c.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)},b=tw+18;
  R(1,8,tw+14,26,'#f2f0e6');for(let i=0;i<5;i++)R(1+i*2,8+i*3,3,3,'#e8442e');R(1,8,tw+14,2,'#e8442e');R(1,32,tw+14,2,'#e8442e');pixelText(g,text,8,9,'#171420',20);R(b-3,20,18,1,'#f2f0e6');
  R(b+16,14,50,13,'#ffc21f');R(b+62,16,10,9,'#ffc21f');R(b+16,23,50,4,'#d99a10');R(b+14,5,10,12,'#e8442e');R(b+40,10,14,5,'#7fe0f0');R(b+30,20,30,5,'#e8442e');R(b+72,10,3,20,'#d8d4e6');R(b+36,27,4,6,'#3a3a4a');R(b+54,27,4,6,'#3a3a4a');outline(c);return c}
function arrowSprite(text,on){const c=mk(64,62),g=c.getContext('2d'),R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x,y,w,h)};const a=on?'#ff3f7a':'#ffd21f',b=on?'#ffd21f':'#ff3f7a';
  R(4,2,56,26,a);R(24,28,16,10,a);for(let i=0;i<20;i++)R(12+i,38+i,40-i*2,1,a);R(7,5,50,20,'#2a1035');const w=pixelText(null,text,0,0,'#000',16);pixelText(g,text,32-(w>>1),5,on?'#ffffff':'#ffd21f',16);
  for(let i=0;i<14;i++){R(5+i*4,3,2,2,i%2?'#ffffff':b);R(5+i*4,25,2,2,i%2?b:'#ffffff')}outline(c);return c}
function tubeFrames(col){const N=10,c=mk(56*N,96),g=c.getContext('2d');const R=(x,y,w,h,k)=>{g.fillStyle=k;g.fillRect(x|0,y|0,w,h)},dk=shade(col,-.22),lt=shade(col,.3);
  for(let f=0;f<N;f++){const o=f*56,t=f/N*6.2832,bx=y=>28+Math.sin(t+y*.075)*(y*.13)+Math.sin(t*2+y*.05)*y*.035;R(o+18,88,20,7,'#3a3a4a');R(o+20,86,16,2,'#8a8798');
    for(let y=0;y<66;y++){const x=o+bx(y);R(x-6,86-y,12,1,col);R(x+3,86-y,3,1,dk);R(x-5,86-y,2,1,lt)}
    const hx=o+bx(66);for(let i=0;i<7;i++){R(hx-6+i*2,14-(f+i)%3*2-3,1,6,'#ffd21f')}R(hx-5,24,4,4,'#fff');R(hx+1,24,4,4,'#fff');R(hx-4+(f%2),25,2,2,OL);R(hx+2+(f%2),25,2,2,OL);R(hx-4,31,8,3,OL);R(hx-3,31,6,1,'#fff');
    for(const s of[-1,1]){let ax=o+bx(46)+s*6,ay=40;for(let i=0;i<18;i++){ax+=s*.75;ay-=Math.sin(t*2+s*1.3+i*.2)*1.5;ax=Math.max(o+2,Math.min(o+52,ax));R(ax-1,ay,4,4,i%2?col:dk)}}}
  outline(c);return{a:c,N,w:56,h:96}}

const BATS=[['k...........k','kk...k.k...kk','kkkk.kkk.kkkk','.kkkkkkkkkkk.','....kkkkk....','.....k.k.....'],['.....k.k.....','..kkkkkkkkk..','.kkkkkkkkkkk.','kkk..kkk..kkk','kk....k....kk','k...........k']];
const GULLS=[['ww.........ww','.www.....www.','...wwwwwww...','.....www.....'],['.....www.....','..wwwwwwwww..','.nnn.....nnn.','nn.........nn']];
const COSTUMES=[()=>({top:'#f7f5ff',pat:'ghost',bottom:'#f7f5ff',hat:'ghost',skin:'#f7f5ff',hairStyle:'bald',shoe:'#2b2b3a',leg:'long',hold:pick([null,'bag'])}),
  ()=>({top:'#2b2b3a',pat:'bones',bottom:'#2b2b3a',hat:'skull',skin:'#f7f5ff',hairStyle:'bald',shoe:'#2b2b3a',long:true,leg:'long',hold:null}),
  ()=>({top:pick(['#3b2a55','#2b2b3a','#2f6b3f']),pat:'solid',leg:'dress',long:true,hat:'wizard',hatc:'#33264a',hairStyle:'long',hair:pick(['#8f2f1e','#2a1b1c','#7be04a']),skin:pick(['#8fd05a',...SKIN]),hold:pick([null,'bag'])}),
  ()=>({top:pick(['#2b2b3a','#5a3a1e','#2f6b3f']),pat:'solid',long:true,leg:'long',bottom:'#2b2b3a',hat:'pumpkin',hairStyle:'bald',hold:pick([null,'bag'])}),
  ()=>({top:'#2b2b3a',pat:'open',top2:'#b3342e',long:true,leg:'long',bottom:'#2b2b3a',hat:null,hair:'#171420',hairStyle:'flat',skin:'#e9e6f5',hold:null})];
