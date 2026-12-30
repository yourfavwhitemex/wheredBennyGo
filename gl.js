// GPU renderer. Lights the pixel art one art-pixel at a time, then scales it up, so it stays pixel art.
// Order: shadow map -> surface buffers -> reflections -> light in the air -> lighting -> particles -> blur, grade.
const FXLIST=['Procedural noise','Normal maps','Roughness maps','Ambient occlusion','HDRI sky','Soft shadows','Planar reflection','Subsurface scattering','Volumetric light','Motion blur','Color grade','Particles','Fog and weather'];
const LOOKS_GL={
  swap:{rays:1,confetti:1,mist:[.80,.70,.55,.05],env:0,L:[.62,-.34],sun:[1.12,1.02,.84],amb:[.40,.42,.47],fog:.35,clouds:.45,pud:2,rot:0,grade:{lift:[.012,.008,.02],gain:[1.05,1.01,.94],sat:1.1,con:1.09},parts:'dust'},
  beach:{mist:[.92,.80,.74,.42],band:[206,120],env:1,L:[1.12,.44],sun:[1.42,.94,.50],amb:[.40,.38,.50],fog:.6,clouds:.25,pud:2,grade:{lift:[.03,.008,.03],gain:[1.07,.99,.9],sat:1.12,con:1.07},parts:'sand'},
  arcade:{mist:[.42,.26,.62,.22],env:2,L:[.25,.12],sun:[.20,.17,.34],amb:[.42,.35,.62],fog:.9,clouds:0,pud:2,grade:{lift:[.02,.0,.045],gain:[1.04,.98,1.06],sat:1.18,con:1.08},lamp:[1.0,.9,1.1],lh:58,parts:'motes'},
  fair:{mist:[.34,.32,.46,.26],env:3,L:[-.8,.4],sun:[.13,.17,.36],amb:[.125,.13,.28],fog:1.0,clouds:.3,pud:2,grade:{lift:[.01,.008,.04],gain:[1.07,1.0,.95],sat:1.14,con:1.08},lamp:[2.5,1.6,.75],lh:50,parts:'fireflies'},
  rain:{mist:[.42,.48,.60,.23],env:4,L:[.22,-.2],sun:[.20,.24,.34],amb:[.35,.40,.54],fog:1.25,sky:.42,clouds:.35,pud:.54,grade:{lift:[.008,.014,.035],gain:[.96,1.0,1.08],sat:1.06,con:1.1},lamp:[1.5,1.05,.6],lh:58,parts:'rain'},
  grave:{env:3,L:[.95,-.42],sun:[.24,.32,.50],amb:[.17,.21,.30],fog:1.1,clouds:.4,pud:.74,grade:{lift:[.002,.010,.020],gain:[1.03,1.04,1.0],sat:1.18,con:1.16},lamp:[2.2,1.45,.62],lh:46,mist:[.25,.37,.35,.19],parts:'wisps'},
  finale:{mist:[.86,.90,.80,.24],env:5,L:[-.82,-.32],sun:[1.25,1.10,.80],amb:[.42,.46,.48],fog:.6,clouds:.45,pud:.69,grade:{lift:[.012,.014,.014],gain:[1.04,1.03,.95],sat:1.12,con:1.07},parts:'pollen'}
};
const KIND={asphalt:0,sand:1,planks:2,grass:3,concrete:4,dirt:5,carpet:6,polished:7,wet:8};
const KINDMAP={ // which surface is where, for the noise that shapes it
  swap:f=>{f('asphalt',0,0,W0,H0);f('dirt',0,0,W0,40)},
  beach:f=>{f('sand',0,0,W0,592);f('planks',0,592,W0,224);f('asphalt',0,816,W0,73);f('grass',0,889,W0,231);f('concrete',0,960,W0,44)},
  arcade:f=>{f('carpet',0,0,W0,H0);f('polished',258,496,204,164);f('concrete',0,0,W0,92)},
  fair:f=>{f('grass',0,0,W0,H0);for(const r of[[40,350,640,92],[40,690,640,92],[300,120,120,1000],[40,350,70,430],[610,350,70,430],[100,960,520,70]])f('dirt',...r)},
  rain:f=>{f('wet',0,0,W0,H0);f('concrete',0,190,W0,120);f('concrete',0,877,W0,243)},
  finale:(f,g)=>{f('grass',0,0,W0,H0);for(const r of[[319,0,82,H0],[0,503,W0,78],[53,183,614,54],[53,863,614,54],[53,183,54,734],[613,183,54,734]])f('concrete',...r);g.beginPath();g.ellipse(360,540,203,135,0,0,7);g.fill()}
};
const GLR=(()=>{
const EL=42*Math.PI/180,cE=Math.cos(EL).toFixed(5),sE=Math.sin(EL).toFixed(5),M=128,NL=44;
let gl,cv,ok=false,P={},T={},RW=0,RH=0,rt={},hdr=0,ibuf,idata=new Float32Array(16*4096),atlas=null,world=null,look=null,lost=false,sh9=new Float32Array(27),img;
let on=FXLIST.map(()=>1),tier=1,far=0,Q0=1,cap=2;try{const v=localStorage.getItem('benny-q');if(v!==null)Q0=Math.max(0,Math.min(2,+v))}catch(e){}
try{const s=JSON.parse(localStorage.getItem('benny-fx')||'null');if(s&&s.length===FXLIST.length)on=s}catch(e){}
const persist=()=>{try{localStorage.setItem('benny-fx',JSON.stringify(on))}catch(e){}};

/* ---------- shader text ---------- */
const HEAD=`#version 300 es
precision highp float;precision highp int;precision highp sampler2D;precision highp sampler3D;
uniform vec2 uO,uV,uR,uW;uniform float uT;uniform int uF,uTier;
const float cE=${cE},sE=${sE};const float M=${M}.;
bool fx(int i){return (uF>>i&1)==1;}
float h21(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){float a=.5,s=0.;for(int i=0;i<4;i++){s+=a*vn(p);p=p*2.03+17.1;a*=.5;}return s/.9375;}
float bay(ivec2 p){int x=p.x&3,y=p.y&3;int m[16]=int[16](0,8,2,10,12,4,14,6,3,11,1,9,15,7,13,5);return (float(m[y*4+x])+.5)/16.;}
vec3 v2w(vec3 n){return vec3(n.x,n.y*cE+n.z*sE,-n.y*sE+n.z*cE);}
vec3 w2v(vec3 n){return vec3(n.x,n.y*cE-n.z*sE,n.y*sE+n.z*cE);}
vec3 lin(vec3 c){return c*c*(c*.305+.682)+c*.0125;}
`;
const FSV=HEAD+`void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);gl_Position=vec4(p*2.-1.,0,1);}`;
const SPRV=HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;layout(location=3)in vec4 a3;
uniform int uMode;out vec2 vS;flat out vec4 v2;flat out vec4 v3;out float vH;
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1));
void main(){vec2 q=Q[gl_VertexID];vec2 p=a0.xy+q*a0.zw;vS=a1.xy+q*a1.zw;v2=a2;v3=a3;float h=a2.x-p.y;vH=h;vec2 sz=uV;
 if(uMode==1){float k=max(h,0.);p=vec2(p.x+a3.x*k,a2.x+a3.y*k)+M;sz=uV+2.*M;}
 if(uMode==2)p.y=2.*a2.x-p.y;
 gl_Position=vec4(p/sz*2.-1.,0,1);}`;
const SRC=`uniform sampler2D uPA,uPN,uPM,uQA,uQN;in vec2 vS;flat in vec4 v2;flat in vec4 v3;in float vH;
vec4 alb(){ivec2 t=ivec2(floor(vS));return v2.y<.5?texelFetch(uPA,t,0):texelFetch(uQA,t,0);}
`;
const GBUF=HEAD+SRC+`layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
void main(){vec4 a=alb();if(a.a<.5)discard;ivec2 t=ivec2(floor(vS));vec3 n;float ro,ss,H;
 if(v2.y<.5){n=texelFetch(uPN,t,0).rgb;vec3 m=texelFetch(uPM,t,0).rgb;ro=m.r;ss=m.g;H=m.b*255.;}
 else{vec4 q=texelFetch(uQN,t,0);n=q.rgb;ss=q.a>.62?(q.a-.62)/.38:0.;ro=q.a>.62?.5:q.a/.6;H=vH;}
 if(v3.z<0.)n.x=1.-n.x;
 if(!fx(1))n.xy=vec2(.5);if(!fx(2))ro=.8;if(!fx(3))n.z=1.;
 o0=vec4(a.rgb,v3.w);o1=vec4(n.xy,ro,n.z);o2=vec4(max(H,1.)/255.,ss,v2.zw*.5+.5);}`;
const SHAD=HEAD+SRC+`out vec4 o;void main(){if(alb().a<.5)discard;float h=max(vH,0.);o=v3.w<0.?vec4(h/255.,0,0,1):vec4(0,v3.w*clamp(1.-h/70.,0.,1.),0,1);}`;
const REFL=HEAD+SRC+`uniform vec3 uAmb,uSun;out vec4 o;void main(){vec4 a=alb();if(a.a<.5||vH<0.)discard;o=vec4(min(lin(a.rgb)*(uAmb+uSun*.55+v3.w*2.),1.),1.);o.rgb=sqrt(o.rgb);}`;
// procedural noise shapes every ground surface: height -> normal, plus how rough it is
const GBAKE=HEAD+`uniform sampler2D uA,uK;out vec4 o;
float lum(ivec2 p){return dot(texelFetch(uA,clamp(p,ivec2(0),ivec2(uW)-1),0).rgb,vec3(.3,.6,.1));}
float hgt(vec2 p,int k){float l=lum(ivec2(p));float g=h21(floor(p));
 if(k==0||k==8)return fbm(p*.16)*1.6+g*.55+l*2.5;
 if(k==1)return sin((p.y*.42+fbm(p*.035)*11.))*.42+fbm(p*.05)*3.2+g*.4+l;
 if(k==2)return l*7.+vn(p*vec2(.05,1.1))*1.1;
 if(k==3)return vn(p*vec2(.7,.33))*1.7+fbm(p*.09)*2.2+l*3.;
 if(k==4)return l*3.5+fbm(p*.1)*1.1+g*.3;
 if(k==5)return fbm(p*.13)*3.+g*.6+l*2.;
 if(k==6)return g*.5+vn(p*.5)*.5;
 return l*.2;}
void main(){vec2 p=floor(gl_FragCoord.xy);int k=int(texelFetch(uK,ivec2(p),0).r*255./20.+.5);
 float c=hgt(p,k);vec2 d=vec2(hgt(p+vec2(1,0),k)-hgt(p-vec2(1,0),k),hgt(p+vec2(0,1),k)-hgt(p-vec2(0,1),k))*.5;
 float R[9]=float[9](.86,.95,.62,.8,.84,.95,.92,.12,.55);float ro=R[k]+(fbm(p*.07)-.5)*.22;
 o=vec4(clamp(d*.33,-1.,1.)*.5+.5,clamp(ro,.05,1.),float(k)*20./255.);}`;
// rounded normals, roughness and skin mask for the code-drawn people
const PBAKE_V=HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;uniform vec2 uAS;flat out vec4 vr,vc,vk;
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1));void main(){vr=a0;vc=a1;vk=a2;gl_Position=vec4((a0.xy+Q[gl_VertexID]*a0.zw)/uAS*2.-1.,0,1);}`;
const PBAKE=HEAD+`uniform sampler2D uQA;flat in vec4 vr,vc,vk;out vec4 o;ivec2 lo,hi;
vec4 s(vec2 p){ivec2 q=ivec2(p);if(any(lessThan(q,lo))||any(greaterThan(q,hi)))return vec4(0);return texelFetch(uQA,q,0);}
void main(){vec2 p=floor(gl_FragCoord.xy);vec2 cs=vc.xy;vec2 c=floor((p-vr.xy)/cs);lo=ivec2(vr.xy+c*cs);hi=lo+ivec2(cs)-1;vec4 a=s(p);float r=vc.z;
 vec2 g=vec2(0);float open=0.;float lm=0.;for(int i=0;i<8;i++){float t=float(i)*.7854;vec2 d=vec2(cos(t),sin(t));for(int j=1;j<=3;j++){vec4 q=s(p+floor(d*r*float(j)/3.*1.4+.5));g+=d*(1.-q.a);open+=1.-q.a;lm+=dot(q.rgb,vec3(.33));}}
 float l=dot(a.rgb,vec3(.33));vec2 det=vec2(dot(s(p+vec2(1,0)).rgb-s(p-vec2(1,0)).rgb,vec3(.33)),dot(s(p+vec2(0,1)).rgb-s(p-vec2(0,1)).rgb,vec3(.33)));
 vec2 n=g/6.5+det*-.35;n.y=-n.y;n.y+=vc.w;float m=length(n);if(m>.94)n*=.94/m;
 float cav=clamp((lm/max(24.-open,1.)-l)*.9,0.,.45);float ao=1.-cav-.2*clamp((p.y-float(lo.y))/cs.y-.62,0.,.4);
 float sk=(distance(a.rgb,vk.rgb)<.03||distance(a.rgb,vk.rgb*.82)<.03)?1.:0.;float ma=vk.a;
 float pack=sk>.5?1.:ma>1.?.62+.38*(ma-1.):ma*.6;o=vec4(n*.5+.5,ao,pack);}`;
const GROUND=HEAD+`uniform sampler2D uA,uG;uniform vec4 uFloor;uniform float uDance,uPud,uSea,uRain;uniform ivec4 uB;layout(location=0)out vec4 o0;layout(location=1)out vec4 o1;layout(location=2)out vec4 o2;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 p=vec2(q)+uO;ivec2 w=clamp(ivec2(floor(p))-uB.xy,ivec2(0),uB.zw-1);
 vec3 c=texelFetch(uA,w,0).rgb;vec4 g=texelFetch(uG,w,0);int k=int(g.a*255./20.+.5);vec2 d=(g.rg-.5)*2./.33;float ro=g.b,em=0.,rf=0.;
 if(fx(0)){float f=fbm(p*.018)*.6+fbm(p*.11)*.4;c*=.86+.28*f;}
 if(k==7)rf=.55;
 if(k==0||k==8||k==4||k==5){ // standing water where the noise says the ground is low
  float f=fx(0)?fbm(p*vec2(.017,.026)+3.7):0.;float b=smoothstep(uPud,uPud+.035,f);if(k!=8&&uRain>.5)b*=.6;
  if(k==8&&(distance(c,vec3(.275,.314,.431))<.12||distance(c,vec3(.373,.439,.588))<.12||distance(c,vec3(.66,.75,.88))<.08)&&c.b>c.r*1.25){b=1.;c=vec3(.3,.33,.42);}
  if(k==8){rf=.13;c*=.82;}if(b>0.){rf=max(rf,b*.85);c*=1.-.42*b;d*=1.-b;ro=mix(ro,.06,b);float rim=b*(1.-b)*4.;c=mix(c,c*.55,rim*.7);
   if(uRain>.5){for(int i=0;i<2;i++){vec2 cl=vec2(38.,26.),pp=p+float(i)*vec2(9.,31.);vec2 id=floor(pp/cl);float t0=h21(id+float(i)*7.),tt=fract(uT*.9+t0);vec2 ce=(id+.5+.5*(vec2(h21(id+floor(uT*.9+t0)),h21(id+9.+floor(uT*.9+t0)))-.5))*cl;vec2 v=(pp-ce)*vec2(1.,1.5);float r=length(v),e=(r-tt*11.);d+=v/max(r,1.)*sin(e*1.6)*exp(-e*e*.35)*(1.-tt)*.6*b;}}}}
 if(uSea>0.){float co=192.+sin(p.x*.03+uT*.7)*4.+sin(p.x*.011-uT*.5)*6.;
  if(p.y<co){float z=(co-p.y);vec2 s=p*vec2(.045,.09);float e=.6;vec2 f=vec2(uT*.22,uT*.13);
   float a=fbm(s+f)+fbm(s*1.9-f*1.4)*.5,ax=fbm(s+vec2(.09,0)+f)+fbm((s+vec2(.09,0))*1.9-f*1.4)*.5,ay=fbm(s+vec2(0,.09)+f)+fbm((s+vec2(0,.09))*1.9-f*1.4)*.5;
   d=vec2(ax-a,ay-a)*7.;ro=.09;rf=.62;c=mix(vec3(.36,.78,.83),mix(vec3(.13,.55,.75),vec3(.07,.36,.62),clamp((z-50.)/120.,0.,1.)),clamp(z/46.,0.,1.));
   float fo=step(1.03,a-.12*sin(p.y*.09+uT))+step(z,3.);if(fo>0.){c=vec3(.97);rf=.05;ro=.8;}}
  else{float z=p.y-co;float b=smoothstep(17.,3.,z);c*=1.-.36*b;rf=b*.5;ro=mix(ro,.12,b);d*=1.-b;}}
 if(uFloor.z>0.){vec2 f=(p-uFloor.xy)/20.;if(all(greaterThanEqual(f,vec2(0)))&&f.x<uFloor.z&&f.y<uFloor.w){ivec2 i=ivec2(f);vec2 fr=fract(f)*20.;if(fr.x<1.||fr.y<1.||fr.x>=19.||fr.y>=19.){c=vec3(.12,.09,.16);}else{int kk=int(uDance);int ci=(i.x*3+i.y*5+kk*(1+(i.x+i.y)%2))%5;vec3 C[5]=vec3[5](vec3(1,.37,.64),vec3(.16,.82,.85),vec3(1,.82,.12),vec3(.48,.88,.29),vec3(.6,.42,1));bool lit=(i.x+i.y+kk)%2==1;c=C[ci]*(lit?1.:.55);em=lit?.17:.05;}d=vec2(0);rf=.5;ro=.12;}}
 if(!fx(2))ro=.8;vec3 n=fx(1)?normalize(vec3(-d.x*.5,1.,-d.y*.5)):vec3(0,1,0);n=w2v(n);
 o0=vec4(c,em);o1=vec4(n.xy*.5+.5,ro,1);o2=vec4(0,rf,.5,.5);}`;
const LIT=HEAD+`uniform sampler2D u0,u1,u2,uS,uRe,uE;uniform vec2 uL;uniform vec3 uSun,uAmb,uFlash;uniform vec3 uSH[9];uniform float uRot,uCloud,uEx,uWarm;uniform int uN;uniform vec4 uLP[${NL}];uniform vec4 uLC[${NL}];out vec4 o;
vec3 env(vec3 d,float l){return textureLod(uE,vec2(fract(atan(d.z,d.x)*.15915+.5+uRot),acos(clamp(d.y,-1.,1.))*.31831),l).rgb*uEx;}
vec3 irr(vec3 n){return max(uSH[0]+uSH[1]*n.y+uSH[2]*n.z+uSH[3]*n.x+uSH[4]*n.x*n.y+uSH[5]*n.y*n.z+uSH[6]*(3.*n.z*n.z-1.)+uSH[7]*n.x*n.z+uSH[8]*(n.x*n.x-n.y*n.y),0.);}
float sm(vec2 p){return texelFetch(uS,ivec2(p+M),0).r*255.;}
float spec(vec3 N,vec3 V,vec3 S,float r){vec3 h=normalize(V+S);float a=max(r*r,.012),nh=max(dot(N,h),0.),d=nh*nh*(a*a-1.)+1.;return min(a*a/(3.14*d*d)*.25/max(.2,dot(S,h)),18.);}
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 px=vec2(q);vec4 a=texelFetch(u0,q,0),b=texelFetch(u1,q,0),g=texelFetch(u2,q,0);
 vec3 al=lin(a.rgb);float H=floor(g.r*255.+.5);bool gr=H<.5;vec2 G=vec2(px.x,px.y+H);vec2 W=G+uO;float bn=bay(q),ro=b.b,ao=b.a,ss=gr?0.:g.g;
 vec3 nv=vec3(b.xy*2.-1.,0);nv.z=sqrt(max(0.,1.-dot(nv.xy,nv.xy)));vec3 N=normalize(v2w(nv)),V=vec3(0,sE,cE);
 // contact occlusion from the height buffer
 if(fx(3)&&uTier<2){float oc=0.;for(int i=0;i<10;i++){float t=float(i)*2.4+bn*6.28,r=2.+float(i)*.75;ivec2 e=q+ivec2(vec2(cos(t),sin(t))*r);if(e.x<0||e.y<0||e.x>=int(uV.x)||e.y>=int(uV.y))continue;float h=texelFetch(u2,e,0).r*255.;if(h>H+1.){float dz=abs(float(e.y)+h-G.y);oc+=max(0.,1.-dz/10.)*(1.-r/11.);}}ao*=1.-min(.62,oc*.17);}
 // sun shadow: the map stores the tallest thing between each ground point and the sun
 vec2 L0=G+uL*H;float bias=4.+H*.35,lit=1.;
 if(!fx(5)){lit=sm(L0)>H+bias?0.:1.;}
 else{float s=0.,n=0.;float rot=bn*6.283;int BT=uTier>0?5:8,FT=uTier>0?7:14;for(int i=0;i<BT;i++){float t=float(i)*2.4+rot,r=sqrt((float(i)+.5)/float(BT))*8.;float h=sm(L0+vec2(cos(t),sin(t)*.7)*r);if(h>H+bias){s+=h-H;n++;}}
  if(n>0.){float pen=clamp(s/n*.085,.7,9.);float m=0.;for(int i=0;i<FT;i++){float t=float(i)*2.4+rot,r=sqrt((float(i)+.5)/float(FT))*pen;m+=sm(L0+vec2(cos(t),sin(t)*.7)*r)>H+bias?1.:0.;}lit=1.-m/float(FT);}}
 float cl=1.;if(fx(0)&&uCloud>0.)cl=1.-uCloud*smoothstep(.46,.66,fbm(W*.0036+vec2(uT*.018,uT*.007)));
 vec3 S=normalize(vec3(-uL.x,1.,-uL.y)),sun=uSun*cl;float nl=dot(N,S);
 // light passing through skin, leaves and cloth
 vec3 df=vec3(max(nl,0.));vec3 tr=vec3(0);
 if(ss>0.&&fx(7)){vec3 wr=ss>.95?vec3(.55,.24,.14):vec3(.30,.34,.24)*ss*1.3;df=max((vec3(nl)+wr)/(1.+wr),0.);float bk=max(-nl*.8+.35,0.);tr=pow(max(al,.001),vec3(.62))*ss*bk*(ss>.95?vec3(.5,.16,.1):vec3(.75))*sun*mix(.35,1.,lit);}
 vec3 amb=fx(4)?irr(N)*uAmb:uAmb*(.8+.25*N.y);
 vec3 c=al*(amb*ao+sun*lit*df*mix(1.,ao,.35))+tr;
 float f0=ro<.13?.07:.04,fr=f0+(1.-f0)*pow(1.-max(dot(N,V),0.),5.);
 c+=sun*lit*step(0.,nl)*spec(N,V,S,ro)*f0*3.;
 vec3 R=reflect(-V,N);
 if(fx(4)){float gl=(1.-ro);c+=env(R,ro*5.)*uAmb*fr*gl*gl*ao*(gr?1.:ro<.13?6.:2.6);}
 float ls=gr?texelFetch(uS,ivec2(px+M),0).g:0.;
 for(int i=0;i<uN;i++){if(abs(uLP[i].x-G.x)>uLP[i].w||abs(uLP[i].y-G.y)>uLP[i].w)continue;vec3 d=vec3(uLP[i].x-G.x,uLP[i].z-H,uLP[i].y-G.y);float r=length(d.xz)/uLP[i].w;if(r>1.)continue;float ds=length(d);vec3 D=d/ds;float at=(1.-r);at=at*at*1.5;float n=dot(N,D);float w=fx(7)?ss*.45:0.;float dd=max((n+w)/(1.+w),0.);
  float k=1.-ls*.85;vec3 C=uLC[i].rgb*at*uLC[i].a;c+=al*C*dd*k*mix(1.,ao,.6)+C*spec(N,V,D,ro)*f0*2.2*k*step(0.,n);if(ss>0.&&fx(7))c+=pow(max(al,.001),vec3(.7))*C*ss*.16*max(-n+.3,0.);}
 c+=al*uFlash*(.35+.65*max(N.y,0.))*ao;
 // mirror image of the crowd in standing water and polished floors
 if(gr&&g.g>.01){vec3 sk=fx(4)?env(vec3(R.x,abs(R.y),R.z),ro*4.)*uAmb:uAmb*.6;vec3 m=min(sk,vec3(1.3))*uWarm;if(fx(6)&&uTier<2){vec2 of=nv.xy-vec2(0.,${cE});vec2 u=px+vec2(of.x*13.,of.y*9.);vec4 r=vec4(0);for(int i=0;i<3;i++){r+=texture(uRe,(u+vec2(.5)+vec2(float(i)-1.,0.)*(1.+ro*5.))/uR);}r/=3.;m=mix(m,r.rgb*r.rgb/max(r.a,.01),r.a);}c=mix(c,m+c*.18,g.g*(fx(6)?.72:.25));}
 c+=al*a.a*3.2;
 o=vec4(c,1);}`;
const VOL=HEAD+`uniform sampler2D uS;uniform vec2 uL;uniform vec3 uSun,uFlash;uniform float uFog,uCloud;uniform int uN;uniform vec4 uLP[${NL}];uniform vec4 uLC[${NL}];out vec4 o;
void main(){vec2 p=floor(gl_FragCoord.xy)*2.;int K=uTier>0?6:11;float st=125./float(K),j=bay(ivec2(gl_FragCoord.xy));vec3 c=vec3(0);
 int near[5];int nn=0;for(int n=0;n<uN&&nn<5;n++){float dy=uLP[n].y-p.y;if(abs(uLP[n].x-p.x)<62.&&dy>-70.&&dy<150.){near[nn]=n;nn++;}}
 for(int i=0;i<K;i++){float h=(float(i)+j)*st;vec2 G=vec2(p.x,p.y+h);vec2 W=G+uO;float dn=fx(0)?.35+1.3*fbm(vec2(W.x*.013+uT*.05,W.y*.02-h*.012+uT*.03)):1.;dn*=exp(-h*.011);
  vec2 l=G+uL*h;float sh=texelFetch(uS,ivec2(clamp(l+M,vec2(0),uV+2.*M-1.)),0).r*255.>h+3.?0.:1.;
  if(fx(0)&&uCloud>0.)sh*=1.-uCloud*smoothstep(.46,.66,fbm((W+uL*h)*.0036+vec2(uT*.018,uT*.007)));
  // broken cloud and canopy gaps turn the sun into shafts
  vec2 ax=normalize(vec2(-uL.y,uL.x)+vec2(.0001));float s=dot(W+uL*h,ax);float gap=fx(0)?smoothstep(.42,.72,vn(vec2(s*.034,uT*.05))*.7+vn(vec2(s*.11,4.+uT*.07))*.3):.5;
  c+=uSun*sh*dn*gap*.05;c+=uFlash*dn*.012;
  for(int e=0;e<nn;e++){int n=near[e];vec3 d=vec3(G-uLP[n].xy,uLP[n].z-h);float r=length(d.xy);if(d.z>0.){float cone=5.+d.z*.62;c+=uLC[n].rgb*uLC[n].a*smoothstep(cone,cone*.25,r)*dn*.055/(1.+d.z*.016);}c+=uLC[n].rgb*uLC[n].a*exp(-(r*r+d.z*d.z)*.012)*.10*step(abs(uLP[n].z-60.),40.);}}
 o=vec4(c*uFog*11./float(K),1);}`;
const FXV=HEAD+`layout(location=0)in vec4 a0;layout(location=1)in vec4 a1;layout(location=2)in vec4 a2;uniform vec2 uTS;out vec2 vU;flat out vec4 vC;
const vec2 Q[6]=vec2[6](vec2(0,0),vec2(1,0),vec2(0,1),vec2(0,1),vec2(1,0),vec2(1,1));void main(){vec2 q=Q[gl_VertexID];vU=(a1.xy+q*a1.zw)/uTS;vC=a2;gl_Position=vec4((a0.xy+q*a0.zw)/uV*2.-1.,0,1);}`;
const FXF=HEAD+`uniform sampler2D uX;uniform float uTex;in vec2 vU;flat in vec4 vC;out vec4 o;void main(){vec4 t=uTex>.5?texture(uX,vU):vec4(1);if(uTex>.5){if(t.a<.05)discard;t.rgb=lin(t.rgb);}o=vec4(t.rgb*vC.rgb,t.a*vC.a);}`;
const POST=HEAD+`uniform sampler2D uC,uVo,u2;uniform sampler3D uLut;uniform vec2 uCam;uniform vec3 uIris;uniform float uVol,uRay,uLas;uniform vec4 uMist,uBank;uniform vec2 uBand;out vec4 o;
void main(){ivec2 q=ivec2(gl_FragCoord.xy);vec2 px=vec2(q),W=px+uO;bool wx=fx(12);
 vec3 c=texelFetch(uC,q,0).rgb;
 if(fx(9)&&uTier<2){vec2 v=(texelFetch(u2,q,0).ba-.5)*2.*16.;if(abs(v.x)<.2){for(int i=-1;i<=1;i+=2){vec2 e=(texelFetch(u2,clamp(q+ivec2(i*4,0),ivec2(0),ivec2(uV)-1),0).ba-.5)*32.;if(abs(e.x)>abs(v.x))v=e;}}
  if(abs(v.x)<.2)v.x=0.;if(abs(v.y)<.2)v.y=0.;v+=uCam;float l=length(v);if(l>.8){v*=min(l,13.)/l;vec3 s=c;float w=1.;for(int i=0;i<7;i++){vec2 e=clamp(px+v*((float(i)+bay(q))/7.-.5)+.5,vec2(0),uV-1.);s+=texelFetch(uC,ivec2(e),0).rgb;w++;}c=s/w;}}
 vec3 vo=texture(uVo,(px*.5+.5)/uR).rgb*uVol;c+=vo;
 if(wx){float n=fbm(vec2(W.x*.0075-uT*.045,W.y*.013+uT*.018)),n2=vn(vec2(W.x*.03+uT*.11,W.y*.05-uT*.05));float m=smoothstep(.38,.74,n*.78+n2*.22);
  float op=uMist.a*m;if(uBand.y>0.)op*=exp(-pow((W.y-uBand.x)/uBand.y,2.)*2.2);
  if(uBank.z>0.){float e=abs(W.x-uBank.x+(n-.5)*300.+(n2-.5)*60.)/uBank.y;op=max(op,uBank.z*smoothstep(1.,.45,e)*(.72+.28*n2));}
  op=floor(op*9.+bay(q))/9.;c=mix(c,uMist.rgb*(.5+.35*n2)+vo*.7,clamp(op,0.,.86));}
 if(wx&&uRay>0.){float u=W.x*.86+W.y*.5,r=smoothstep(.46,.78,vn(vec2(u*.011-uT*.05,2.5))*.7+vn(vec2(u*.034-uT*.09,7.5))*.3);r=floor(r*5.+bay(q))/5.;c=c*(1.+r*vec3(.42,.32,.10)*uRay)+r*vec3(.030,.021,.006);} // sunbeams only add light, they never move a pixel
 if(uLas>0.&&W.y>88.)for(int i=0;i<6;i++){float fi=float(i);vec2 o0=vec2((fi+.5)/6.*uW.x,88.),d=W-o0;float an=sin(uT*(1.3+fi*.21)+fi*1.7)*.85;vec2 dr=vec2(sin(an),cos(an));float al=dot(d,dr),ds=abs(d.x*dr.y-d.y*dr.x);if(al>0.){vec3 lc=i%3==0?vec3(1.,.15,.5):i%3==1?vec3(.1,.9,1.):vec3(.4,1.,.2);c+=lc*uLas*(step(ds,.8)*.75+.16*smoothstep(7.,0.,ds));}}
 c=mix(c,1.-exp(-max(c-.62,0.)*1.6)*.38,step(.62,c));c=pow(clamp(c,0.,1.),vec3(1./2.2));
 if(fx(10)){c=texture(uLut,c*(15./16.)+.5/16.).rgb;vec2 e=px/uV-.5;c*=1.-dot(e,e)*.34;}
 c=floor(c*31.+bay(q))/31.; // keep a limited, dithered palette
 if(uIris.z>=0.){float r=length(px-uIris.xy);if(r>uIris.z)c=vec3(.09,.078,.125);else if(r>uIris.z-4.&&bay(q)<.5)c*=.45;}
 o=vec4(c,1);}`;
const BLITV=HEAD+`uniform vec4 uD;out vec2 vP;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vP=vec2(p.x,1.-p.y);gl_Position=vec4(p*2.-1.,0,1);}`;
const BLIT=HEAD+`uniform sampler2D uC;uniform vec4 uD;in vec2 vP;out vec4 o;vec3 T(ivec2 q){return texelFetch(uC,clamp(q,ivec2(0),textureSize(uC,0)-1),0).rgb;}
void main(){float k=uV.x;vec2 t=(floor(vP*uD.xy)+.5-uD.zw)/k-.5;vec2 c=floor(t),f=t-c;f=clamp((f-.5)*max(k,1.)+.5,0.,1.);ivec2 q=ivec2(c);o=vec4(mix(mix(T(q),T(q+ivec2(1,0)),f.x),mix(T(q+ivec2(0,1)),T(q+ivec2(1,1)),f.x),f.y),1);}`;

/* ---------- plumbing ---------- */
function prog(vs,fs,name){const p=gl.createProgram();for(const[t,s]of[[gl.VERTEX_SHADER,vs],[gl.FRAGMENT_SHADER,fs]]){const h=gl.createShader(t);gl.shaderSource(h,s);gl.compileShader(h);if(!gl.getShaderParameter(h,gl.COMPILE_STATUS))throw Error(name+': '+gl.getShaderInfoLog(h));gl.attachShader(p,h)}gl.linkProgram(p);if(!gl.getProgramParameter(p,gl.LINK_STATUS))throw Error(name+': '+gl.getProgramInfoLog(p));
  const u={},n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);for(let i=0;i<n;i++){const a=gl.getActiveUniform(p,i),k=a.name.replace('[0]','');u[k]=gl.getUniformLocation(p,a.name)}return{p,u}}
function tex(w,h,fmt,filt=gl.NEAREST,wrap=gl.CLAMP_TO_EDGE,lv=1){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.texStorage2D(gl.TEXTURE_2D,lv,fmt,w,h);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,lv>1?gl.LINEAR_MIPMAP_LINEAR:filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MAG_FILTER,filt);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_S,wrap);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE);return t}
function upload(t,src,x=0,y=0,w=src.width,h=src.height){gl.bindTexture(gl.TEXTURE_2D,t);gl.texSubImage2D(gl.TEXTURE_2D,0,x,y,w,h,gl.RGBA,gl.UNSIGNED_BYTE,src)}
function fbo(ts){const f=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,f);ts.forEach((t,i)=>gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.COLOR_ATTACHMENT0+i,gl.TEXTURE_2D,t,0));gl.drawBuffers(ts.map((_,i)=>gl.COLOR_ATTACHMENT0+i));return f}
const okF=()=>gl.checkFramebufferStatus(gl.FRAMEBUFFER)===gl.FRAMEBUFFER_COMPLETE;
function targets(w,h){if(w<=RW&&h<=RH)return;w=Math.max(w,RW);h=Math.max(h,RH);for(const k in rt){gl.deleteTexture(rt[k].t);rt[k].f&&gl.deleteFramebuffer(rt[k].f)}RW=w;RH=h;rt={};
  const add=(k,W,H,fmt,fl)=>{rt[k]={t:tex(W,H,fmt,fl)}};add('g0',w,h,gl.RGBA8);add('g1',w,h,gl.RGBA8);add('g2',w,h,gl.RGBA8);rt.g0.f=fbo([rt.g0.t,rt.g1.t,rt.g2.t]);
  add('sh',w+2*M,h+2*M,gl.RGBA8);rt.sh.f=fbo([rt.sh.t]);add('re',w,h,gl.RGBA8,gl.LINEAR);rt.re.f=fbo([rt.re.t]);add('vo',w,h,hdr,gl.LINEAR);rt.vo.f=fbo([rt.vo.t]);add('c',w,h,hdr);rt.c.f=fbo([rt.c.t]);add('p',w,h,gl.RGBA8);rt.p.f=fbo([rt.p.t])}
let cur;function use(n){cur=P[n];gl.useProgram(cur.p);const u=cur.u;gl.uniform2f(u.uO,V.ox,V.oy);gl.uniform2f(u.uV,V.w,V.h);gl.uniform2f(u.uR,RW,RH);gl.uniform2f(u.uW,W0,H0);gl.uniform1f(u.uT,V.t);gl.uniform1i(u.uF,V.flags);gl.uniform1i(u.uTier,tier);return u}
function bind(u,o){let i=0;for(const k in o){gl.activeTexture(gl.TEXTURE0+i);gl.bindTexture(k==='uLut'?gl.TEXTURE_3D:gl.TEXTURE_2D,o[k]);gl.uniform1i(u[k],i++)}}
function inst(data,n,k=4){gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);gl.bufferData(gl.ARRAY_BUFFER,data.subarray(0,n*16),gl.STREAM_DRAW);for(let i=0;i<4;i++){gl.enableVertexAttribArray(i);gl.vertexAttribPointer(i,4,gl.FLOAT,false,64,i*16);gl.vertexAttribDivisor(i,1)}gl.drawArraysInstanced(gl.TRIANGLES,0,6,n)}
const V={ox:0,oy:0,w:1,h:1,t:0,flags:0};
const full=()=>gl.drawArrays(gl.TRIANGLES,0,3);
let vaoFs,vaoI;

/* ---------- set-up ---------- */
function init(canvas,images){cv=canvas;img=images;try{gl=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance',preserveDrawingBuffer:false});if(!gl)return false;
  const f=gl.getExtension('EXT_color_buffer_float')||gl.getExtension('EXT_color_buffer_half_float');if(!f||gl.getParameter(gl.MAX_TEXTURE_SIZE)<4096)return false;hdr=gl.RGBA16F;
  cv.addEventListener('webglcontextlost',e=>{e.preventDefault();lost=true;cv.hidden=true});
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL,gl.NONE);gl.disable(gl.DEPTH_TEST);gl.disable(gl.DITHER);
  Object.assign(P,{g:prog(SPRV,GBUF,'g'),sh:prog(SPRV,SHAD,'sh'),re:prog(SPRV,REFL,'re'),gb:prog(FSV,GBAKE,'gb'),pb:prog(PBAKE_V,PBAKE,'pb'),gr:prog(FSV,GROUND,'gr'),l:prog(FSV,LIT,'l'),v:prog(FSV,VOL,'v'),x:prog(FXV,FXF,'x'),po:prog(FSV,POST,'po'),b:prog(BLITV,BLIT,'b')});
  vaoFs=gl.createVertexArray();vaoI=gl.createVertexArray();ibuf=gl.createBuffer();
  for(const[k,n]of[['pa','props_a'],['pn','props_n'],['pm','props_m']]){const i=images[n];if(!i.width)return false;T[k]=tex(i.width,i.height,gl.RGBA8);upload(T[k],i)}
  for(const k in FX){const i=images['fx_'+k];T['x_'+k]=tex(i.width,i.height,gl.RGBA8);upload(T['x_'+k],i)}
  T.emo=tex(images.emotes.width,18,gl.RGBA8);upload(T.emo,images.emotes);T.white=tex(1,1,gl.RGBA8);skies(images.skies);return ok=true}catch(e){console.warn('GPU look unavailable:',e.message);return false}}
let SK=[];
function skies(im){const c=mk(im.width,im.height),g=c.getContext('2d',{willReadFrequently:true});g.drawImage(im,0,0);const d=g.getImageData(0,0,im.width,im.height).data;
  for(let s=0;s<im.height/64;s++){const a=new Float32Array(128*64*3);let sum=0,ws=0,best=0,bx=0;for(let y=0;y<64;y++)for(let x=0;x<128;x++){const q=((s*64+y)*256+x)*4,e=2**(d[((s*64+y)*256+x+128)*4]-128)/255,k=(y*128+x)*3;for(let i=0;i<3;i++)a[k+i]=d[q+i]*e;const l=(a[k]+a[k+1]+a[k+2])/3,w=Math.sin((y+.5)/64*Math.PI);sum+=Math.min(l,6)*w;ws+=w;if(y<34&&l>best){best=l;bx=x}}
    SK.push({a,ex:ws/sum,bx})}}
function setSky(k){const s=SK[k];if(T.env)gl.deleteTexture(T.env);T.env=tex(128,64,gl.RGBA16F,gl.LINEAR,gl.REPEAT,6);
  // turn the sky so its sun sits where the shadows say it is
  const az=Math.atan2(-look.L[1],-look.L[0])/6.2832+.5;look.rotv=((s.bx+.5)/128-az+2)%1;look.ex=s.ex;
  let w=128,h=64,a=s.a.map(v=>Math.min(v,40/s.ex));for(let l=0;l<6;l++){const o=new Float32Array(w*h*4);for(let i=0;i<w*h;i++){o[i*4]=a[i*3];o[i*4+1]=a[i*3+1];o[i*4+2]=a[i*3+2];o[i*4+3]=1}gl.texSubImage2D(gl.TEXTURE_2D,l,0,0,w,h,gl.RGBA,gl.FLOAT,o);const W=w>>1,H=h>>1,n=new Float32Array(W*H*3);for(let y=0;y<H;y++)for(let x=0;x<W;x++)for(let i=0;i<3;i++)n[(y*W+x)*3+i]=(a[(y*2*w+x*2)*3+i]+a[(y*2*w+x*2+1)*3+i]+a[((y*2+1)*w+x*2)*3+i]+a[((y*2+1)*w+x*2+1)*3+i])/4;a=n;w=W;h=H}
  // nine numbers that sum up the light from every direction, average level kept at 1
  sh9.fill(0);let ws=0;for(let y=0;y<64;y++)for(let x=0;x<128;x++){const th=(y+.5)/64*Math.PI,ph=((x+.5)/128-look.rotv-.5)*6.2832,st=Math.sin(th),X=Math.cos(ph)*st,Y=Math.cos(th),Z=Math.sin(ph)*st,B=[1,2*Y,2*Z,2*X,3.75*X*Y,3.75*Y*Z,.3125*(3*Z*Z-1),3.75*X*Z,.9375*(X*X-Y*Y)],k=(y*128+x)*3;ws+=st;for(let b=0;b<9;b++)for(let i=0;i<3;i++)sh9[b*3+i]+=Math.min(s.a[k+i]*s.ex,8)*B[b]*st}
  for(let i=0;i<27;i++)sh9[i]/=ws;const l=[0,1,2].map(i=>sh9[i]),m=(l[0]+l[1]+l[2])/3;for(let i=0;i<27;i++)sh9[i]*=(.55+.45*m/l[i%3])/m}
function setLut(g){if(T.lut)gl.deleteTexture(T.lut);const N=16,d=new Uint8Array(N**3*4);for(let b=0;b<N;b++)for(let G=0;G<N;G++)for(let r=0;r<N;r++){let c=[r/15,G/15,b/15];const l=c[0]*.3+c[1]*.59+c[2]*.11;c=c.map((v,i)=>{v=l+(v-l)*g.sat;v=(v-.5)*g.con+.5;v=v*g.gain[i]+g.lift[i]*(1-v)*2;return Math.max(0,Math.min(1,v))});const k=((b*N+G)*N+r)*4;d[k]=c[0]*255;d[k+1]=c[1]*255;d[k+2]=c[2]*255;d[k+3]=255}
  T.lut=gl.createTexture();gl.bindTexture(gl.TEXTURE_3D,T.lut);gl.texImage3D(gl.TEXTURE_3D,0,gl.RGBA8,N,N,N,0,gl.RGBA,gl.UNSIGNED_BYTE,d);for(const[k,v]of[[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_R,gl.CLAMP_TO_EDGE]])gl.texParameteri(gl.TEXTURE_3D,k,v)}
const hex=c=>{const n=parseInt(c.slice(1),16);return[(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
function setWorld(w){world=w;look=Object.assign({},LOOKS_GL[w.L.id]);parts=[];setLut(look.grade);setSky(look.env);
  // ground
  const B=w.box,bw=B.x1-B.x0,bh=B.y1-B.y0;if(T.gw!==bw||T.gh!==bh){if(T.ga){gl.deleteTexture(T.ga);gl.deleteTexture(T.gk);gl.deleteTexture(T.gn);gl.deleteFramebuffer(rtg)}T.gw=bw;T.gh=bh;T.ga=tex(bw,bh,gl.RGBA8);T.gk=tex(bw,bh,gl.RGBA8);T.gn=tex(bw,bh,gl.RGBA8);rtg=fbo([T.gn])}
  upload(T.ga,w.ground);const kc=mk(W0,H0),kg=kc.getContext('2d');(w.L.kind||KINDMAP[w.L.id])((k,x,y,W,H)=>{const v=KIND[k]*20;kg.fillStyle=`rgb(${v},${v},${v})`;kg.fillRect(x,y,W,H)},kg);
  // carry the material at each edge of the map out into the surroundings
  const bc=mk(bw,bh),bg=bc.getContext('2d');bg.imageSmoothingEnabled=false;const xs=[[0,1,0,-B.x0],[0,W0,-B.x0,W0],[W0-1,1,W0-B.x0,B.x1-W0]],ys=[[0,1,0,-B.y0],[0,H0,-B.y0,H0],[H0-1,1,H0-B.y0,B.y1-H0]];for(const[sx,sw,dx,dw]of xs)for(const[sy,sh,dy,dh]of ys)if(dw>0&&dh>0)bg.drawImage(kc,sx,sy,sw,sh,dx,dy,dw,dh);
  if(EDGE[w.L.id].kind){bg.save();bg.translate(-B.x0,-B.y0);bg.beginPath();bg.rect(B.x0,B.y0,bw,-B.y0);bg.rect(B.x0,H0,bw,B.y1-H0);bg.rect(B.x0,0,-B.x0,H0);bg.rect(W0,0,B.x1-W0,H0);bg.clip();EDGE[w.L.id].kind((k,x,y,W,H)=>{const v=KIND[k]*20;bg.fillStyle=`rgb(${v},${v},${v})`;bg.fillRect(x,y,W,H)},B);bg.restore()}upload(T.gk,bc);
  gl.disable(gl.BLEND);gl.bindVertexArray(vaoFs);gl.bindFramebuffer(gl.FRAMEBUFFER,rtg);gl.viewport(0,0,bw,bh);let u=use('gb');gl.uniform2f(u.uW,bw,bh);bind(u,{uA:T.ga,uK:T.gk});full();
  // people sheet
  const items=new Map();let x=0,y=0,rowH=0;const put=(c,wd,ht,o)=>{if(!c||items.has(c))return;if(x+wd>4096){x=0;y+=rowH;rowH=0}items.set(c,Object.assign({x,y,w:wd,h:ht},o));x+=wd;rowH=Math.max(rowH,ht)};
  for(const p of w.ppl)if(p.sh)put(p.sh,CW*11,CH,{cw:CW,ch:CH,r:4,sk:hex(p.p.skin),m:p.p.pat==='astro'?.25:p.p.pat==='benny'?.42:.86});
  for(const p of w.ppl){if(p.a)for(const s of p.a.r)put(s,s.width,s.height,{r:3,m:.8});if(p.balloon)put(p.balloon,p.balloon.width,p.balloon.height,{r:6,m:1.7,up:.1});if(p.umb)put(p.umb,p.umb.width,p.umb.height,{r:9,m:1.75,up:.3})}
  board=board||(()=>{const c=mk(20,5),g=c.getContext('2d');g.fillStyle='#221830';g.fillRect(0,0,20,3);g.fillStyle='#e8442e';g.fillRect(1,0,18,1);g.fillStyle='#f2f0e6';g.fillRect(3,3,3,2);g.fillRect(14,3,3,2);return c})();put(board,20,5,{r:2,m:.4});
  const Q=w.sheets;put(Q.ufo,Q.ufo.width,Q.ufo.height,{r:5,m:.12,up:.2});Q.planes.forEach(c=>put(c,c.width,c.height,{r:3,m:.5}));Q.arrows.flat().forEach(c=>put(c,c.width,c.height,{r:2,m:.4}));Q.conga.forEach(c=>put(c.sh,CW*11,CH,{cw:CW,ch:CH,r:4,sk:hex(c.p.skin),m:.86}));Q.dogs.forEach(a=>[...a.r].forEach(c=>put(c,c.width,c.height,{r:3,m:.8})));if(w.props.some(p=>p.k==='tube'))Q.tubes.forEach(F=>put(F.a,F.a.width,F.h,{cw:F.w,ch:F.h,r:5,m:1.7}));
  Q.fly.forEach(F=>F.flat().forEach(c=>put(c,c.width,c.height,{r:2,m:.8})));put(Q.rise.sh,CW*11,CH,{cw:CW,ch:CH,r:4,sk:hex(Q.rise.p.skin),m:.7});
  w.ropes=(w.L.bunting||w.L.strings||[]).map(s=>ropeSprite(s,!!w.L.strings));for(const r of w.ropes)put(r.c,r.c.width,r.c.height,{r:1,m:w.L.strings?.8:1.6});
  if(w.ferris){x=0;y+=rowH;rowH=0;put(w.ferris.a,w.ferris.a.width,w.ferris.h,{cw:w.ferris.w,ch:w.ferris.h,r:2,m:.3});x=0;y+=rowH;rowH=0;put(w.ferris.l,w.ferris.l.width,w.ferris.h,{r:1,m:.5})}
  const H=y+rowH;if(!atlas||atlas.h<H){if(atlas){gl.deleteTexture(T.qa);gl.deleteTexture(T.qn);gl.deleteFramebuffer(atlas.f)}T.qa=tex(4096,H,gl.RGBA8);T.qn=tex(4096,H,gl.RGBA8);atlas={h:H,f:fbo([T.qn])}}
  let n=0;const d=idata;for(const[c,i]of items){upload(T.qa,c,i.x,i.y,i.w,i.h);const k=n++*16;d[k]=i.x;d[k+1]=i.y;d[k+2]=i.w;d[k+3]=i.h;d[k+4]=i.cw||i.w;d[k+5]=i.ch||i.h;d[k+6]=i.r;d[k+7]=i.up||.06;const s=i.sk||[9,9,9];d[k+8]=s[0];d[k+9]=s[1];d[k+10]=s[2];d[k+11]=i.m}
  gl.bindFramebuffer(gl.FRAMEBUFFER,atlas.f);gl.viewport(0,0,4096,atlas.h);gl.bindVertexArray(vaoI);u=use('pb');gl.uniform2f(u.uAS,4096,atlas.h);bind(u,{uQA:T.qa});inst(d,n);w.items=items;
  // lamps, with a per-lamp colour
  const t=[[1,1,1],[1.25,.62,.95],[.6,1,1.25],[1.25,.62,.22]];w.lamps=w.L.light?w.L.light.pools().concat(w.edgeLamps).map(([x,y,r,k])=>({x,y,r:r*1.15,z:look.lh,c:look.lamp.map((v,i)=>v*t[k][i])})):[];w.glOf=w;w.glDirty=0}
let rtg,board,parts=[];
function ropeSprite([x0,y0,x1,y1],lit){const n=Math.abs(x1-x0)|0,c=mk(n+8,34),g=c.getContext('2d'),bulbs=[];for(let i=0;i<=n;i+=2){const y=Math.sin(i/n*Math.PI)*16|0;g.fillStyle='#221830';g.fillRect(i+4,y+1,2,1);if(i%14===0){const k=i/14|0;if(lit)bulbs.push([i+4,y+2,k]);else{g.fillRect(i+1,y+2,8,3);g.fillRect(i+2,y+5,6,2);g.fillRect(i+3,y+7,4,2);g.fillStyle=['#e8442e','#ffc21f','#1f7fd6','#f2f0e6'][k%4];g.fillRect(i+2,y+2,6,2);g.fillRect(i+3,y+4,4,2);g.fillRect(i+4,y+6,2,2)}}}
  return{c,x:Math.min(x0,x1)-4,y:y0-46,base:y0,bulbs}}

/* ---------- particles ---------- */
const emit=(o)=>{if(parts.length<520)parts.push(o)};
function particles(w,dt,ox,oy,vw,vh,puffs){const t=look.parts,A=vw*vh/330000,rx=()=>ox+Math.random()*vw,ry=()=>oy+Math.random()*vh,n=r=>Math.random()<r*dt*Math.max(.3,A);
  if(w.puff){const P=w.puff;w.puff=null;if(on[11])for(let i=0;i<3;i++)emit({x:P.x+Math.random()*8-4,y:P.y,h:P.h,vx:Math.random()*14-7,vy:0,vh:16+Math.random()*16,l:1.3,L:1.3,s:5,grow:6,c:[.6,.57,.6],a:.5})}
  if(w.debris&&w.debris.dust){const D=w.debris;w.debris=null;if(on[11])for(let i=0;i<D.n;i++){const a=i/D.n*6.28;emit({x:D.x+Math.cos(a)*20,y:D.y+Math.sin(a)*8,h:2,vx:Math.cos(a)*56,vy:Math.sin(a)*30,vh:14,l:.7,L:.7,s:4,grow:4,c:[.75,.68,.56],a:.6})}}
  if(w.debris){const D=w.debris;w.debris=null;if(on[11])for(let i=0;i<D.n;i++){const a=Math.random()*6.28,s=30+Math.random()*130,f=i%3;emit({x:D.x,y:D.y,h:8,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.6,vh:70+Math.random()*150,g:240,l:1.1+Math.random()*1.1,L:2.2,s:f?2:3,c:f===0?[.25,.2,.28]:f===1?[3,1.5,.35]:[[1.6,.35,.7],[.3,1.3,1.6],[1.6,1.3,.3]][i%9/3|0],a:1,hot:f===1})}}
  if(on[11]){
    if(look.confetti&&n(7)){const c=[[1.5,.3,.25],[1.5,1.1,.2],[.25,.7,1.5],[1.5,.5,.9],[1.5,1.45,1.3]][Math.random()*5|0];emit({x:rx(),y:ry()+40,h:110,vx:8+Math.random()*10,vy:0,vh:-13,l:7,L:7,s:2,c,a:1,w:1,flut:1})}
    if(t==='dust'||t==='motes'){for(let i=0;i<2;i++)if(n(26))emit({x:rx(),y:ry(),h:10+Math.random()*60,vx:4+Math.random()*8,vy:-1,vh:-1,l:5,L:5,s:1,c:t==='motes'?[1.1,.8,1.6]:[1.5,1.35,1.0],a:.5,w:1});if(t==='dust'&&n(2.2))emit({x:ox-8,y:ry(),h:4,vx:34+Math.random()*30,vy:Math.random()*8-4,vh:0,l:9,L:9,s:3,c:[.86,.82,.7],a:1,flut:1})}
    if(t==='sand'){if(n(60))emit({x:rx(),y:oy+Math.random()*vh,h:2+Math.random()*5,vx:52+Math.random()*50,vy:4,vh:0,l:1.3,L:1.3,s:1,c:[1.25,.95,.55],a:.6});if(n(14))emit({x:rx(),y:ry(),h:20+Math.random()*60,vx:9,vy:0,vh:-1,l:5,L:5,s:1,c:[2,1.4,.8],a:.55,w:1})}
    if(t==='fireflies'){if(n(16))emit({x:rx(),y:ry(),h:8+Math.random()*30,vx:0,vy:0,vh:2,l:5,L:5,s:2,c:[1.6,2.4,.5],a:1,w:3,blink:1})}
    if(t==='wisps'){if(n(14))emit({x:rx(),y:ry(),h:8+Math.random()*34,vx:0,vy:0,vh:3,l:5,L:5,s:2,c:[.5,2.4,1.3],a:.9,w:3,blink:1});if(n(5))emit({x:rx(),y:ry(),h:70,vx:14,vy:2,vh:-15,l:4.6,L:4.6,s:2,c:[1.0,.5,.12],a:1,flut:1,w:4})}
    if(t==='rain'&&on[12])for(let x=130;x<W0;x+=210){const y=w.land?520:640;if(x>ox-20&&x<ox+vw+20&&y>oy&&y<oy+vh+40&&Math.random()<dt*9)emit({x:x+Math.random()*10-5,y,h:2,vx:-6+Math.random()*4,vy:0,vh:20+Math.random()*12,l:2.4,L:2.4,s:5,grow:7,c:[.7,.76,.86],a:.3,w:2})}
    if(t==='pollen'){if(n(2.2))emit({x:rx(),y:ry(),h:14+Math.random()*20,vx:8,vy:0,vh:1,l:6,L:6,s:2,c:[[2,1.2,.3],[.7,1.1,2],[2,.8,1.5]][Math.random()*3|0],a:1,flut:1,w:7});if(n(30))emit({x:rx(),y:ry(),h:10+Math.random()*70,vx:-7-Math.random()*6,vy:1,vh:-2,l:6,L:6,s:1,c:[1.9,1.8,1.1],a:.7,w:2});if(n(3))emit({x:rx(),y:ry(),h:70,vx:-12,vy:2,vh:-13,l:5.4,L:5.4,s:2,c:Math.random()<.5?[.5,.8,.15]:[1.1,.75,.15],a:1,flut:1,w:4})}
    if(t==='rain'){for(let i=0;i<9;i++)if(Math.random()<A*dt*60*1.3)emit({x:rx()+20,y:ry()+20,h:120+Math.random()*60,vx:-46,vy:0,vh:-430-Math.random()*90,l:1,L:1,s:1,tall:8,c:[.72,.84,1.1],a:.55,drop:1})}
    if(w.dance&&n(110)){const c=[[1.6,.4,.9],[.3,1.4,1.5],[1.7,1.3,.2],[.7,1.5,.4]][Math.random()*4|0];emit({x:rx(),y:ry(),h:120,vx:0,vy:0,vh:-38,l:3.2,L:3.2,s:2,c,a:1,flut:1,w:9})}
    for(const p of w.props)if(p.l<ox+vw&&p.l+p.w>ox&&p.y>oy&&p.t<oy+vh){
      if((p.k==='hotdog'||p.k==='drinks'&&t==='rain')&&Math.random()<dt*7)emit({x:p.x-12+Math.random()*20,y:p.y-6,h:44,vx:5+Math.random()*4,vy:0,vh:15,l:2.6,L:2.6,s:4,grow:4,c:[.75,.75,.8],a:.22,w:3});
      if(p.jet)for(let i=0;i<3;i++)if(Math.random()<dt*42){const a=Math.random()*6.28,s=6+Math.random()*16;emit({x:p.x,y:p.y-52,h:34,vx:Math.cos(a)*s,vy:Math.sin(a)*s*.66,vh:62+Math.random()*26,g:128,l:1.5,L:1.5,s:2,c:[1.1,1.35,1.5],a:.95,floor:20})}}
    for(const p of w.ppl)if(p.skate&&Math.random()<dt*9&&p.x>ox&&p.x<ox+vw)emit({x:p.x-Math.sign(p.vx)*9,y:p.y,h:1,vx:p.vx*.15,vy:0,vh:7,l:.5,L:.5,s:2,grow:2,c:[.7,.68,.7],a:.4})}
  else parts.length=0;
  const out=[];for(const p of parts){p.l-=dt;if(p.g)p.vh-=p.g*dt;p.h+=p.vh*dt;p.x+=p.vx*dt+(p.w?Math.sin(w.t*2.1+p.L*9+p.y)*p.w*dt*3:0);p.y+=p.vy*dt;
    if(p.drop&&p.h<=0){if(Math.random()<.5)for(const s of[-1,1])out.push({x:p.x,y:p.y,h:1,vx:s*16,vy:0,vh:28,g:150,l:.24,L:.24,s:1,c:p.c,a:.8});continue}
    if(p.l<=0||p.h<(p.floor||0)-(p.g?0:3))continue;out.push(p)}parts=out}
const seasonal=c=>c;

/* ---------- one frame ---------- */
let perf={t:0,n:0,bad:0},lastCam=null;
function render(w,o){ // o: ox oy fx fy vw vh z dpr pw ph dt cam iris list pose shake
  if(!ok||lost)return false;if(w.glOf!==w||w.glDirty)setWorld(w);const{ox,oy,vw,vh}=o,u0=on.reduce((a,v,i)=>a|(v&&!(Math.min(Q0,cap)===0&&(i===5||i===6||i===8||i===9))?1<<i:0),0);
  far=vw*vh>520000?1:0;tier=2-Math.min(Q0,cap);
  targets(vw,vh);V.ox=ox;V.oy=oy;V.w=vw;V.h=vh;V.t=w.t%3600;V.flags=u0;particles(w,o.dt,ox,oy,vw,vh);
  const L=look.L,d=idata;let n=0;const vis=[],I=w.items;
  // sprite list, back to front
  const add=(x,y,W,H,sx,sy,sw,sh,base,tx,vx,vy,em)=>{if(n>=4000)return;const k=n++*16;d[k]=x;d[k+1]=y;d[k+2]=W;d[k+3]=H;d[k+4]=sx;d[k+5]=sy;d[k+6]=sw;d[k+7]=sh;d[k+8]=base;d[k+9]=tx;d[k+10]=vx/16;d[k+11]=vy/16;d[k+12]=L[0];d[k+13]=L[1];d[k+14]=sw<0?-1:1;d[k+15]=em};
  const item=(c,x,y,base,vx=0,em=0,flip=false)=>{const i=I.get(c);if(i)add(x,y,i.w,i.h,flip?i.x+i.w:i.x,i.y,flip?-i.w:i.w,i.h,base,1,vx,0,em)};
  const MG=130,flats=[];const list=[];
  for(const p of w.props)if(p.l<ox+vw+MG&&p.l+p.w>ox-MG&&p.t<oy+vh+MG&&p.t+p.h>oy-MG)(p.flat?flats:list).push(p);
  list.push(...w.mov.filter(p=>p.l<ox+vw+MG&&p.l+p.w>ox-MG));for(const p of w.ppl)if(p.x>ox-60&&p.x<ox+vw+60&&p.y>oy-60&&p.y<oy+vh+70)list.push(p);list.sort((a,c)=>a.y-c.y);
  for(const p of flats)add(p.l-ox,p.t-oy,p.w,p.h,p.sx,p.sy,p.w,p.h,p.y-oy,0,0,0,0);
  const slow=1/60*3.2;
  for(const p of list){const by=Math.round(p.y)-oy;
    if(p.k==='ferris'){const F=w.ferris,f=(w.t*7|0)%F.N,i=I.get(F.a);add(p.l-ox,p.t-oy,F.w,F.h,i.x+f*F.w,i.y,F.w,F.h,by,1,0,0,0)}
    else if(p.k==='tube'){const F=w.sheets.tubes[p.c],i=I.get(F.a),f=(w.t*11+p.ph|0)%F.N;add(p.l-ox,p.t-oy,F.w,F.h,i.x+f*F.w,i.y,F.w,F.h,by,1,0,0,.12)}
    else if(p.k){add(p.l-ox,p.t-oy,p.w,p.h,p.flip?p.sx+p.w:p.sx,p.sy,p.flip?-p.w:p.w,p.h,by,0,0,0,0);if(p.k==='lantern')vis.push([p.l+(p.w>>1)-ox,p.t+8-oy,[3,2,1]]);else if(p.k==='gLamp')vis.push([p.l+(p.w>>1)-ox,p.t+37-oy,[3,1.9,.7]]);else if(p.k==='gPump'||p.k==='gPumpT')vis.push([p.l+(p.w>>1)-ox,p.t+15-oy,[2.6,1.2,.25],1]);else if(p.k==='gFire'){const f=1+Math.sin(w.t*13+p.x)*.15;vis.push([p.l+(p.w>>1)-ox,p.t+2-oy,[3.4*f,1.7*f,.4]])}else if(p.k==='streetl')vis.push([p.l+5-ox,p.t+6-oy,[3,2.2,1.2]])}
    else{const x=Math.round(p.x)-ox;if(p.a){const q=o.pose(w,p),s=p.a.r[q.fr];item(s,x-(s.width>>1),by-s.height+2-q.lift,by,(p.run||0)*slow,0,p.dir===3);continue}
      const q=o.pose(w,p),i=I.get(p.sh);if(!i)continue;let c=q.col,fl=false;if(c>=11){c-=5;fl=true}const vx=p.skate?p.vx*slow:0;
      if(p.skate)item(board,x-10,by-1,by+3,vx);
      add(x-CX+(fl?0:0),by-FY-q.lift,CW,CH,i.x+(c+(fl?1:0))*CW,i.y,fl?-CW:CW,CH,by,1,vx,0,0);
      if(p.balloon)item(p.balloon,x+3+Math.round(Math.sin(w.t*1.4+p.bias)*2),by-p.h-(p.kite?40:22)-q.lift,by);
      if(p.umb)item(p.umb,x-17,by-p.h-8-q.lift,by)}}
  const nMain=n;for(const r of w.ropes)if(r.x<ox+vw&&r.x+r.c.width>ox)item(r.c,r.x-ox,r.y-oy,r.base-oy);
  for(const s of w.sky)if(s.k)add(s.l-ox,s.t-oy,s.w,s.h,s.flip?s.sx+s.w:s.sx,s.sy,s.flip?-s.w:s.w,s.h,Math.round(s.y)-oy,0,(s.vx||0)*slow,0,s.em||0);else item(s.c,Math.round(s.x-s.c.width/2)-ox,Math.round(s.y-s.h-s.c.height)-oy,Math.round(s.y)-oy,0,s.em||0);
  // lamps in reach, nearest to the middle first
  const lp=new Float32Array(NL*4),lc=new Float32Array(NL*4);let nl=0;const cx=ox+vw/2,cy=oy+vh/2;const push=(x,y,z,r,c,k)=>{if(nl<NL){lp.set([x-ox,y-oy,z,r],nl*4);lc.set([c[0],c[1],c[2],k],nl*4);nl++}};
  const temp=()=>nl;for(const g of w.glows)push(g.x,g.y,g.z,g.r,g.c,g.k*Math.min(1,g.d*(g.b?1:.8))*(g.b?.8+.2*Math.sin(w.t*18):1));for(const B of w.beams)push(B.x,B.y,132,110,[.6,2.2,1.2],1.3);for(const m of w.mov)if(m.k==='police'&&Math.abs(m.x-ox-vw/2)<vw)push(m.x,m.y,30,120,(w.t*3|0)%2?[2.6,.3,.3]:[.3,.5,3],1.1);const nTemp=nl;
  if(w.dance){for(let i=0;i<4;i++){const a=w.t*(1.1+i*.23)*(i%2?1:-1)+i*1.6;push(cx+Math.cos(a)*vw*.33,cy+40+Math.sin(a*1.3)*vh*.26,88,95,[[2.6,.5,1.5],[.4,1.9,2.3],[2.4,1.7,.3],[1.2,.6,2.6]][i],1.1)}}
  for(const f of w.fx)if(f.k==='firework'){const a=w.flash;if(a>.02){const c=[[2.2,1.3,.7],[1,1.5,2.4],[2.3,.8,1.6]][(f.sx*30|0)%3];push(ox+f.sx*vw,oy+f.sy*vh+130,190,620,c,a*.75);break}}
  w.lamps.filter(l=>Math.abs(l.x-cx)<vw/2+l.r&&Math.abs(l.y-cy)<vh/2+l.r+30).sort((a,b)=>Math.hypot(a.x-cx,a.y-cy)-Math.hypot(b.x-cx,b.y-cy)).forEach(l=>push(l.x,l.y,l.z,l.r,l.c,1));
  if(w.L.floor){const f=w.L.floor;push(f[0]+100,f[1]+80,34,150,[[1.4,.5,.9],[.4,1.2,1.3],[1.4,1.1,.3],[.7,1.3,.5]][(w.t*(w.dance?4:1.2)|0)%4],.28)}
  // casters thrown by lamps
  const total=n;const casters=[];if(w.lamps.length){for(const p of list){if(p.k&&!SLIMK.has(p.k))continue;const x=p.x-ox,y=p.y-oy;let c=0;for(let i=w.dance?nTemp+4:nTemp;i<nl&&c<2;i++){const lx=lp[i*4],ly=lp[i*4+1],r=lp[i*4+3];if(r>300)continue;const dx=x-lx,dy=y-ly,ds=Math.hypot(dx,dy);if(ds>r*.95||ds<7)continue;const len=Math.min(ds/lp[i*4+2],1.5);casters.push([p,dx/ds*len,dy/ds*len,(1-ds/r)*.95]);c++}}}
  gl.bindBuffer(gl.ARRAY_BUFFER,ibuf);gl.bindVertexArray(vaoI);gl.disable(gl.BLEND);
  // 1 shadow map
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt.sh.f);gl.viewport(0,0,vw+2*M,vh+2*M);gl.clearColor(0,0,0,0);gl.clear(gl.COLOR_BUFFER_BIT);gl.enable(gl.BLEND);gl.blendEquation(gl.MAX);gl.blendFunc(gl.ONE,gl.ONE);
  let u=use('sh');gl.uniform1i(u.uMode,1);bind(u,{uPA:T.pa,uQA:T.qa});const keep=d.slice(0,total*16);let m=0;const src=keep;
  for(let i=flats.length;i<total;i++){if(i>=nMain&&i<total-w.sky.length)continue;d.set(src.subarray(i*16,i*16+16),m*16);d[m*16+15]=-1;m++}
  // thick things cast from their back edge too
  for(const p of list)if(p.k&&p.fd>9&&m<3900){const k=m*16,fr=p.k==='ferris'||p.k==='tube'?null:p;if(!fr)continue;d.set([p.l-ox,p.t-oy-p.fd*.7,p.w,p.h,p.sx,p.sy,p.w,p.h,Math.round(p.y-p.fd*.7)-oy,0,0,0,L[0],L[1],1,-1],k);m++}
  for(const[p,lx,ly,s]of casters){if(m>=4000)break;const by=Math.round(p.y)-oy,x=Math.round(p.x)-ox;if(p.k)d.set([p.l-ox,p.t-oy,p.w,p.h,p.sx,p.sy,p.w,p.h,by,0,0,0,lx,ly,1,s],m*16);else if(p.a)continue;else{const i=I.get(p.sh);d.set([x-CX,by-FY,CW,CH,i.x,i.y,CW,CH,by,1,0,0,lx,ly,1,s],m*16)}m++}
  inst(d,m);gl.blendEquation(gl.FUNC_ADD);gl.disable(gl.BLEND);d.set(keep);
  // 2 surfaces
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt.g0.f);gl.viewport(0,0,vw,vh);gl.bindVertexArray(vaoFs);u=use('gr');const fl=w.L.floor;gl.uniform4f(u.uFloor,fl?fl[0]:0,fl?fl[1]:0,fl?fl[2]:0,fl?fl[3]:0);gl.uniform1f(u.uDance,Math.floor(w.t*(w.dance?4:1.2)));gl.uniform1f(u.uPud,look.pud);gl.uniform1f(u.uSea,w.L.sea?1:0);gl.uniform1f(u.uRain,w.L.rain?1:0);gl.uniform4i(u.uB,w.box.x0,w.box.y0,T.gw,T.gh);bind(u,{uA:T.ga,uG:T.gn});full();
  gl.bindVertexArray(vaoI);u=use('g');gl.uniform1i(u.uMode,0);bind(u,{uPA:T.pa,uPN:T.pn,uPM:T.pm,uQA:T.qa,uQN:T.qn});inst(d,total);
  // 3 mirror image
  const refl=on[6]&&tier<2;if(refl){gl.bindFramebuffer(gl.FRAMEBUFFER,rt.re.f);gl.clear(gl.COLOR_BUFFER_BIT);u=use('re');gl.uniform1i(u.uMode,2);gl.uniform3fv(u.uAmb,look.amb);gl.uniform3fv(u.uSun,look.sun);bind(u,{uPA:T.pa,uQA:T.qa});inst(d,nMain)}
  const flash=w.L.rain||w.L.bolts?w.flash*(w.L.rain?1.1:.8):w.L.fireworks?w.flash*.16:0,F=[flash*.85,flash*.92,flash*1.15];
  const lights=u=>{gl.uniform1i(u.uN,nl);gl.uniform4fv(u.uLP,lp);gl.uniform4fv(u.uLC,lc);gl.uniform2fv(u.uL,L);gl.uniform3fv(u.uSun,look.sun);gl.uniform3fv(u.uFlash,F);gl.uniform1f(u.uCloud,look.clouds)};
  gl.bindVertexArray(vaoFs);
  // 4 light in the air, half size
  const vol=on[8]&&tier<2;if(vol){gl.bindFramebuffer(gl.FRAMEBUFFER,rt.vo.f);gl.viewport(0,0,(vw>>1)+1,(vh>>1)+1);u=use('v');lights(u);gl.uniform1f(u.uFog,look.fog);bind(u,{uS:rt.sh.t});full();gl.viewport(0,0,vw,vh)}
  // 5 lighting
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt.c.f);u=use('l');lights(u);gl.uniform3fv(u.uAmb,look.amb);gl.uniform3fv(u.uSH,sh9);gl.uniform1f(u.uRot,look.rotv);gl.uniform1f(u.uEx,look.ex);gl.uniform1f(u.uWarm,look.sky||.62);bind(u,{u0:rt.g0.t,u1:rt.g1.t,u2:rt.g2.t,uS:rt.sh.t,uRe:rt.re.t,uE:T.env});full();
  // 6 glow, particles and effect strips
  gl.bindVertexArray(vaoI);gl.enable(gl.BLEND);gl.blendFuncSeparate(gl.SRC_ALPHA,gl.ONE_MINUS_SRC_ALPHA,gl.ZERO,gl.ONE);u=use('x');const q=(x,y,W,H,sx,sy,sw,sh,c,a)=>{const k=n++*16;d[k]=x;d[k+1]=y;d[k+2]=W;d[k+3]=H;d[k+4]=sx;d[k+5]=sy;d[k+6]=sw;d[k+7]=sh;d[k+8]=c[0];d[k+9]=c[1];d[k+10]=c[2];d[k+11]=a};
  n=0;const lvl=(look.amb[0]+look.sun[0]*.6);for(const p of parts){if(n>3500)break;const s=Math.round(p.s+(p.grow?p.grow*(1-p.l/p.L):0)),fade=Math.min(1,p.l*2,(p.L-p.l)*3+.15),y=p.y-p.h-oy;let k=p.blink?.5+.5*Math.sin(w.t*4+p.L+p.x):1,W=s,H=p.tall||s;if(p.flut&&Math.sin(w.t*9+p.y)>.2)H=1;const lm=p.blink||p.hot||w.dance?1:Math.min(1,.35+lvl*.6);q(Math.floor(p.x-ox-W/2),Math.floor(y),W,H,0,0,1,1,p.c.map(v=>v*lm),p.a*fade*k)}
  if(w.L.strings)w.ropes.forEach(r=>{for(const[bx,by,k]of r.bulbs){const c=[[2.4,1.7,.8],[2.4,.7,1.5],[.8,1.9,2.4],[1.6,2.4,.8]][k%4],a=(k+(w.t*2|0))%3?1:.45,x=r.x+bx-ox,y=r.y+by-oy;if(x<-8||x>vw+8||n>3990)continue;q(x-3,y-2,7,7,0,0,1,1,c,.16*a);q(x-1,y,3,3,0,0,1,1,c,a)}});
  if(w.lamps.length)for(const p of vis)if(n<3900){const[x,y,c,s]=p;q(x-9,y-8,19,17,0,0,1,1,c,.09);q(x-6,y-5,13,11,0,0,1,1,c,.16);if(!s)q(x-3,y-3,7,6,0,0,1,1,c,.9)}
  if(n){gl.uniform1f(u.uTex,0);gl.uniform2f(u.uTS,1,1);bind(u,{uX:T.white});inst(d,n)}
  gl.uniform1f(u.uTex,1);
  if(w.ferris)for(const p of w.props)if(p.k==='ferris'){const F=w.ferris,f=(w.t*7|0)%F.N,i=I.get(F.l);n=0;q(p.l-ox,p.t-oy,F.w,F.h,i.x+f*F.w,i.y,F.w,F.h,[2.6,2.2,2.2],1);gl.uniform2f(u.uTS,4096,atlas.h);bind(u,{uX:T.qa});inst(d,1)}
  for(const f of w.fx){const X=FX[f.k],i=img['fx_'+f.k],nf=(Math.max(0,f.t)*X.fps|0)%X.n;if(f.t<0)continue;n=0;const x=f.k==='firework'?f.sx*vw:f.x-ox,y=f.k==='firework'?f.sy*vh:f.y-oy,g={firework:2.4,boom:1.7,zap:2.2,hole:1.3,pow:1.2,tornado:1.9}[f.k]||1;q(Math.round(x-X.px),Math.round(y-X.py),X.w,X.h,nf%X.c*X.w,(nf/X.c|0)*X.h,X.w,X.h,[g,g,g],1);if(f.k==='tornado')for(const[o,e]of[[7,-5],[13,6]]){const m=(nf+o)%X.n;q(Math.round(x-X.px)+e+X.w,Math.round(y-X.py)-2,-X.w,X.h,m%X.c*X.w,(m/X.c|0)*X.h,X.w,X.h,[1.7,1.65,1.6],.8)}gl.uniform2f(u.uTS,i.width,i.height);bind(u,{uX:T['x_'+f.k]});inst(d,n)}
  n=0;const es=o.es;for(const p of w.ppl)if(p.em&&n<200){const X=Math.round(p.x)-ox,Y=Math.round(p.y)-oy;if(X<-20||X>vw+20||Y<0||Y>vh+60)continue;const u=p.em,pop=u.T-u.t<.12?1:0;q(X-9*es,Y-p.h-(p.umb?10:0)-(p.hat5||4)-18*es-o.pose(w,p).lift+pop*3-(Math.sin((u.T-u.t)*7)>0?1:0),18*es,18*es,u.k*18,0,18,18,[1.05,1.05,1.05],1)}
  if(n){gl.uniform2f(u.uTS,img.emotes.width,18);bind(u,{uX:T.emo});inst(d,n)}
  gl.disable(gl.BLEND);gl.bindVertexArray(vaoFs);
  // 7 blur, tone, grade, palette
  let cvx=0,cvy=0;if(lastCam&&lastCam.w===w){const k=Math.min(1,.0166/Math.max(o.dt,.004));cvx=(o.cam.x-lastCam.x)*k*.8;cvy=(o.cam.y-lastCam.y)*k*.8;if(Math.hypot(cvx,cvy)>60)cvx=cvy=0}lastCam={w,x:o.cam.x,y:o.cam.y};if(!o.blur)cvx=cvy=0;
  gl.bindFramebuffer(gl.FRAMEBUFFER,rt.p.f);u=use('po');gl.uniform2f(u.uCam,cvx,cvy);gl.uniform1f(u.uVol,vol?1:0);gl.uniform1f(u.uRay,look.rays||0);gl.uniform1f(u.uLas,w.dance&&on[12]?1:0);gl.uniform4fv(u.uMist,look.mist);gl.uniform2fv(u.uBand,look.band||[0,0]);const bk=w.bankS||[0,1,0];gl.uniform4f(u.uBank,bk[0],bk[1],bk[2],0);const ir=o.iris;gl.uniform3f(u.uIris,ir?ir.x-ox:0,ir?ir.y-oy:0,ir?ir.r:-1);bind(u,{uC:rt.c.t,uVo:rt.vo.t,u2:rt.g2.t,uLut:T.lut});full();
  // 8 scale up, whole pixels only
  if(cv.width!==o.pw||cv.height!==o.ph){cv.width=o.pw;cv.height=o.ph}
  gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,o.pw,o.ph);u=use('b');gl.uniform2f(u.uV,o.s,0);gl.uniform4f(u.uD,o.pw,o.ph,o.dx,o.dy);bind(u,{uC:rt.p.t});full();
  return true}
const SLIMK=new Set(['lantern','streetl','tree','treeL','cone','hydrant','trash','gLamp','gs1','gs2','gs3','gs4','gs5','gs7','gs8','gObel','gPine','gPineC','gPineF']);
// step the cost down if the phone can't keep up
function watch(ms){if(ms>200)return;perf.t+=ms;if(++perf.n>=90){const a=perf.t/perf.n;perf.t=perf.n=0;if(perf.far!==far){perf.far=far;perf.bad=0}else if(a>23){if(++perf.bad>=2&&Math.min(Q0,cap)>0){cap=Math.min(Q0,cap)-1;perf.bad=0}}else perf.bad=0}}
return{init,render,watch,on,persist,get ok(){return ok&&!lost},get tier(){return tier},set tier(v){cap=2;Q0=2-v},get q(){return Q0},set q(v){Q0=v;cap=2;try{localStorage.setItem('benny-q',v)}catch(e){}},get eff(){return Math.min(Q0,cap)},get parts(){return parts.length},err:()=>gl.getError()}})();
