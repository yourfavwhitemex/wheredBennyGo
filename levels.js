// Six locations. Each one paints its ground, places props and sets the crowd and its twist.
const seeded=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
let W0=720,H0=1120;
const G={ // ground brushes
  fill(g,c,x=0,y=0,w=W0,h=H0){g.fillStyle=c;g.fillRect(x,y,w,h)},
  speck(g,R,cs,n,x=0,y=0,w=W0,h=H0,s=2){for(let i=0;i<n;i++){g.fillStyle=cs[R()*cs.length|0];g.fillRect(x+R()*w|0,y+R()*h|0,1+R()*s|0,1)}},
  blob(g,R,c,cx,cy,rx,ry){g.fillStyle=c;for(let y=-ry;y<=ry;y+=2){const w=rx*Math.sqrt(1-(y/ry)**2)*(0.9+R()*.12);g.fillRect(cx-w|0,cy+y|0,w*2|0,2)}},
  crack(g,R,c,x,y,n){g.fillStyle=c;for(let i=0;i<n;i++){g.fillRect(x|0,y|0,2,1);x+=R()*3;y+=R()*3-1.2}},
  tiles(g,a,b,s,x,y,w,h){for(let j=0;j*s<h;j++)for(let i=0;i*s<w;i++){g.fillStyle=(i+j)%2?a:b;g.fillRect(x+i*s,y+j*s,Math.min(s,w-i*s),Math.min(s,h-j*s))}},
  planks(g,R,x,y,w,h,cs,gap){for(let j=0;j<h;j+=9){let i=-R()*60;while(i<w){const l=50+R()*40;g.fillStyle=cs[R()*cs.length|0];const a=Math.max(0,i),b=Math.min(w,i+l);if(b>a)g.fillRect(x+a|0,y+j,b-a|0,8);g.fillStyle=gap;g.fillRect(x+Math.min(w-1,i+l)|0,y+j,1,8);i+=l+1}g.fillStyle=gap;g.fillRect(x,y+j+8,w,1)}},
  grass(g,R,x,y,w,h,a='#5fa03a',b='#4f8f34',c='#7dba4a'){G.fill(g,a,x,y,w,h);for(let i=0;i<w*h/420;i++)G.blob(g,R,R()<.6?b:c,x+R()*w,y+R()*h,3+R()*9,2+R()*4);
    for(let i=0;i<w*h/160;i++){const px=x+R()*w|0,py=y+R()*h|0;g.fillStyle=R()<.5?c:'#3f7a2c';g.fillRect(px,py,1,2);g.fillRect(px+2,py+1,1,1)}}
};
// ---------- the swap meet: sun-bleached lot, sarape blankets, bright canopies and a lowrider show ----------
const SW={
  rugs:[['#d8362c','#ffc21f','#f4efe2','#1f7fd6'],['#1f7fd6','#f4efe2','#ff8a1f','#0f4f96'],['#ff6fa5','#fff0c9','#d8362c','#ffb21f'],['#12a594','#f4efe2','#ffc21f','#0b6b62'],['#ff8a1f','#d8362c','#ffe08a','#8a2b1c'],['#f4efe2','#d8362c','#1f7fd6','#c9bfa8']],
  rug(g,R,x,y,w,h,i){const c=SW.rugs[i%6];G.fill(g,'#6f665f',x+2,y+2,w,h);G.fill(g,c[0],x,y,w,h);for(let k=5,j=0;k<w-4;j++){const s=[3,2,6,2,4][j%5];G.fill(g,c[1+j%3],x+k,y,s,h);k+=s+[3,5,4][j%3]}g.fillStyle=c[1];for(let k=y;k<y+h;k+=2){g.fillRect(x-2,k,2,1);g.fillRect(x+w,k,2,1)}},
  junk(g,R,x,y,w,h){for(let j=0;j<h-7;j+=11)for(let i=3;i<w-9;i+=11){if(R()<.16)continue;const a=x+i+(R()*3|0),b=y+3+j+(R()*2|0),c=['#e8442e','#ffc21f','#f4f0e4','#2c2a3a','#1f9fd6','#ff7fae','#c97a3a','#2fae78'][R()*8|0],k=R()*6|0;g.fillStyle='#2b2333';
    if(k===0){g.fillRect(a,b,8,6);g.fillStyle=c;g.fillRect(a+1,b+1,6,4);g.fillStyle='#cfe9f2';g.fillRect(a+2,b+2,3,2)}else if(k===1){g.fillRect(a+1,b,5,7);g.fillStyle=c;g.fillRect(a+2,b+1,3,5)}else if(k===2){g.fillRect(a,b+1,9,5);g.fillStyle=c;g.fillRect(a+1,b+2,3,3);g.fillRect(a+5,b+2,3,3)}
    else if(k===3){g.fillRect(a+1,b+1,6,6);g.fillStyle=c;g.fillRect(a+2,b+2,4,4);g.fillStyle='#fff';g.fillRect(a+2,b+2,1,1)}else if(k===4){g.fillRect(a,b,9,7);g.fillStyle=c;g.fillRect(a+1,b+1,7,2);g.fillStyle='#f4f0e4';g.fillRect(a+1,b+4,7,2)}else{g.fillRect(a+2,b,4,3);g.fillRect(a,b+3,8,4);g.fillStyle=c;g.fillRect(a+3,b+1,2,2);g.fillRect(a+1,b+4,6,2)}}},
  lot(g,R,lines){G.fill(g,'#aca08f');G.speck(g,R,['#b9ae9c','#9f9382','#c4baa8','#95897a'],17000);
    for(let i=0;i<34;i++)G.blob(g,R,i%3?'#a29685':'#b8ac99',R()*W0,60+R()*(H0-60),16+R()*40,6+R()*12);for(let i=0;i<14;i++)G.blob(g,R,'#857a70',R()*W0,90+R()*(H0-100),4+R()*9,2+R()*4);
    for(let i=0;i<30;i++)G.crack(g,R,'#857a70',R()*W0,R()*H0,12+R()*30);
    g.fillStyle='#fff3cf';for(const y of lines)for(let x=26;x<W0;x+=46)g.fillRect(x,y,2,62);
    G.fill(g,'#d3a862',0,0,W0,40);G.speck(g,R,['#bf924c','#e6c281','#a97e40'],1800,0,0,W0,40);for(let x=0;x<W0;x+=16){G.fill(g,'#e8442e',x,40,8,5);G.fill(g,'#fff6e0',x+8,40,8,5)}G.fill(g,'#7e7268',0,45,W0,2)},
  carpet(g,x,y,w,h){G.fill(g,'#6f665f',x+3,y+3,w,h);G.fill(g,'#ffc21f',x,y,w,h);G.tiles(g,'#fbf6ea','#2a2533',14,x+4,y+4,w-8,h-8);G.fill(g,'#d8362c',x+18,y+18,w-36,h-36);G.fill(g,'#b9271f',x+18,y+h-22,w-36,4);g.fillStyle='#ffc21f';g.fillRect(x+22,y+22,w-44,2);g.fillRect(x+22,y+h-26,w-44,2)},
  paper(g,R,y0,y1){for(let i=0;i<150;i++){g.fillStyle=['#fffaf0','#e8442e','#ffc21f','#1f9fd6','#ff7fae'][i%5];g.fillRect(R()*W0|0,y0+R()*(y1-y0)|0,R()<.4?3:2,2)}},
  row(P,R,xs,y,o){const st=['stallR','stallB','stallY','stallP','stallO','stallG'],sm=['jTv','jRadio','jWasher','jTire','jPlant','jCart','box','jTub','jMann','jCactus'],big=['rack','ctable','jSofa','jBooks','fruit','dflow','jChair','jFreezer','bread','boxes'];
    xs.forEach((x,i)=>{const sp=o.special&&o.special[i];if(sp){P(sp,x,y,{poi:1});return}if((i+o.k)%3===2){P(big[(i*3+o.k*4)%10],x,y,{poi:1});P(sm[(i*3+o.k)%10],x+36,y-2)}else{P(st[(i+o.k*2)%6],x,y,{poi:1});P(sm[(i*7+o.k*3)%10],x+40,y-3);if((i+o.k)%2)P(sm[(i*5+o.k*2+4)%10],x-38,y+1)}})},
  rugs2(g,R,xs,y,k){xs.forEach((x,i)=>{const w=68+((i*13+k*7)%3)*10,h=((i+k)%3?26:36);SW.rug(g,R,x-w/2|0,y+7,w,h,i+k*2);SW.junk(g,R,x-w/2|0,y+7,w,h)})}
};
const swX=(a,b,n)=>Array.from({length:n},(_,i)=>a+(b-a)*i/(n-1)|0);
const swRows=()=>isWideSwap()?[[256,swX(84,W0-84,Math.round((W0-168)/112)+1),0],[408,swX(84,W0-84,Math.round((W0-168)/112)+1).filter(x=>Math.abs(x-W0/2)>SW.half+48),1],[566,swX(132,W0-132,Math.round((W0-264)/112)+1),2]]:[[258,swX(76,644,6),0],[418,swX(116,604,5),1],[770,swX(76,644,6),2],[930,swX(116,604,5),3]];
const isWideSwap=()=>H0<W0;SW.half=196;
const swapGround=(g,R)=>{const L=isWideSwap();SW.lot(g,R,L?[60,616]:[60,1010]);for(const[y,xs,k]of swRows())SW.rugs2(g,R,xs,y,k);if(L)SW.carpet(g,(W0>>1)-SW.half,330,SW.half*2,104);else SW.carpet(g,96,498,528,152);SW.paper(g,R,130,H0-100)};
const swapProps=(P,R)=>{const L=isWideSwap(),cars=['sedan0','suv0','truck0','hatch0','van0','sedan1'],n=(W0-60)/46|0,by=L?676:1072;
  for(let i=0;i<=n;i++){if(i%7!==3)P(cars[R()*6|0],50+i*46,118);if(i%6!==2&&Math.abs(i-n/2)>1.6)P(cars[R()*6|0],50+i*46,by)}
  for(let x=70,i=0;x<W0;x+=100,i++)P(['treeL','palm6','jCactus','palm6'][i%4],x,40);
  for(const[y,xs,k]of swRows()){const s={};if(k===0)s[xs.length>>1]='hotdog';if(k===1)s[xs.length-1]='drinks';if(k===2)s[1]='hotdog';if(k===(L?1:3))s[0]='info';SW.row(P,R,xs,y,{k,special:s})}
  if(L){const c=W0>>1;[['lowP',-138],['lowG',-46],['lowT',46],['lowW',138]].forEach(([k,d])=>P(k,c+d,402,{poi:1}));P('jSpeaker',c-SW.half-14,430);P('jSpeaker',c+SW.half+14,430)}
  else{[['lowP',190,566],['lowT',360,566],['lowG',530,566],['lowW',275,626],['lowG',445,626]].forEach(([k,x,y])=>P(k==='lowG'&&y>600?'lowP':k,x,y,{poi:1}));P('jSpeaker',80,644);P('jSpeaker',640,644)}};
const swapFlags=()=>{const c=W0>>1,y=isWideSwap()?[182,318,470]:[184,330,484,690,846];return y.flatMap((v,i)=>i%2?[[30,v,c-90,v],[c-80,v,c+80,v],[c+90,v,W0-30,v]]:[[30,v,c-10,v],[c+10,v,W0-30,v]])};
const LEVELS=[
{ id:'swap',name:'The swap meet',paper:'#ffe100',time:120,crowd:264,looks:7,music:'t_swap',
  twist:'He said he was “just looking.” That was an hour ago.',
  quip:'What? I was about to buy a second waffle iron.',
  ground:swapGround,props:swapProps,get bunting(){return swapFlags()}},

{ id:'beach',name:'The boardwalk',paper:'#4fc8ff',time:130,crowd:299,looks:14,music:'t_beach',sea:196,skaters:12,
  twist:'Skaters come through fast. He’s wearing a windbreaker at the beach, so that helps.',
  quip:'I got sand in the keys. Is that bad?',
  ground(g,R){G.fill(g,'#1f86c9',0,0,W0,210);G.fill(g,'#2f9fd8',0,90,W0,60);G.fill(g,'#49bbe2',0,150,W0,46);
    G.fill(g,'#f0d394',0,196,W0,400);G.fill(g,'#d2ac6c',0,190,W0,18);G.speck(g,R,['#e2c07c','#f8e2ae','#d9b36c'],15000,0,210,W0,380);
    for(let i=0;i<60;i++)G.blob(g,R,'#e6c681',R()*W0,230+R()*340,8+R()*22,3+R()*5);
    const tw=['#e8442e','#1f7fd6','#2f9e57','#f58bb0','#ffc21f'];for(let i=0;i<34;i++){const x=24+R()*655|0,y=250+R()*210|0,c=tw[R()*5|0];G.fill(g,'#caa262',x+1,y+2,17,26);G.fill(g,c,x,y,17,26);G.fill(g,'#f2f0e6',x,y+4,17,2);G.fill(g,'#f2f0e6',x,y+20,17,2)}
    G.planks(g,R,0,596,W0,214,['#b98a58','#c4955f','#ad7e4e','#bd9060'],'#8a5f3a');G.fill(g,'#6e4a2e',0,592,W0,4);G.fill(g,'#6e4a2e',0,810,W0,5);
    G.fill(g,'#6f6f7a',0,815,W0,74);G.speck(g,R,['#7a7a86','#64646e'],2500,0,815,W0,74);g.fillStyle='#ffd21f';for(let x=0;x<W0;x+=34)g.fillRect(x,851,18,2);
    G.grass(g,R,0,889,W0,H0-889);G.fill(g,'#d8d2c4',0,960,W0,44);G.speck(g,R,['#c9c2b2','#e6e0d2'],1500,0,960,W0,44);g.fillStyle='#b9b2a2';for(let x=0;x<W0;x+=44)g.fillRect(x,960,1,44)},
  props(P,R){ P('sail',180,120,{solid:0});P('boat',420,96,{solid:0});P('sail',620,150,{solid:0});
    for(let i=0;i<12;i++){const x=54+i*55+R()*16,y=290+R()*200;P(['bum1','bum2','bum3'][i%3],x,y,{poi:R()<.5});P(['chair1','chair3','chair5'][R()*3|0],x+26,y+6)}
    P('lg2',300,268);P('cabin',590,330);P('surf1',90,560);P('surf4',108,562);P('surf1',690,560);
    P('shop2',90,628,{poi:1});P('shop1',214,628,{poi:1});P('drinks',312,628,{poi:1});P('shop2',432,628,{poi:1});P('hotdog',546,628,{poi:1});P('shop1',650,628,{poi:1});
    for(let x=60;x<W0;x+=170){P('bench',x,806,{poi:1});P(['palm3','palm6','palm9','palm1'][(x/170|0)%4],x+80,822);P('trash',x+34,804)}
    for(let x=80;x<W0;x+=210){P('palm9',x,948);P('picnic1',x+100,940,{poi:1})}
    for(let x=50;x<W0;x+=130)P(['picnic2','tree','flowers','treeL','bench'][(x/130|0)%5],x,1086,{poi:R()<.6})}},

{ id:'arcade',name:'The arcade',paper:'#ff6fb0',time:130,crowd:290,looks:20,music:'t_arcade',dance:1,
  twist:'When the dance song hits, everybody dances. Benny has never once been on beat.',
  quip:'I have ONE token left. One. Give me a minute.',
  light:{amb:[188,176,232],pools:R=>{const a=[];for(let x=90;x<W0;x+=130)for(let y=210;y<H0;y+=165)a.push([x,y,96,x/130%3|0]);return a}},
  ground(g,R){G.fill(g,'#2e2352');G.speck(g,R,['#3a2d66','#261c46'],9000);
    const c=['#ff5fa2','#28d0d8','#ffd21f','#7be04a','#9a6bff'];
    for(let i=0;i<520;i++){const x=R()*W0|0,y=90+R()*(H0-90)|0;g.fillStyle=c[R()*5|0];const k=R()*4|0;
      if(k===0)for(let j=0;j<9;j++)g.fillRect(x+j*2,y+(Math.sin(j*1.3)*2.4|0),2,2);else if(k===1){for(let j=0;j<5;j++)g.fillRect(x-j,y+j,j*2+1,1)}else if(k===2){g.fillRect(x,y,7,2);g.fillRect(x+5,y+2,2,5);g.fillRect(x+5,y+5,6,2)}else{g.fillRect(x+1,y,3,1);g.fillRect(x,y+1,1,3);g.fillRect(x+4,y+1,1,3);g.fillRect(x+1,y+4,3,1)}}
    G.fill(g,'#4a3c86',0,0,W0,92);for(let y=0;y<90;y+=12)G.fill(g,'#54459a',0,y,W0,2);G.fill(g,'#28d0d8',0,64,W0,3);G.fill(g,'#ff5fa2',0,70,W0,3);G.fill(g,'#1c1438',0,88,W0,6);
    G.fill(g,'#15102a',W0/2-102,isLand?288:496,204,164)},
  floor:[260,498,10,8,20],
  props(P,R){ const m=['arcade','slot','pinball','arcade','claw','arcade','vend','ticket'];let k=0;
    for(let x=34;x<W0-20;x+=36)P(m[k++%8],x,116,{poi:k%2});
    for(const y of[268,412,770,914])for(let b=0;b<3;b++)for(let i=0;i<6;i++){if((y===412||y===770)&&b===1&&0)continue;P(m[(k+++b)%8],62+b*226+i*29,y,{poi:i%2})}
    for(const x of[52,140,580,668]){P('airhockey',x,540,{poi:1});P('hoops',x,640,{poi:1})}
    P('dance',214,560,{poi:1});P('dance',506,560,{poi:1});P('wheel',360,1050,{poi:1});
    for(let x=50;x<310;x+=62)P('prizes',x,1050,{poi:1});for(let x=430;x<700;x+=62)P(x%124<62?'prizes':'gacha',x,1050,{poi:1});}},

{ id:'fair',name:'The county fair',paper:'#ff9a2e',time:140,crowd:299,looks:20,music:'t_fair',fireworks:1,
  twist:'It’s dark out there. Watch the crowd when the fireworks go off.',
  quip:'They let me ride it eleven times. Eleven.',
  light:{amb:[62,58,134],pools:R=>{const a=[];for(const[x,y]of LAMPS)a.push([x,y,104,0]);for(const[x,y,r]of[[165,330,150],[545,330,150],[360,560,110],[120,650,100],[600,650,100],[360,850,120],[150,930,90],[570,930,90]])a.push([x,y,r,0]);return a}},
  ground(g,R){G.grass(g,R,0,0,W0,H0,'#5c9440','#4c8236','#74aa4c');
    const d='#c9a26a';const path=(x,y,w,h)=>{G.fill(g,'#a98450',x-2,y-2,w+4,h+4);G.fill(g,d,x,y,w,h);G.speck(g,R,['#b88f58','#d9b57e','#a98450'],w*h/60|0,x,y,w,h);for(let i=0;i<(w+h)/6;i++){G.blob(g,R,d,x+R()*w,R()<.5?y:y+h,6,3);G.blob(g,R,d,R()<.5?x:x+w,y+R()*h,3,6)}};
    path(40,350,640,92);path(40,690,640,92);path(300,120,120,1006);path(40,350,70,430);path(610,350,70,430);path(100,960,520,70);
    for(let i=0;i<70;i++){g.fillStyle=['#f2f0e6','#e8442e','#ffc21f'][i%3];g.fillRect(50+R()*620|0,355+R()*420|0,3,2)}},
  props(P,R){ P('tent',165,330,{poi:1});P('ferris',545,326,{poi:1});P('gate',360,1098,{solid:0});
    for(const[k,x,y]of[['hotdog',150,560],['drinks',217,560],['wheel',274,556],['stallR',452,560],['hoops',502,556],['hotdog',558,560],
      ['stallG',150,880],['drinks',213,880],['prizes',270,876],['stallR',452,880],['wheel',506,876],['bread',554,876],['drinks',612,880],
      ['toilets',62,900],['info',678,900],['picnic1',150,660],['picnic2',240,660],['picnic1',470,660],['picnic2',560,660],['stallG',668,250]])P(k,x,y,{poi:1});
    for(const[x,y]of LAMPS)P('lantern',x,y);
    for(let x=40;x<W0;x+=92)P(x%184<92?'treeL':'tree',x,70+(x*7%30));for(let x=40;x<280;x+=80){P('tree',x,1090);P('treeL',x+410,1092)}
    P('bench',130,1060,{poi:1});P('bench',590,1060,{poi:1})},
  strings:[[110,470,290,470],[430,470,610,470],[290,470,430,470],[110,800,290,800],[430,800,610,800],[290,800,430,800],[300,950,420,950]]},

{ id:'rain',name:'Rained-out block party',paper:'#8fe04a',time:140,crowd:290,looks:20,music:'t_rain',rain:1,umb:.6,
  twist:'Umbrellas everywhere. Benny didn’t bring one. Benny never brings one.',
  quip:'It’s a WINDbreaker. Nobody said anything about rain.',
  light:{amb:[128,134,186],pools:R=>[60,230,400,570].flatMap(x=>[[x,300,92,0],[x+80,720,92,0]]).concat([[150,560,90,0],[360,560,90,0],[580,560,90,0],[220,930,80,0],[490,930,80,0]])},
  ground(g,R){G.fill(g,'#5b5a68');G.speck(g,R,['#666574','#504f5c','#6f6e7e'],14000);
    G.fill(g,'#a7a3a6',0,190,W0,120);G.fill(g,'#a7a3a6',0,880,W0,240);g.fillStyle='#8f8b90';for(let x=0;x<W0;x+=40){g.fillRect(x,190,1,120);g.fillRect(x,880,1,240)}for(const y of[230,270,920,960,1000,1040,1080])g.fillRect(0,y,W0,1);
    G.fill(g,'#d2cdca',0,306,W0,4);G.fill(g,'#7d7a80',0,310,W0,3);G.fill(g,'#d2cdca',0,877,W0,4);G.fill(g,'#7d7a80',0,874,W0,3);
    g.fillStyle='#d9b83a';for(let x=0;x<W0;x+=60)g.fillRect(x,594,34,3);
    for(const x of[70,616])for(let y=330;y<860;y+=18){g.fillStyle='#c9c6c8';g.fillRect(x,y,34,8)}
    for(let i=0;i<40;i++){const x=R()*W0,y=330+R()*520,r=10+R()*26;G.blob(g,R,'#46506e',x,y,r,r*.36);G.blob(g,R,'#5f7096',x-2,y-1,r*.7,r*.2);g.fillStyle='#a9bfe0';g.fillRect(x-r*.3|0,y-2|0,r*.4|0,1)}},
  props(P,R){ let x=61;for(const k of'ABCDFH')P('bld'+k,x,204),x+=119.6;
    for(let i=0;i<4;i++){P('streetl',60+i*170,304);P('streetl',140+i*170,884)}
    for(const[k,x]of[['hotdog',104],['stallG',184],['shop1',498],['stallR',588],['drinks',662]])P(k,x,470,{poi:1});
    for(const[k,x]of[['stallR',100],['bread',172],['fruit',232],['stallG',300],['drinks',432],['dflow',500],['stallR',566],['hotdog',642]])P(k,x,716,{poi:1});
    P('taxi',340,404);P('delivery',160,850);P('police',590,846);P('sedan',370,850);P('dumpster',44,310);P('hydrant',300,304);P('hydrant',640,304);
    for(let x=60;x<W0;x+=112)P(['tree','bench','treeL','trash','bench','tree','hydrant','treeL'][(x/112|0)%8],x,980,{poi:1});
    for(const x of[150,360,570])P('picnic2',x,1076,{poi:1});for(const x of[50,255,465,675])P('treeL',x,1090);P('cone',284,410);P('cone',396,410)}},

{ id:'grave',name:'Haunted graveyard',paper:'#7df0b8',time:140,crowd:270,looks:16,music:'t_grave',costumes:.36,bank:1,bolts:1,no:['ghost','bones','wizard'],
  twist:'It’s a costume party, and the fog keeps rolling through. Benny came as Benny.',
  quip:'People keep saying “great costume.” I got dressed at home.',
  geo(){const c=W0/2;if(!isLand)return{c,m:262,paths:[[300,240,120,880],[40,352,640,70],[40,722,640,70],[40,352,64,440],[616,352,64,440]],plots:[[112,440,288,716],[432,440,608,716],[150,160,262,340],[458,160,570,340],[440,806,690,1010]],
      lamps:[348,436,716,806].flatMap(y=>[110,290,430,610].map(x=>[x,y])).concat([[290,990],[430,990]]),crypts:[['gCrypt',84,330],['gCryptB',638,330]],party:[[84,884],[156,884],[232,884],[110,1010],[210,1010]],altar:[566,1066],fence:[100,1106],
      pumps:[[330,300],[390,300],[60,440],[660,440],[330,450],[395,690],[120,820],[262,820],[330,1060],[392,1060]]};
    const a=[110,c-70,c+70,W0-110];if(c-180>260){a.splice(1,0,(110+c-70)/2|0);a.splice(4,0,W0-((110+c-70)/2|0))}
    return{c,m:244,paths:[[c-60,226,120,480],[40,300,W0-80,66],[40,536,W0-80,62],[40,300,64,298],[W0-104,300,64,298]],plots:[[118,384,c-74,530],[c+74,384,W0-118,530],[150,120,c-90,290],[c+90,120,W0-150,290]],
      lamps:[296,382,530,612].flatMap(y=>a.map(x=>[x,y])),crypts:[['gCrypt',90,286],['gCryptB',W0-90,286]],party:[[130,684],[206,684],[284,684],[362,684]],altar:[W0-210,680],fence:[100,700],
      pumps:[[c-32,282],[c+32,282],[60,400],[W0-60,400],[c-30,390],[c+34,520],[80,620],[W0-80,620]]}},
  get light(){const L=LEVELS.find(l=>l.id==='grave');return{amb:[70,82,128],pools:()=>{const g=L.geo();return g.lamps.map(([x,y])=>[x,y,98,0]).concat(g.pumps.map(([x,y])=>[x,y,46,3]),[[g.altar[0],g.altar[1],96,3],[g.c,g.m+6,80,0]])}}},
  tubes(){return isLand?[[440,676,1]]:[[256,1046,2]]},
  kind:f=>{const g=LEVELS.find(l=>l.id==='grave').geo();f('grass',0,0,W0,H0);for(const r of g.paths)f('dirt',...r)},
  ground(g,R){const o=this.geo?this.geo():LEVELS.find(l=>l.id==='grave').geo();G.grass(g,R,0,0,W0,H0,'#4f6b3e','#41592f','#637f4a');
    for(const[x,y,w,h]of o.paths){G.fill(g,'#5c4f40',x-2,y-2,w+4,h+4);G.fill(g,'#857660',x,y,w,h);G.speck(g,R,['#75674f','#978871','#5c4f40'],w*h/50|0,x,y,w,h);for(let i=0;i<(w+h)/6;i++){G.blob(g,R,'#857660',x+R()*w,R()<.5?y:y+h,6,3);G.blob(g,R,'#857660',R()<.5?x:x+w,y+R()*h,3,6)}}
    for(let i=0;i<150;i++){g.fillStyle=['#a8562a','#c97a2a','#7a4a2a'][i%3];g.fillRect(R()*W0|0,110+R()*(H0-120)|0,2,1)}},
  props(P,R){const o=LEVELS.find(l=>l.id==='grave').geo(),st=['gs1','gs3','gs4','gs8','gs3','gs7','gs5','gs1','gs6','gs2','gs4'];
    for(let x=22;x<W0+20;x+=43){P(R()<.12?'gFenceD':'gFence',x,o.fence[0]);if(Math.abs(x-o.c)>72)P(R()<.14?'gFenceD':'gFence',x,o.fence[1])}
    for(let x=34;x<W0;x+=74)P(['gPine','gPineF','gPineC','gTrunk'][(x/74|0)%4],x+R()*10,58+R()*22);
    P('gMaus',o.c,o.m,{poi:1});for(const[k,x,y]of o.crypts)P(k,x,y,{poi:1});let k=0;
    for(const[x0,y0,x1,y1]of o.plots)for(let y=y0+36;y<=y1-14;y+=64)for(let x=x0+14;x<=x1-10;x+=50){const q=R();if(q<.1)continue;if(q<.16){P('gPineC',x,y+10);continue}P(st[k++%st.length],x,y,{poi:R()<.3});if(R()<.8)P(R()<.12?'gCoffin':'gMound',x,y+27)}
    ['hotdog','stallR','drinks','picnic1','picnic2'].forEach((n,i)=>o.party[i]&&P(n,...o.party[i],{poi:1}));
    const[ax,ay]=o.altar;P('gAltar',ax,ay,{poi:1});P('gFire',ax-46,ay-4);P('gFire',ax+46,ay-4);P('gColumn',ax-82,ay-4);P('gColumn',ax+82,ay-4);
    for(const[x,y]of o.lamps)P('gLamp',x,y);o.pumps.forEach(([x,y],i)=>P(i%2?'gPumpT':'gPump',x,y));
    if(isLand){P('gHay',470,690);P('gBench',o.c-120,690,{poi:1});P('gObel',o.c-88,250);P('gObel',o.c+88,250);P('gBench',o.c+130,690,{poi:1})}else{P('gHay',160,1070);P('gHay',60,1060);P('gObel',268,262);P('gObel',452,262);P('gBench',470,1064,{poi:1});P('gRocks',664,1060)}}},

{ id:'finale',name:'Everybody is Benny',paper:'#b08cff',time:150,crowd:326,looks:0,music:'t_finale',clones:1,
  twist:'Somebody at the swap meet sold two hundred copies of his outfit. Only the real one has the mustache AND tan shorts AND the yellow fanny pack.',
  quip:'I’ve never felt so understood.',
  ground(g,R){G.grass(g,R,0,0,W0,H0);const p='#e0d4b8';
    const ring=(r,ry,c)=>{g.fillStyle=c;for(let y=-ry;y<=ry;y++){const w=r*Math.sqrt(1-(y/ry)**2)|0;g.fillRect(360-w,540+y,w*2,1)}};
    G.fill(g,'#b8a888',316,0,88,H0);G.fill(g,'#b8a888',0,500,W0,84);G.fill(g,'#b8a888',50,180,620,60);G.fill(g,'#b8a888',50,860,620,60);G.fill(g,'#b8a888',50,180,60,740);G.fill(g,'#b8a888',610,180,60,740);ring(206,138,'#b8a888');
    G.fill(g,p,319,0,82,H0);G.fill(g,p,0,503,W0,78);G.fill(g,p,53,183,614,54);G.fill(g,p,53,863,614,54);G.fill(g,p,53,183,54,734);G.fill(g,p,613,183,54,734);ring(203,135,p);
    g.fillStyle='#d0c2a2';for(let i=0;i<2600;i++){const x=R()*W0|0,y=R()*H0|0;const d=g.getImageData?1:1;if((x>319&&x<400)||(y>503&&y<580)||(((x-360)/203)**2+((y-540)/135)**2<1))g.fillRect(x,y,2,1)}
    for(let r=60;r<200;r+=26){g.fillStyle='#cdbf9e';for(let a=0;a<360;a+=1.2)g.fillRect(360+Math.cos(a/57.3)*r|0,540+Math.sin(a/57.3)*r*.665|0,1,1)}},
  props(P,R){ P('fountain',360,580,{jet:1});
    for(const[x,y]of[[206,470],[514,470],[236,640],[484,640]])P('bench',x,y,{poi:1});
    for(const[k,x,y]of[['hotdog',165,300],['drinks',238,300],['stallR',474,300],['stallG',548,300],['picnic1',150,415],['picnic2',228,372],['picnic1',492,372],['picnic2',568,415],['picnic1',150,730],['picnic2',236,784],['picnic1',484,784],['picnic2',568,730],['hotdog',165,840],['info',556,840],['drinks',500,1010],['stallR',226,1010]])P(k,x,y,{poi:1});
    for(let i=0;i<46;i++){const x=R()*W0,y=60+R()*1040;if(Math.abs(x-360)<74||Math.abs(y-560)<80||((x-360)/230)**2+((y-540)/165)**2<1||(x>30&&x<690&&(Math.abs(y-220)<56||Math.abs(y-900)<56))||((Math.abs(x-80)<48||Math.abs(x-640)<48)&&y>170&&y<930))continue;P(['treeL','tree','flowers','treeL','flowers'][i%5],x,y,{gap:1})}
    for(const[x,y]of[[310,250],[410,250],[310,850],[410,850],[120,490],[120,600],[600,490],[600,600]])P('lantern',x,y)}}
];
const LAMPS=[345,460,690,800].flatMap(y=>[110,290,430,610].map(x=>[x,y])).concat([[290,950],[430,950],[290,1050],[430,1050]]);
// ---------- sideways versions. Same six places, 700 tall, as wide as the screen needs. ----------
const across=(a,b,step,f)=>{const n=Math.max(1,Math.round((b-a)/step));for(let i=0;i<=n;i++)f(a+(b-a)*i/n,i,n)};
const LAND={
swap:{
  ground:swapGround,props:swapProps,get bunting(){return swapFlags()},
  tubes:()=>[[(W0>>1)-SW.half-44,440,0],[(W0>>1)+SW.half+44,440,1],[W0>>1,612,2]],
  kind:f=>{f('asphalt',0,0,W0,H0);f('dirt',0,0,W0,40)}},
beach:{lane:[572,606],
  ground(g,R){G.fill(g,'#1f86c9',0,0,W0,210);G.fill(g,'#2f9fd8',0,90,W0,60);G.fill(g,'#49bbe2',0,150,W0,46);
    G.fill(g,'#f0d394',0,196,W0,210);G.fill(g,'#d2ac6c',0,190,W0,18);G.speck(g,R,['#e2c07c','#f8e2ae','#d9b36c'],14000,0,210,W0,194);
    for(let i=0;i<60;i++)G.blob(g,R,'#e6c681',R()*W0,230+R()*160,8+R()*22,3+R()*5);
    const tw=['#e8442e','#1f7fd6','#2f9e57','#f58bb0','#ffc21f'];for(let i=0;i<W0/28;i++){const x=24+R()*(W0-65)|0,y=234+R()*120|0,c=tw[R()*5|0];G.fill(g,'#caa262',x+1,y+2,17,26);G.fill(g,c,x,y,17,26);G.fill(g,'#f2f0e6',x,y+4,17,2);G.fill(g,'#f2f0e6',x,y+20,17,2)}
    G.planks(g,R,0,406,W0,152,['#b98a58','#c4955f','#ad7e4e','#bd9060'],'#8a5f3a');G.fill(g,'#6e4a2e',0,402,W0,4);G.fill(g,'#6e4a2e',0,555,W0,5);
    G.fill(g,'#6f6f7a',0,560,W0,54);G.speck(g,R,['#7a7a86','#64646e'],2500,0,560,W0,54);g.fillStyle='#ffd21f';for(let x=0;x<W0;x+=34)g.fillRect(x,586,18,2);
    G.grass(g,R,0,614,W0,H0-614)},
  props(P,R){P('sail',W0*.2,120,{solid:0});P('boat',W0*.55,96,{solid:0});P('sail',W0*.86,150,{solid:0});
    across(54,W0-90,56,(x,i)=>{const y=276+R()*92;P(['bum1','bum2','bum3'][i%3],x+R()*14,y,{poi:R()<.5});P(['chair1','chair3','chair5'][R()*3|0],x+30,y+6)});
    P('lg2',W0*.36,262);P('cabin',W0*.8,330);P('surf1',W0-34,392);P('surf4',30,392);
    const s=['shop2','shop1','drinks','shop2','hotdog','shop1'],w=[126,98,76,126,76,98];let x=26,i=0;while(x+w[i%6]<W0-16){P(s[i%6],x+w[i%6]/2,440,{poi:1});x+=w[i%6]+14;i++}
    across(60,W0-60,170,(x,i)=>{P('bench',x,550,{poi:1});P('trash',x+30,548);if(i%2===0)P(['palm3','palm9','palm1'][i/2%3|0],x+84,564)});
    across(50,W0-50,120,(x,i)=>P(['picnic1','palm9','flowers','picnic2','treeL','bench'][i%6],x,684,{poi:i%6!==1&&i%6!==4&&i%6!==2}))},
  tubes:()=>[[W0*.47|0,462,2],[W0*.93|0,500,1]],
  kind:f=>{f('sand',0,0,W0,402);f('planks',0,402,W0,158);f('asphalt',0,560,W0,54);f('grass',0,614,W0,H0-614)}},
arcade:{
  light:{amb:[188,176,232],pools:()=>{const a=[];for(let x=90;x<W0;x+=130)for(let y=200;y<H0;y+=142)a.push([x,y,96,x/130%3|0]);return a}},
  get floor(){return[W0/2-100,290,10,8,20]},
  props(P,R){const m=['arcade','slot','pinball','arcade','claw','arcade','vend','ticket'],c=W0/2;let k=0;for(let x=34;x<W0-20;x+=36)P(m[k++%8],x,116,{poi:k%2});
    const n=Math.floor((W0-60)/216),s=(W0-n*145)/(n+1);for(const y of[242,556])for(let b=0;b<n;b++)for(let i=0;i<6;i++)P(m[(k+++b)%8],s+12+b*(145+s)+i*24.4,y,{poi:i%2});
    for(let d=196;c-d>40;d+=112)for(const q of[-1,1]){P('airhockey',c+q*d,344,{poi:1});P('hoops',c+q*(d+6),446,{poi:1})}
    P('dance',c-138,352,{poi:1});P('dance',c+138,352,{poi:1});P('wheel',c,678,{poi:1});for(let d=70;c-d>30;d+=62)for(const q of[-1,1])P(q<0||d%124<62?'prizes':'gacha',c+q*d,678,{poi:1})},
  tubes:()=>[],kind:f=>{f('carpet',0,0,W0,H0);f('polished',W0/2-102,288,204,164);f('concrete',0,0,W0,92)}},
fair:{
  lampAt(){const c=W0/2,a=[110,c-70,c+70,W0-110];if(c-180>260){a.splice(1,0,(110+c-70)/2);a.splice(4,0,W0-(110+c-70)/2)}const o=[];for(const y of[296,384,520,606])for(const x of a)o.push([x|0,y]);return{o,a}},
  get light(){return{amb:[62,58,134],pools:()=>LAND.fair.lampAt().o.map(([x,y])=>[x,y,104,0]).concat([[W0*.24,270,150,0],[W0*.76,270,150,0],[W0/2,450,120,0],[W0/2,650,100,0]])}},
  get strings(){const{a}=LAND.fair.lampAt(),o=[];for(const y of[394,530])for(let i=0;i<a.length-1;i++)o.push([a[i]|0,y,a[i+1]|0,y]);return o},
  ground(g,R){G.grass(g,R,0,0,W0,H0,'#5c9440','#4c8236','#74aa4c');const d='#c9a26a';
    for(const[x,y,w,h]of LAND.fair.paths()){G.fill(g,'#a98450',x-2,y-2,w+4,h+4);G.fill(g,d,x,y,w,h);G.speck(g,R,['#b88f58','#d9b57e','#a98450'],w*h/60|0,x,y,w,h);for(let i=0;i<(w+h)/6;i++){G.blob(g,R,d,x+R()*w,R()<.5?y:y+h,6,3);G.blob(g,R,d,R()<.5?x:x+w,y+R()*h,3,6)}}
    for(let i=0;i<70;i++){g.fillStyle=['#f2f0e6','#e8442e','#ffc21f'][i%3];g.fillRect(50+R()*(W0-100)|0,300+R()*290|0,3,2)}},
  paths:()=>[[40,300,W0-80,78],[40,528,W0-80,72],[W0/2-60,110,120,H0-120],[40,300,70,300],[W0-110,300,70,300]],
  props(P,R){const c=W0/2;P('tent',W0*.24,282,{poi:1});P('ferris',W0*.76,280,{poi:1});P('gate',c,694,{solid:0});
    if(W0>1050){P('stallG',W0*.24-150>40?W0*.24-150:60,240,{poi:1});P('hoops',W0*.76+130<W0-30?W0*.76+130:W0-40,240,{poi:1});P('picnic1',c-120,230,{poi:1});P('picnic2',c+120,230,{poi:1})}
    const k=['hotdog','stallR','wheel','drinks','stallG','hoops','bread','info','prizes','stallR','drinks','hotdog'];let i=0;
    across(150,c-104,78,x=>P(k[i++%12],x,500,{poi:1}));across(c+104,W0-150,78,x=>P(k[i++%12],x,500,{poi:1}));
    for(const[x,y]of LAND.fair.lampAt().o)P('lantern',x,y);
    for(let x=40;x<W0;x+=92)if(Math.abs(x-c)>80&&Math.abs(x-W0*.24)>90&&Math.abs(x-W0*.76)>80)P(x%184<92?'treeL':'tree',x,66+(x*7%40));
    for(let x=50;x<c-120;x+=96){P(['treeL','picnic1','tree','bench','picnic2'][(x/96|0)%5],x,684,{poi:(x/96|0)%5%2});P(['tree','picnic2','treeL','picnic1','bench'][(x/96|0)%5],W0-x,684,{poi:(x/96|0)%5%2})}},
  tubes:()=>[[W0/2-90|0,436,0],[W0/2+92|0,436,1]],
  kind:f=>{f('grass',0,0,W0,H0);for(const r of LAND.fair.paths())f('dirt',...r)}},
rain:{
  light:{amb:[128,134,186],pools:()=>{const a=[];for(let x=60;x<W0;x+=170){a.push([x,300,92,0]);a.push([x+80,592,92,0])}for(let x=150;x<W0;x+=230)a.push([x,440,90,0]);return a}},
  ground(g,R){G.fill(g,'#5b5a68');G.speck(g,R,['#666574','#504f5c','#6f6e7e'],14000);
    G.fill(g,'#a7a3a6',0,190,W0,120);G.fill(g,'#a7a3a6',0,592,W0,H0-592);g.fillStyle='#8f8b90';for(let x=0;x<W0;x+=40){g.fillRect(x,190,1,120);g.fillRect(x,592,1,110)}for(const y of[230,270,632,672])g.fillRect(0,y,W0,1);
    G.fill(g,'#d2cdca',0,306,W0,4);G.fill(g,'#7d7a80',0,310,W0,3);G.fill(g,'#d2cdca',0,589,W0,4);G.fill(g,'#7d7a80',0,586,W0,3);
    g.fillStyle='#d9b83a';for(let x=0;x<W0;x+=60)g.fillRect(x,486,34,3);for(const x of[70,W0-104])for(let y=328;y<576;y+=18){g.fillStyle='#c9c6c8';g.fillRect(x,y,34,8)}
    for(let i=0;i<40;i++){const x=R()*W0,y=330+R()*240,r=10+R()*26;G.blob(g,R,'#46506e',x,y,r,r*.36);G.blob(g,R,'#5f7096',x-2,y-1,r*.7,r*.2);g.fillStyle='#a9bfe0';g.fillRect(x-r*.3|0,y-2|0,r*.4|0,1)}},
  props(P,R){const n=Math.floor(W0/118),s=W0/n;for(let i=0;i<n;i++)P('bld'+'ABCDFHGE'[i%8],s*(i+.5),204);
    for(let x=60;x<W0-20;x+=170){P('streetl',x,304);if(x+80<W0-20)P('streetl',x+80,596)}
    const k=['hotdog','stallG','bread','shop1','stallR','fruit','drinks','stallG','dflow','stallR','hotdog','shop1','drinks'];let i=0;across(110,W0-110,96,(x,j,m)=>{if(j%5===3)return;P(k[i++%13],x,452,{poi:1})});
    const v=['taxi','delivery','sedan','police','van','hatch'];across(150,W0-150,210,(x,j)=>P(v[j%6],x,574));
    P('dumpster',44,310);P('hydrant',W0*.42,304);P('hydrant',W0*.88,304);
    for(let x=60,j=0;x<W0;x+=104,j++)P(['treeL','picnic2','bench','tree','picnic2','treeL','bench','trash'][j%8],x,j%2?688:672,{poi:1})},
  tubes:()=>[[W0*.46|0,390,0],[W0*.9|0,520,1]],
  kind:f=>{f('wet',0,0,W0,H0);f('concrete',0,190,W0,120);f('concrete',0,589,W0,H0-589)}},
finale:{
  paths:()=>{const c=W0/2;return[[c-41,0,82,H0],[0,318,W0,74],[53,86,W0-106,54],[53,572,W0-106,54],[53,86,54,540],[W0-107,86,54,540]]},
  ground(g,R){G.grass(g,R,0,0,W0,H0);const p='#e0d4b8',c=W0/2,q='#b8a888',ring=(r,ry,k)=>{g.fillStyle=k;for(let y=-ry;y<=ry;y++){const w=r*Math.sqrt(1-(y/ry)**2)|0;g.fillRect(c-w,355+y,w*2,1)}};
    for(const[x,y,w,h]of LAND.finale.paths())G.fill(g,q,x-3,y-3,w+6,h+6);ring(236,142,q);for(const r of LAND.finale.paths())G.fill(g,p,...r);ring(233,139,p);
    g.fillStyle='#d0c2a2';for(let i=0;i<2600;i++){const x=R()*W0|0,y=R()*H0|0;if(Math.abs(x-c)<40||(y>318&&y<391)||(((x-c)/233)**2+((y-355)/139)**2<1))g.fillRect(x,y,2,1)}
    for(let r=60;r<230;r+=26){g.fillStyle='#cdbf9e';for(let a=0;a<360;a+=1.2)g.fillRect(c+Math.cos(a/57.3)*r|0,355+Math.sin(a/57.3)*r*.6|0,1,1)}},
  props(P,R){const c=W0/2,ring=(x,y,m)=>((x-c)/(233+m))**2+((y-355)/(139+m*.7))**2<1;P('fountain',c,396,{jet:1});for(const[x,y]of[[c-160,300],[c+160,300],[c-150,440],[c+150,440]])P('bench',x,y,{poi:1});
    const k=['hotdog','picnic1','drinks','stallR','picnic2','stallG','picnic1','info','stallR','picnic2','drinks','hotdog'];let i=0;
    for(const y of[262,506])for(const[a,b]of[[148,c-88],[c+88,W0-148]])across(a,b,88,x=>{i++;if(!ring(x,y-10,34))P(k[i%12],x,y,{poi:1})});
    for(let j=0;j<54;j++){const x=R()*W0,y=64+R()*630;if(Math.abs(x-c)<74||Math.abs(y-365)<78||ring(x,y,36)||(x>30&&x<W0-30&&(Math.abs(y-120)<56||Math.abs(y-608)<54))||((x<130||x>W0-130)&&y>80&&y<640&&(x>28&&x<W0-28)))continue;P(['treeL','tree','flowers','treeL','flowers'][j%5],x,y,{gap:1})}
    for(const[x,y]of[[c-52,158],[c+52,158],[c-52,558],[c+52,558],[120,304],[120,410],[W0-120,304],[W0-120,410]])P('lantern',x,y)},
  tubes:()=>[[W0/2-74|0,214,0],[W0/2+76|0,540,1]],
  kind:(f,g)=>{f('grass',0,0,W0,H0);for(const r of LAND.finale.paths())f('concrete',...r);g.beginPath();g.ellipse(W0/2,355,233,139,0,0,7);g.fill()}}
};
// pick the map's shape: tall for portrait, wide (and exactly as wide as needed) for sideways
let isLand=false;
function setShape(land,aspect){isLand=!!land;if(land){H0=704;W0=Math.round(Math.max(928,Math.min(1536,H0*aspect))/16)*16}else{W0=720;H0=1120}}
function levelFor(i){const L=LEVELS[i];if(!isLand)return L;const d=LAND[L.id],o=Object.assign({},L);for(const k in d)o[k]=d[k];return o}
