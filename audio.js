// Sound: short effects, one looping track per place, and Benny's keys panned to where he is.
// The songs are original to this game. Each file carries a little extra on both ends so the loop point is seamless.
const SONGS={"t_theme":49.65517,"t_swap":58.77551,"t_beach":57.83132,"t_arcade":55.65218,"t_fair":41.37932,"t_rain":46.82927,"t_grave":45.71429,"t_finale":44.65116};
const Snd=(()=>{let ac,master,mus,musG,rainSrc,rainG,want=null,raw={},buf={};let on=true;try{on=localStorage.getItem('benny-sound')!=='off'}catch(e){}
  const names=['click','miss','extra','open','star','win','lose','jingle','paper','step','thud','whump','clang','wood','stone','bell','v1','v2','v3','v4'];
  const get=n=>raw[n]||(raw[n]=fetch('snd/'+n+'.mp3').then(r=>r.arrayBuffer()).catch(()=>null));
  const dec=async n=>{if(buf[n])return buf[n];const a=await get(n);if(!a||!ac)return null;return buf[n]=await new Promise(r=>ac.decodeAudioData(a.slice(0),r,()=>r(null)))};
  const play=(n,{v=1,pan=0,rate=1}={})=>{if(!ac||!on)return;dec(n).then(b=>{if(!b)return;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.playbackRate.value=rate;g.gain.value=v;s.connect(g);
    if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=Math.max(-1,Math.min(1,pan));g.connect(p);p.connect(master)}else g.connect(master);s.start()})};
  const loop=(n,v)=>dec(n).then(b=>{if(!b)return null;const s=ac.createBufferSource(),g=ac.createGain();s.buffer=b;s.loop=true;if(SONGS[n]){s.loopStart=.25;s.loopEnd=.25+SONGS[n]}g.gain.value=0;g.gain.linearRampToValueAtTime(v,ac.currentTime+.8);s.connect(g);g.connect(master);s.start(0,SONGS[n]?.25:0);return{s,g}});
  const stop=o=>{if(o)try{o.g.gain.cancelScheduledValues(0);o.g.gain.setValueAtTime(o.g.gain.value,ac.currentTime);o.g.gain.linearRampToValueAtTime(0,ac.currentTime+.4);o.s.stop(ac.currentTime+.5)}catch(e){}};
  let cur=null,rain=null,curN='';
  async function music(n,wet){want=n;if(!ac)return;if(curN!==n){stop(cur);cur=null;curN=n;if(n){const o=await loop(n,.34);if(want!==n||curN!==n){stop(o)}else cur=o}}
    if(wet&&!rain){rain='x';rain=await loop('rain',.5)}else if(!wet&&rain&&rain!=='x'){stop(rain);rain=null}wetWant=wet}
  let wetWant=false;
  function unlock(){if(!ac){const A=window.AudioContext||window.webkitAudioContext;if(!A)return;ac=new A();master=ac.createGain();master.gain.value=on?1:0;master.connect(ac.destination);names.forEach(dec);if(want)music(want,wetWant)}if(ac.state!=='running')ac.resume().catch(()=>{})}
  function duck(v){if(cur&&ac){cur.g.gain.cancelScheduledValues(0);cur.g.gain.linearRampToValueAtTime(v,ac.currentTime+.3)}}
  function toggle(){on=!on;try{localStorage.setItem('benny-sound',on?'on':'off')}catch(e){}if(ac)master.gain.value=on?1:0;return on}
  addEventListener('pointerup',unlock,true);addEventListener('keydown',unlock,true);
  document.addEventListener('visibilitychange',()=>{if(ac)document.hidden?ac.suspend():ac.resume().catch(()=>{})});
  if(!/[?&]x\b/.test(location.search))names.forEach(get); // in an X post nothing extra loads until the first tap
  const hush=h=>{if(ac)h?ac.suspend():document.hidden||ac.resume().catch(()=>{})};
  // keys: the coin rattle pitched up plus two bright pings
  const jingle=(v,pan)=>{if(!ac||!on)return;play('jingle',{v:v*1.5,pan,rate:1.55});const t=ac.currentTime;[3136,3951,2637].forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type='triangle';o.frequency.value=f;g.gain.setValueAtTime(0,t);g.gain.setValueAtTime(v*.13,t+i*.075+.01);g.gain.exponentialRampToValueAtTime(.0001,t+i*.075+.2);o.connect(g);
    if(ac.createStereoPanner){const p=ac.createStereoPanner();p.pan.value=pan;g.connect(p);p.connect(master)}else g.connect(master);o.start(t);o.stop(t+.5)})};
  const whistle=()=>{if(!ac||!on)return;const t=ac.currentTime,o=ac.createOscillator(),g=ac.createGain();o.frequency.setValueAtTime(1500,t);o.frequency.linearRampToValueAtTime(2300,t+.16);o.frequency.setValueAtTime(1400,t+.24);o.frequency.linearRampToValueAtTime(2500,t+.36);o.frequency.linearRampToValueAtTime(1500,t+.6);g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(.2,t+.04);g.gain.setValueAtTime(.2,t+.15);g.gain.linearRampToValueAtTime(.01,t+.2);g.gain.linearRampToValueAtTime(.2,t+.27);g.gain.linearRampToValueAtTime(.0001,t+.62);o.connect(g);g.connect(master);o.start(t);o.stop(t+.65)};
  const noise=()=>{const b=ac.createBuffer(1,ac.sampleRate*1.4,ac.sampleRate),d=b.getChannelData(0);let v=0;for(let i=0;i<d.length;i++){if(i%5===0)v=Math.random()*2-1;d[i]=v}return b};let nz;
  const boom=(v=1,pan=0)=>{if(!ac||!on)return;const t=ac.currentTime;nz=nz||noise();const s=ac.createBufferSource(),f=ac.createBiquadFilter(),g=ac.createGain(),o=ac.createOscillator(),q=ac.createGain();s.buffer=nz;f.type='lowpass';f.frequency.setValueAtTime(4200,t);f.frequency.exponentialRampToValueAtTime(140,t+1);g.gain.setValueAtTime(.62*v,t);g.gain.exponentialRampToValueAtTime(.001,t+1.25);o.type='square';o.frequency.setValueAtTime(130,t);o.frequency.exponentialRampToValueAtTime(28,t+.5);q.gain.setValueAtTime(.3*v,t);q.gain.exponentialRampToValueAtTime(.001,t+.6);let out=master;if(ac.createStereoPanner){out=ac.createStereoPanner();out.pan.value=pan*.8;out.connect(master)}s.connect(f);f.connect(g);g.connect(out);o.connect(q);q.connect(out);s.start(t);s.stop(t+1.3);o.start(t);o.stop(t+.62)};
  const tones=(fs,step,v=.08,type='square')=>{if(!ac||!on)return;const t=ac.currentTime;fs.forEach((f,i)=>{const o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.value=f;g.gain.setValueAtTime(v,t+i*step);g.gain.exponentialRampToValueAtTime(.0008,t+i*step+step*.95);o.connect(g);g.connect(master);o.start(t+i*step);o.stop(t+i*step+step)})};
  return{boom,tones,play,music,jingle,whistle,duck,toggle,hush,get on(){return on}}})();
