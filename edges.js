// What's past the edge of each map. The crowd stays on the map; this is the scenery that carries on behind the
// buttons and out to the sides, so the whole screen is always part of the place.
// B is the box the screen can see: x0,y0 (above and left of the map, so negative) to x1,y1.
// props that only block a small spot at their base: [width, depth]
const SLIM={gs1:[14,5],gs2:[18,6],gs3:[14,5],gs4:[14,5],gs5:[24,5],gs6:[14,5],gs7:[17,5],gs8:[17,5],gLamp:[8,5],gFence:[44,4],gFenceD:[44,4],gPine:[14,8],gPineC:[14,8],gPineF:[14,8],gTrunk:[22,10],gPump:[14,6],gPumpT:[14,6],gFire:[14,6],gObel:[18,8],gColumn:[18,8],gUrn:[10,5],tree:[10,6],treeL:[12,7],palm1:[12,7],palm3:[12,7],palm6:[14,8],palm9:[14,8],bum1:[4,4],bum2:[4,4],bum3:[4,4],lantern:[7,5],streetl:[6,4],lg1:[24,10],lg2:[24,10],surf1:[8,4],surf4:[8,4],hydrant:[9,5],cabin:[44,20]};
const EDGE=(()=>{
  const side=(B,step,from,f)=>{for(let x=from,i=0;x>B.x0-50;x-=step,i++)f(x,i,-1);for(let x=W0-from,i=0;x<B.x1+50;x+=step,i++)f(x,i,1)};
  const each=(a,b,step,f)=>{for(let v=a,i=0;v<=b;v+=step,i++)f(v,i)};
  // stand something outside without letting it cover the map
  const out=(P,B)=>(k,x,y)=>{const s=PROPS[k];if(!s)return;const q=SLIM[k],l=q?s.bx:s.w/2,r=s.w-l,h=q?s.h:Math.min(s.f,s.h);if(y>0&&x>-r&&x<W0+l){if(y<=H0)x=x<W0/2?-r-2:W0+l+2;else if(y-h<H0-6)y=H0-6+h}if(y-h>B.y1||y+s.h-h<B.y0||x+r<B.x0||x-l>B.x1)return;P(k,Math.round(x),Math.round(y))};
  // fill the outside with a loose grid of things; skip(x,y) keeps paths and roads clear
  const scatter=(Q,R,B,sx,sy,ks,p,skip)=>{for(let y=B.y0+10,j=0;y<B.y1+110;y+=sy,j++)for(let x=B.x0-10+(j&1)*sx/2;x<B.x1+30;x+=sx){const a=x+(R()-.5)*sx*.5,b=y+(R()-.5)*sy*.5,k=ks[R()*ks.length|0],u=R();if(u>p||(a>-6&&a<W0+6&&b>0&&b<H0+16)||(skip&&skip(a,b)))continue;Q(k,a,b)}};
  const area=B=>(B.x1-B.x0)*(B.y1-B.y0);
  const box=(g,B,c,y0,y1)=>G.fill(g,c,B.x0,Math.max(y0,B.y0),B.x1-B.x0,Math.max(0,Math.min(y1,B.y1)-Math.max(y0,B.y0)));
  const speck=(g,R,B,cs,d,y0,y1)=>{y0=Math.max(y0,B.y0);y1=Math.min(y1,B.y1);if(y1>y0)G.speck(g,R,cs,(B.x1-B.x0)*(y1-y0)*d|0,B.x0,y0,B.x1-B.x0,y1-y0)};
  const grid=(v,s)=>Math.floor(v/s)*s;
  const CARS=['sedan0','suv0','truck0','hatch0','van0','sedan1'],SIDEV=['sedan','taxi','van','hatch','truck','delivery'];
  const road=(g,R,B,y,h,c,cs)=>{box(g,B,c,y,y+h);speck(g,R,B,cs,.03,y,y+h);g.fillStyle='#ffd21f';for(let x=grid(B.x0,34);x<B.x1;x+=34)g.fillRect(x,y+h/2|0,18,2)};
  const beachY=()=>isLand?{sand:402,pl:406,plh:149,road:560,rh:54,grass:614,shop:440,bum:[276,92],seat:550,pic:684}:{sand:592,pl:596,plh:214,road:815,rh:74,grass:889,shop:628,bum:[290,200],seat:806,pic:940};
  const cell=(B,sx,sy,f)=>{for(let y=B.y0+20;y<B.y1+40;y+=sy)for(let x=B.x0+20;x<B.x1+40;x+=sx)if(x<-30||x>W0+30||y<-20||y>H0+20)f(x|0,y|0)};
  return{
  swap:{
    ground(g,R,B){box(g,B,'#aca08f',B.y0,B.y1);speck(g,R,B,['#b9ae9c','#9f9382','#c4baa8','#95897a'],.021,B.y0,B.y1);
      for(let i=0;i<area(B)/16000;i++)G.blob(g,R,i%3?'#a29685':'#b8ac99',B.x0+R()*(B.x1-B.x0),60+R()*(B.y1-60),14+R()*30,5+R()*9);
      g.fillStyle='#fff3cf';for(const y of this.rows(B))for(let x=26+grid(B.x0-26,46);x<B.x1;x+=46)g.fillRect(x,y-58,2,62);
      box(g,B,'#d3a862',B.y0,40);speck(g,R,B,['#bf924c','#e6c281','#a97e40'],.06,B.y0,40);for(let i=0;i<30;i++)G.blob(g,R,'#c99c56',B.x0+R()*(B.x1-B.x0),B.y0+R()*(-B.y0),12+R()*26,3+R()*6);
      if(B.y0<-110){box(g,B,'#a97e40',-108,-40);road(g,R,B,-104,60,'#76717a',['#817c86','#6b666f'])}
      for(let x=grid(B.x0,16);x<B.x1;x+=16){G.fill(g,'#e8442e',x,40,8,5);G.fill(g,'#fff6e0',x+8,40,8,5)}box(g,B,'#7e7268',45,47)},
    rows(B){const e=isLand?676:1072,n=Math.round((e-118)/90),a=[];for(let i=0;i<=n;i++)a.push(118+(e-118)*i/n|0);for(let y=H0+(isLand?68:62);y<B.y1+50;y+=90)a.push(y);return a},
    props(P,R,B){const Q=out(P,B);for(const y of this.rows(B))for(let x=4+grid(B.x0-4,46);x<B.x1+30;x+=46){if(y<H0&&x>-22&&x<W0+22)continue;if(R()<.14)continue;P(CARS[R()*6|0],x,y)}
      side(B,100,-30,(x,i)=>P(['palm6','jCactus','treeL'][i%3],x,38));
      each(B.x0+20,B.x1,118,(x,i)=>{if(R()<.8)Q(SIDEV[i%6],x+R()*40,i%2?-48:-76)});
      each(B.x0+10,B.x1,58,(x,i)=>Q(['palm6','jCactus','palm9','gRocks','jCactus','treeL'][R()*6|0],x+R()*20,-116-R()*18));each(B.x0+36,B.x1,74,x=>Q(['jCactus','gRocks','jCactus','flowers'][R()*4|0],x+R()*24,-8-R()*22));
      if(B.y0<-190)each(B.x0,B.x1,66,x=>Q(['palm6','palm9','jCactus'][R()*3|0],x+R()*24,-170-R()*20))},
    kind(f,B){f('dirt',B.x0,B.y0,B.x1-B.x0,40-B.y0);if(B.y0<-110)f('asphalt',B.x0,-104,B.x1-B.x0,60)}},
  beach:{
    ground(g,R,B){const Y=beachY();box(g,B,'#1f86c9',B.y0,210);box(g,B,'#d2ac6c',190,208);box(g,B,'#f0d394',208,Y.sand);speck(g,R,B,['#e2c07c','#f8e2ae','#d9b36c'],.05,210,Y.sand);
      for(const[x,w]of[[B.x0,-B.x0],[W0,B.x1-W0]]){for(let i=0;i<w/9;i++)G.blob(g,R,'#e6c681',x+R()*w,230+R()*(Y.sand-250),8+R()*16,3+R()*4);for(let i=0;i<w/16;i++){const a=x+R()*(w-17)|0,b=236+R()*(Y.sand-290)|0,c=['#e8442e','#1f7fd6','#2f9e57','#f58bb0','#ffc21f'][R()*5|0];G.fill(g,'#caa262',a+1,b+2,17,26);G.fill(g,c,a,b,17,26);G.fill(g,'#f2f0e6',a,b+4,17,2);G.fill(g,'#f2f0e6',a,b+20,17,2)}
        G.planks(g,R,x,Y.pl,w,Y.plh,['#b98a58','#c4955f','#ad7e4e','#bd9060'],'#8a5f3a')}
      box(g,B,'#6e4a2e',Y.sand,Y.pl);box(g,B,'#6e4a2e',Y.road-5,Y.road);road(g,R,B,Y.road,Y.rh,'#6f6f7a',['#7a7a86','#64646e']);
      G.grass(g,R,B.x0,Y.grass,B.x1-B.x0,B.y1-Y.grass);const walk=y=>{box(g,B,'#d8d2c4',y,y+44);speck(g,R,B,['#c9c2b2','#e6e0d2'],.05,y,y+44);g.fillStyle='#b9b2a2';for(let x=grid(B.x0,44);x<B.x1;x+=44)g.fillRect(x,y,1,44)};if(!isLand){walk(960);walk(H0+128)}},
    props(P,R,B){const Y=beachY(),Q=out(P,B);each(B.x0+40,B.x1,170,(x,i)=>{Q(i%3===1?'boat':'sail',x+R()*60,-30-R()*24);Q(i%3===2?'boat':'sail',x+90+R()*50,-120-R()*30)});
      side(B,150,-70,(x,i,d)=>{Q(i%2?'sail':'boat',x,120+R()*50);Q('shop'+(1+i%2),x-d*10,Y.shop)});
      side(B,62,-34,(x,i)=>{for(let y=Y.bum[0];y<Y.bum[0]+Y.bum[1];y+=isLand?64:58){Q(['bum1','bum2','bum3'][R()*3|0],x+R()*12-6,y+R()*20);Q(['chair1','chair3','chair5'][R()*3|0],x+24,y+R()*20)}});
      side(B,84,-40,(x,i)=>{Q(i%2?'bench':'palm9',x,Y.seat+(i%2?0:14));Q(['picnic1','palm3','picnic2'][i%3],x,Y.pic)});
      scatter(Q,R,B,74,52,['tree','treeL','flowers','picnic1','palm9','flowers','picnic2'],.72,(x,y)=>y<Y.grass+44||(!isLand&&((y>944&&y<1030)||(y>H0+112&&y<H0+196))));if(!isLand)each(B.x0+30,B.x1,150,(x,i)=>Q(i%2?'streetl':'bench',x,H0+126))}},
  arcade:{
    ground(g,R,B){box(g,B,'#2e2352',B.y0,B.y1);speck(g,R,B,['#3a2d66','#261c46'],.011,B.y0,B.y1);const c=['#ff5fa2','#28d0d8','#ffd21f','#7be04a','#9a6bff'];
      for(let i=0;i<area(B)*.0007;i++){const x=B.x0+R()*(B.x1-B.x0)|0,y=90+R()*(B.y1-90)|0;g.fillStyle=c[R()*5|0];const k=R()*4|0;if(k===0)for(let j=0;j<9;j++)g.fillRect(x+j*2,y+(Math.sin(j*1.3)*2.4|0),2,2);else if(k===1){for(let j=0;j<5;j++)g.fillRect(x-j,y+j,j*2+1,1)}else if(k===2){g.fillRect(x,y,7,2);g.fillRect(x+5,y+2,2,5);g.fillRect(x+5,y+5,6,2)}else{g.fillRect(x+1,y,3,1);g.fillRect(x,y+1,1,3);g.fillRect(x+4,y+1,1,3);g.fillRect(x+1,y+4,3,1)}}
      box(g,B,'#4a3c86',B.y0,92);for(let y=grid(B.y0,12);y<90;y+=12)box(g,B,'#54459a',y,y+2);box(g,B,'#28d0d8',64,67);box(g,B,'#ff5fa2',70,73);box(g,B,'#1c1438',88,94);
      // neon signs up the wall
      if(B.y0<-60){box(g,B,'#ffd21f',-22,-20);box(g,B,'#28d0d8',-16,-14);for(let x=grid(B.x0,120)+18,i=0;x<B.x1;x+=120,i++)for(let y=-94;y>B.y0-60;y-=84){const k=(i+(y/84|0)+9)%5,a=c[k],b=c[(k+2)%5];G.fill(g,'#1c1438',x,y,84,58);G.fill(g,a,x+3,y+3,78,2);G.fill(g,a,x+3,y+53,78,2);G.fill(g,a,x+3,y+3,2,52);G.fill(g,a,x+79,y+3,2,52);g.fillStyle=b;const m=x+42,n=y+29;
        if(k%3===0)for(let r=-15;r<=15;r++){const w=Math.max(1,(15-Math.abs(r))*(r&2?1:1)|0);g.fillRect(m-w,n+r,w*2,1)}else if(k%3===1){for(let j=0;j<4;j++)g.fillRect(m-27+j*15,n-10+(j&1)*8,9,9)}else for(let r=0;r<18;r++){g.fillRect(m-13+Math.max(0,r-6),n-11+r,Math.max(2,12-Math.max(0,r-6)),1);g.fillRect(m+1,n-11+r,Math.max(2,12-Math.max(0,r-6)),1)}}}},
    rows:()=>isLand?[116,242,344,446,556,678]:[116,268,412,540,650,770,914,1050],
    props(P,R,B){const Q=out(P,B),m=['arcade','slot','pinball','arcade','claw','vend','arcade','ticket'];let k=0;for(const y of this.rows())side(B,34,-24,(x,i)=>{if(i%6!==5)Q(m[k++%8],x,y)});
      for(let y=H0+66,j=0;y<B.y1+50;y+=84,j++)each(B.x0+10,B.x1+20,j%2?58:34,(x,i)=>{if(i%(j%2?5:7)!==4)Q(j%2?['airhockey','hoops','dance'][i%3]:m[(i*3+j)%8],x,y)})},
    lamps(B){const a=[];cell(B,130,150,(x,y)=>{if(y>60)a.push([x,y,96,(x/130|0)%3&3])});return a.map(([x,y,r,k])=>[x,y,r,Math.abs(k)%3])}},
  fair:{
    ground(g,R,B){G.grass(g,R,B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,'#5c9440','#4c8236','#74aa4c');const c=W0/2,d='#c9a26a',h=Math.min(B.y1,H0+(isLand?999:108))-H0+12;
      G.fill(g,'#a98450',c-62,H0-10,124,h);G.fill(g,d,c-60,H0-10,120,h);G.speck(g,R,['#b88f58','#d9b57e','#a98450'],120*h/60|0,c-60,H0-10,120,h);
      if(!isLand&&B.y1>H0+110){box(g,B,'#a98450',H0+104,H0+108);box(g,B,'#625e6c',H0+108,B.y1);speck(g,R,B,['#6d6978','#575361'],.03,H0+108,B.y1);g.fillStyle='#d8d2c4';for(let y=H0+178;y<B.y1+50;y+=90)for(let x=26+grid(B.x0-26,46);x<B.x1;x+=46)g.fillRect(x,y-58,2,62)}},
    props(P,R,B){const Q=out(P,B),c=W0/2;scatter(Q,R,B,66,46,['treeL','tree','treeL','tree','flowers','picnic1'],.8,(x,y)=>Math.abs(x-c)<96&&y>H0-20||(!isLand&&y>H0+40));
      if(!isLand)for(let y=H0+178;y<B.y1+50;y+=90)for(let x=4+grid(B.x0-4,46);x<B.x1+30;x+=46)if(R()<.84)Q(CARS[R()*6|0],x,y);
      for(const[x,y]of this.posts(B))P('lantern',x,y)},
    posts(B){const a=[],c=W0/2;if(!isLand&&B.y1>H0+80)for(const x of[c-240,c-80,c+80,c+240])a.push([x,H0+94]);for(let y=isLand?200:260;y<H0;y+=isLand?190:250)for(const x of[-44,W0+44,-170,W0+170])if(x>B.x0&&x<B.x1)a.push([x,y]);return a},
    lamps(B){return this.posts(B).map(([x,y])=>[x,y,112,0])},
    kind(f,B){f('dirt',W0/2-60,H0-10,120,B.y1-H0+10);if(!isLand)f('asphalt',B.x0,H0+108,B.x1-B.x0,B.y1-H0)}},
  rain:{
    ground(g,R,B){const w=isLand?592:880,e=isLand?B.y1:H0+40;box(g,B,'#5b5a68',B.y0,B.y1);speck(g,R,B,['#666574','#504f5c','#6f6e7e'],.018,B.y0,B.y1);
      const walk=(a,b)=>{box(g,B,'#a7a3a6',a,b);g.fillStyle='#8f8b90';for(let x=grid(B.x0,40);x<B.x1;x+=40)g.fillRect(x,a,1,Math.min(b,B.y1)-a);for(let y=a+40;y<Math.min(b,B.y1);y+=40)box(g,B,'#8f8b90',y,y+1)};
      walk(190,310);box(g,B,'#d2cdca',306,310);box(g,B,'#7d7a80',310,313);walk(w,e);box(g,B,'#d2cdca',w-3,w+1);box(g,B,'#7d7a80',w-6,w-3);
      const mid=isLand?486:594;g.fillStyle='#d9b83a';for(let x=grid(B.x0,60);x<B.x1;x+=60)g.fillRect(x,mid,34,3);
      if(!isLand){box(g,B,'#d2cdca',e-4,e);box(g,B,'#7d7a80',e,e+3);g.fillStyle='#d9b83a';for(let x=grid(B.x0,60);x<B.x1;x+=60)g.fillRect(x,e+74,34,3);walk(e+146,B.y1+40)}
      for(let i=0;i<area(B)/20000;i++){const x=B.x0+R()*(B.x1-B.x0),y=330+R()*(B.y1-330),r=10+R()*22;G.blob(g,R,'#46506e',x,y,r,r*.36);G.blob(g,R,'#5f7096',x-2,y-1,r*.7,r*.2)}},
    props(P,R,B){const Q=out(P,B),K='ABCDFHGE';side(B,119,-60,(x,i)=>P('bld'+K[(i*3+2)%8],x,204));
      if(B.y0<0)each(B.x0-10,B.x1+60,119,(x,i)=>P('bld'+K[(i*3+1)%8],x,64));if(B.y0<-100)each(B.x0-70,B.x1+60,119,(x,i)=>P('bld'+K[(i*5+3)%8],x,-72));
      const up=isLand?452:470,s=['stallR','hotdog','stallG','bread','drinks','shop1'];side(B,92,-46,(x,i,d)=>{Q(s[(i*2+(d>0?1:0))%6],x,up);if(!isLand)Q(s[(i*2+3)%6],x,716);Q(SIDEV[(i+(d>0?2:0))%6],x-d*8,isLand?574:848)});
      const y=isLand?684:980;side(B,70,-34,(x,i)=>{Q(['treeL','bench','tree','picnic2'][i%4],x,y);if(!isLand)Q(['picnic2','treeL'][i%2],x,1088)});
      for(const[x,v]of this.posts(B))P('streetl',x,v);
      if(!isLand){each(B.x0+30,B.x1+40,104,(x,i)=>{if(i%4!==2)Q(SIDEV[i%6],x+R()*30,H0+(i%2?104:166))});each(B.x0+20,B.x1,72,(x,i)=>Q(['treeL','bench','tree','trash','hydrant'][i%5],x,H0+232+(i%2)*14))}},
    posts(B){const a=[];side(B,150,-26,x=>{a.push([x,304]);a.push([x-60,isLand?596:884])});if(!isLand)for(let x=60;x<B.x1;x+=170)a.push([x,H0+36+0]);return a.filter(([x])=>x>B.x0&&x<B.x1)},
    lamps(B){return this.posts(B).map(([x,y])=>[x-8,y,96,0])},
    kind(f,B){if(!isLand)f('wet',B.x0,H0+43,B.x1-B.x0,143)}},
  grave:{
    ground(g,R,B){G.grass(g,R,B.x0,B.y0,B.x1-B.x0,B.y1-B.y0,'#4f6b3e','#41592f','#637f4a');const c=W0/2,h=B.y1-H0+20;G.fill(g,'#5c4f40',c-62,H0-20,124,h);G.fill(g,'#857660',c-60,H0-20,120,h);G.speck(g,R,['#75674f','#978871','#5c4f40'],120*h/50|0,c-60,H0-20,120,h);for(let i=0;i<h/5;i++)G.blob(g,R,'#857660',R()<.5?c-60:c+60,H0-20+R()*h,4,6);
      for(let i=0;i<area(B)/4000;i++){g.fillStyle=['#a8562a','#c97a2a','#7a4a2a'][i%3];g.fillRect(B.x0+R()*(B.x1-B.x0)|0,B.y0+R()*(B.y1-B.y0)|0,2,1)}},
    props(P,R,B){const o=LEVELS.find(l=>l.id==='grave').geo(),Q=out(P,B),c=W0/2,last=22+43*Math.floor((W0-3)/43),st=['gs1','gs3','gs4','gs8','gs7','gs5','gs6','gs2'];
      for(const y of o.fence){for(let x=22-43;x>B.x0-30;x-=43)P(R()<.12?'gFenceD':'gFence',x,y);for(let x=last+43;x<B.x1+30;x+=43)P(R()<.12?'gFenceD':'gFence',x,y)}
      scatter(Q,R,B,52,38,['gPine','gPineF','gPineC','gPine','gTrunk'],.8,(x,y)=>(y>40&&y<o.fence[1]+10)||(Math.abs(x-c)<92&&y>H0-30));
      side(B,52,-34,(x,i)=>{for(let y=176;y<o.fence[1]-30;y+=66){const u=R();if(u<.2)Q(['gPineC','gPine'][R()*2|0],x,y+8);else if(u<.92){Q(st[R()*8|0],x,y);if(R()<.6)P('gMound',x,y+27)}}});
      this.posts(B).forEach(([x,y],i)=>{P('gLamp',x,y);if(i<2)P(i?'gPumpT':'gPump',x+(i?22:-22),y+6)})},
    posts(B){const c=W0/2,a=[];if(!isLand)for(let y=H0+88;y<B.y1+60;y+=92)a.push([c-76,y],[c+76,y]);for(let y=isLand?330:360;y<H0-60;y+=isLand?200:240)for(const x of[-60,W0+60,-180,W0+180])if(x>B.x0+8&&x<B.x1-8)a.push([x,y]);return a},
    lamps(B){return this.posts(B).map(([x,y])=>[x,y,98,0])},
    kind(f,B){f('dirt',W0/2-60,H0-20,120,B.y1-H0+20)}},
  finale:{
    bands:()=>isLand?[W0/2-41,82,318,74]:[319,82,503,78],
    ground(g,R,B){G.grass(g,R,B.x0,B.y0,B.x1-B.x0,B.y1-B.y0);const[x,w,y,h]=this.bands();for(const[c,m]of[['#b8a888',3],['#e0d4b8',0]]){G.fill(g,c,x-m,B.y0,w+m*2,B.y1-B.y0);G.fill(g,c,B.x0,y-m,B.x1-B.x0,h+m*2)}
      G.speck(g,R,['#d0c2a2'],w*(B.y1-B.y0)/60|0,x,B.y0,w,B.y1-B.y0);G.speck(g,R,['#d0c2a2'],(B.x1-B.x0)*h/60|0,B.x0,y,B.x1-B.x0,h)},
    props(P,R,B){const[x,w,y,h]=this.bands(),Q=out(P,B);scatter(Q,R,B,64,48,['treeL','tree','flowers','treeL','flowers','picnic1','tree','picnic2'],.78,(a,b)=>(a>x-40&&a<x+w+40)||(b>y-6&&b<y+h+70));
      for(let v=-60;v>B.y0;v-=110)for(const a of[x-12,x+w+12])P('lantern',a,v);for(let v=H0+90;v<B.y1+70;v+=110)for(const a of[x-12,x+w+12])P('lantern',a,v);side(B,120,-50,a=>{P('lantern',a,y-8);P('bench',a+50,y-8)})},
    kind(f,B){const[x,w,y,h]=this.bands();f('concrete',x,B.y0,w,B.y1-B.y0);f('concrete',B.x0,y,B.x1-B.x0,h)}}
  }})();
