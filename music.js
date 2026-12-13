'use strict';
// "Peach Tea" — original 32-bar head. Bass, electric piano, brushed kit and bell melody.
class PeachTea {
 constructor(){
  this.rate=24000;this.beat=60/78;this.samples={};this.bar=0;
  // Root, voicing, bass pickup, melody in swung eighths. Voicings omit most roots.
  this.chords=[
   [38,[53,57,60,64],45,'.. 69 .. 72 76 .. 74 72'], // Dm9
   [43,[53,59,64,69],47,'71 .. .. .. 69 .. 67 ..'],
   [36,[52,55,59,62],43,'.. 64 67 71 74 .. 72 71'],
   [41,[52,57,60,67],40,'69 .. .. .. .. .. 67 64'],
   [40,[55,59,62,66],47,'67 .. .. 71 74 .. 76 ..'],
   [45,[55,61,65,70],39,'77 .. 76 73 .. 70 69 67'],
   [38,[53,57,60,64],45,'65 .. .. 69 64 .. .. ..'],
   [43,[53,59,64,69],37,'.. .. 62 64 65 67 69 ..'],
   [36,[52,55,59,62],40,'71 .. 72 .. 74 .. 76 79'],
   [45,[55,60,64,71],39,'76 .. .. .. 72 .. .. ..'],
   [38,[53,57,60,64],42,'.. 69 72 76 77 .. 76 72'],
   [43,[53,59,62,69],47,'71 .. .. 67 .. 64 65 67'],
   [36,[52,55,59,62],43,'64 .. .. .. .. .. .. ..'],
   [46,[56,62,67,72],45,'.. 65 68 72 74 .. 72 ..'],
   [41,[52,57,60,67],48,'69 .. .. 67 64 .. 65 ..'],
   [40,[56,62,65,71],44,'68 .. .. .. .. 71 72 74'],
   [45,[55,60,64,71],40,'76 .. .. 72 71 .. 69 67'],
   [38,[54,60,64,71],42,'66 .. .. .. 69 .. 71 72'],
   [43,[53,58,62,69],38,'74 .. 77 .. .. .. 74 72'],
   [36,[52,58,62,69],40,'70 .. .. 67 64 .. .. ..'],
   [41,[52,57,60,67],48,'.. .. 69 72 76 .. .. 74'],
   [46,[56,62,67,72],42,'72 .. .. 68 67 .. .. ..'],
   [40,[55,59,62,66],47,'.. 67 71 74 78 .. 76 ..'],
   [45,[55,61,65,70],39,'73 .. .. 70 69 .. 67 ..'],
   [38,[53,57,60,64],45,'.. 69 .. 72 76 .. 74 72'],
   [43,[53,59,64,69],47,'71 .. .. .. 69 .. 67 ..'],
   [36,[52,55,59,62],43,'.. .. 64 67 71 .. 72 74'],
   [41,[52,57,60,67],40,'76 .. .. .. .. 72 71 69'],
   [40,[55,59,62,66],47,'67 .. .. 71 74 .. .. 76'],
   [45,[55,61,65,70],39,'77 .. 76 73 .. 70 69 67'],
   [38,[53,57,60,64],45,'65 .. .. 69 64 .. 62 ..'],
   [43,[53,59,64,69],37,'.. .. 59 62 64 .. .. ..']
  ].map(([r,ch,b,m])=>[r,ch,b,m.split(' ').map(Number)])
 }
 sample(type,n=0){
  let k=type+n;if(this.samples[k])return this.samples[k];
  const rate=this.rate,dur={bass:1.4,key:1.2,brush:.4,tick:.21,kick:.38}[type],a=new Float32Array(Math.floor(rate*dur)),freq=440*2**((n-69)/12);
  let noise=0,prev=0;
  for(let j=0;j<a.length;j++){
   let t=j/rate,ph=TAU*freq*t,dec=Math.exp(-t*3);
   if(type==='key'){
    let body=sin(ph+.48*dec*sin(ph*2.002))+.31*sin(ph*1.0019)+.17*dec*sin(ph*2.005)+.12*sin(ph*4.01)*Math.exp(-t*7);
    a[j]=body*.68*Math.exp(-t*1.28)*min(1,t/.014)
   }else if(type==='bass'){
    let p=ph+.14*sin(ph)*dec;
    a[j]=(sin(p)+.42*sin(p*2.001)*dec+.19*sin(p*3.003)*dec)*Math.exp(-t*2.8)*min(1,t/.008)
   }else if(type==='kick'){
    a[j]=sin(PI*2*(53*t-1.9*Math.exp(-32*t)))*min(1,t/.004)*Math.exp(-t*15)
   }else{
    let v=Math.random()*2-1;prev=noise;noise=v*.46+.54*noise;
    a[j]=(v-prev)*Math.exp(-t*(type==='brush'?12:33))*min(1,t/(type==='brush'?.032:.002))
   }
  }
  return this.samples[k]=a
 }
 play(type,n,at,vol,len){
  const a=this.sample(type,n),out=this.mix,rate=this.rate,start=Math.round(at*rate);
  const end=min(a.length,Math.ceil((len+.13)*rate)),delay=Math.round(.26*rate);
  let tone=0;
  for(let i=0;i<end;i++){
   const x=a[i]*vol*min(1,(len+.13-i/rate)/.13);
   out[(start+i)%out.length]+=x;
   if(type==='key'){
    tone+=.36*(x-tone);
    out[(start+i+delay)%out.length]+=.13*tone;
    out[(start+i+2*delay)%out.length]+=.017*tone
   }
  }
 }
 renderBar(){
  const bar=this.bar++,[root,voicing,pickup,melody]=this.chords[bar],B=this.beat;
  if(!this.mix)this.mix=new Float32Array(Math.round(this.rate*4*B*this.chords.length));
  for(let j=0;j<8;j++){
   const t=B*(bar*4+Math.floor(j/2)+(j%2?.59:0));
   if(j===0||j===4){
    this.play('bass',j===0?root:pickup,t,.255,B*(j===0?1.56:1.32));
    this.play('kick',0,t,.073,.24)
   }
   if(j%2===0||j===7||j===3)this.play('tick',0,t,.021*(j%4===2?1.5:j%2?.6:1),.16);
   if(j===2||j===6)this.play('brush',0,t+.022,.044,.31);
   if((bar%2?[0,5]:[0,3,6]).includes(j))voicing.forEach((n,i)=>this.play('key',n,t+.008*i,.088-(j>0?.018:0),B*(j==0?1.29:.67)));
   if(melody[j])this.play('key',melody[j],t+.024,.139,B*(melody[j+1]?.46:1.35));
  }
 }
 // Keep one local, loopable recording. Render over multiple tasks while the jar is idle.
 prepare(){
  if(this.ready||this.preparing)return;
  this.preparing=true;
  const step=()=>{
   if(this.ready)return;
   this.renderBar();
   if(this.bar<this.chords.length)setTimeout(step,0);else this.finish()
  };
  setTimeout(step,0)
 }
 finish(){
  if(this.ready)return;
  while(this.bar<this.chords.length)this.renderBar();
  const bytes=this.mix.length*2,buf=new ArrayBuffer(44+bytes),header=new DataView(buf);
  const str=(pos,s)=>{for(let i=0;i<s.length;i++)header.setUint8(pos+i,s.charCodeAt(i))};
  str(0,'RIFF');str(8,'WAVEfmt ');str(36,'data');
  for(const [offset,value] of [[4,36+bytes],[16,16],[24,this.rate],[28,this.rate*2],[40,bytes]])header.setUint32(offset,value,true);
  for(const [offset,value] of [[20,1],[22,1],[32,2],[34,16]])header.setUint16(offset,value,true);
  this.pcm=new Int16Array(buf,44);
  for(let i=0;i<this.mix.length;i++)this.pcm[i]=Math.round(clamp(this.mix[i]*.68,-.95,.95)*32767);
  this.mix=this.samples=null;
  this.ready=true
 }
 url(){
  this.finish();
  if(!this.src)this.src=URL.createObjectURL(new Blob([this.pcm.buffer],{type:'audio/wav'}));
  return this.src
 }
}

class Sound {
 constructor(){
  this.onMusic=readPref('jazz','1')!=='0';this.onSfx=readPref('fx','1')!=='0';
  this.paused=false;this.hidden=false;this.started=false;this.lastTap=-1;
  this.song=new PeachTea();
  if(this.onMusic)this.song.prepare()
 }
 get playing(){return this.started&&this.onMusic&&!this.hidden&&!this.paused}
 session(type){
  // WebKit otherwise treats Web Audio as ambient ringer audio on iPhone.
  try{const session=navigator.audioSession;if(session&&session.type!==type)session.type=type}catch{}
 }
 connect(){
  const A=window.AudioContext||window.webkitAudioContext;
  if(!A)return;
  // WebKit can leave the clock frozen after switching apps, even in 'running'.
  if(this.ctx&&(this.ctx.state==='closed'||(this.clock===this.ctx.currentTime&&performance.now()-this.checked>750)))this.disconnect();
  if(!this.ctx||this.ctx.state==='closed'){
   const c=new A(),fx=c.createGain();
   fx.connect(c.destination);fx.gain.value=this.onSfx?.58:0;
   this.ctx=c;this.fx=fx;this.lastTap=-1;this.primed=false;this.clock=null
  }
  const c=this.ctx;
  if(this.clock!==c.currentTime){this.clock=c.currentTime;this.checked=performance.now()}
  if(!this.primed||c.state!=='running'){
   // Both calls need to happen synchronously inside a tap, even on the first start.
   c.resume().catch(()=>{});
   const prime=c.createBufferSource();
   prime.buffer=c.createBuffer(1,1,c.sampleRate);prime.connect(c.destination);prime.start();
   this.primed=true
  }
 }
 start(){
  if(this.hidden||document.hidden)return;
  this.started=true;
  if(this.onMusic||this.onSfx){
   this.session('playback');
   if(this.onSfx||this.fallback)try{this.connect()}catch{}
  }
  this.levels()
 }
 // Use the media player for music, independent of the low-latency effects context.
 music(){
  if(this.fallback){this.playBuffer();return}
  if(this.player&&!this.player.paused){
   if(this.mediaClock!==this.player.currentTime){
    this.mediaClock=this.player.currentTime;this.mediaCheck=performance.now()
   }else if(performance.now()-this.mediaCheck>1500){
    this.player.pause();this.mediaClock=null
   }
   if(!this.player.paused)return
  }
  try{
   if(!this.player){
    const audio=new Audio();
    audio.loop=true;audio.preload='auto';audio.src=this.song.url();
    this.player=audio
   }
   const audio=this.player;
   this.mediaClock=audio.currentTime;this.mediaCheck=performance.now();
   audio.play().catch(err=>{
    if(!this.playing||audio!==this.player||!audio.paused||err.name==='AbortError')return;
    // A non-tap gesture may be rejected. Retry with the next real tap.
    if(err.name!=='NotAllowedError'||this.denied)this.playBuffer();
    this.denied=true
   })
  }catch{this.playBuffer()}
 }
 playBuffer(){
  if(!this.playing||this.loop)return;
  this.fallback=true;
  if(this.player){this.player.pause();this.player=null}
  try{
   this.connect();
   const c=this.ctx;if(!c)return;
   this.song.finish();
   if(!this.buffer){
    const pcm=this.song.pcm,b=c.createBuffer(1,pcm.length,this.song.rate),a=b.getChannelData(0);
    for(let i=0;i<a.length;i++)a[i]=pcm[i]/32768;
    this.buffer=b
   }
   const src=c.createBufferSource();src.buffer=this.buffer;src.loop=true;src.connect(c.destination);
   this.offset=(this.offset||0)%this.buffer.duration;
   src.start(0,this.offset);this.since=c.currentTime;this.loop=src
  }catch{}
 }
 levels(){
  if(this.ctx)this.fx.gain.setTargetAtTime(this.onSfx&&!this.hidden?.58:0,this.ctx.currentTime,.012);
  if(this.playing)this.music();
  else{
   this.player?.pause();
   if(this.loop){
    this.offset+=this.ctx.currentTime-this.since;
    this.loop.stop();this.loop.disconnect();this.loop=null
   }
  }
  if(this.hidden||(!this.onMusic&&!this.onSfx)){
   this.ctx?.suspend().catch(()=>{});
   this.clock=null;
   this.session('auto')
  }
 }
 visibility(hidden){
  this.hidden=hidden;
  if(hidden)this.levels();
  else if(this.started&&!this.paused)this.start()
 }
 disconnect(){
  if(this.loop){this.loop.stop();this.loop.disconnect();this.loop=null}
  this.ctx?.close().catch(()=>{});
  this.ctx=null;this.primed=false;this.offset=0
 }
 reset(){
  this.player?.pause();this.player=null;
  this.disconnect();this.denied=false;this.fallback=false;
  this.start();
  this.chirp(523,659,.18,.12,.07);this.chirp(784,1047,.3,.11,.23)
 }
 chirp(f,to,len,level,delay=0,type='sine'){
  if(!this.onSfx||!this.ctx)return;
  const c=this.ctx,o=c.createOscillator(),g=c.createGain(),t=c.currentTime+delay;
  o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(to,t+len*.8);
  g.gain.setValueAtTime(.0001,t);g.gain.linearRampToValueAtTime(level,t+.007);g.gain.exponentialRampToValueAtTime(.0001,t+len);
  o.connect(g);g.connect(this.fx);o.start(t);o.stop(t+len+.04)
 }
 cue(kind,i=0,chain=1){
  if(!this.ctx||!this.onSfx)return;
  if(kind==='hit'){
   if(this.ctx.currentTime-this.lastTap<.075)return;this.lastTap=this.ctx.currentTime;
   this.chirp(228-i*11,74,.139,.175)
  }else if(kind==='drop')this.chirp(580,222,.165,.11);
  else if(kind==='merge'){
   let f=329.63*2**(([0,2,4,7,9,12,14,16,19,21,24,26][i]+min(chain-1,4)*2)/12);
   this.chirp(f*.56,f,.21,.23);this.chirp(f*1.5,f*1.5,.4,.11,.071);
   if(i>=10) [523,659,784,988,1174,1568,1318].forEach((n,k)=>this.chirp(n,n,.72,.17,.12+.11*k))
  }else if(kind==='burst'){
   this.chirp(264,98,.23,.27);
   [784,988,1175,1568,1976].forEach((n,k)=>this.chirp(n,n*1.02,.49,.11,.047*k))
  }else if(kind==='end')[440,392,330,262].forEach((n,k)=>this.chirp(n,n*.985,.54,.13,k*.16));
  else this.chirp(640,920,.14,.09)
 }
}
