'use strict';
// "Peach Tea" — original 32-bar head. Bass, electric piano, brushed kit and bell melody.
class Sound {
 constructor(){
  this.onMusic=readPref('jazz','1')!=='0';this.onSfx=readPref('fx','1')!=='0';
  this.paused=false;this.beat=60/78;this.eighth=0;this.lastTap=-1;this.samples={};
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
 start(){
  if(this.ctx){if(this.ctx.state==='suspended'||this.ctx.state==='interrupted')this.ctx.resume().catch(()=>{});return}
  try{
   let A=window.AudioContext||window.webkitAudioContext;if(!A)return;
   const c=this.ctx=new A(),mix=c.createDynamicsCompressor();mix.threshold.value=-12;mix.ratio.value=4;mix.connect(c.destination);
   this.bgm=c.createGain();this.bgm.gain.value=this.onMusic&&!this.paused?.48:0;this.bgm.connect(mix);
   this.fx=c.createGain();this.fx.gain.value=this.onSfx?.58:0;this.fx.connect(mix);
   let echo=c.createDelay(1),wet=c.createGain(),tone=c.createBiquadFilter();
   echo.delayTime.value=.26;wet.gain.value=.13;tone.frequency.value=1700;
   this.piano=c.createGain();this.piano.connect(this.bgm);this.piano.connect(echo);echo.connect(tone);tone.connect(wet);wet.connect(this.bgm);wet.connect(echo);
   this.when=c.currentTime+.04;this.timer=setInterval(()=>this.schedule(),45);this.schedule()
  }catch(e){this.ctx=null}
 }
 levels(){
  if(!this.ctx)return;
  this.bgm.gain.setTargetAtTime(this.onMusic&&!this.paused?.48:0,this.ctx.currentTime,.05);
  this.fx.gain.setTargetAtTime(this.onSfx?.58:0,this.ctx.currentTime,.012)
 }
 sample(type,n=0){
  let k=type+n;if(this.samples[k])return this.samples[k];
  const rate=24000,dur={bass:1.62,key:3.6,brush:.4,tick:.21,kick:.38}[type],buf=this.ctx.createBuffer(1,Math.floor(rate*dur),rate),a=buf.getChannelData(0),freq=440*2**((n-69)/12);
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
  return this.samples[k]=buf
 }
 play(type,n,at,vol,len){
  let c=this.ctx,o=c.createBufferSource(),g=c.createGain();o.buffer=this.sample(type,n);g.gain.value=vol;
  g.gain.setValueAtTime(vol,at+len);g.gain.linearRampToValueAtTime(0,at+len+.13);
  o.connect(g);g.connect(type==='key'?this.piano:this.bgm);o.start(at);o.stop(at+len+.15)
 }
 schedule(){
  const c=this.ctx;
  if(!c||this.paused||!this.onMusic||c.state!=='running')return;
  if(this.when<c.currentTime-.04)this.when=c.currentTime+.025;
  while(this.when<c.currentTime+.22){
   let j=this.eighth%8,bar=Math.floor(this.eighth/8)%32,[root,voicing,pickup,melody]=this.chords[bar],t=this.when,B=this.beat;
   if(j===0||j===4){
    this.play('bass',j===0?root:pickup,t,.255,B*(j===0?1.56:1.32));
    this.play('kick',0,t,.073,.24)
   }
   if(j%2===0||j===7||j===3)this.play('tick',0,t,.021*(j%4===2?1.5:j%2?.6:1),.16);
   if(j===2||j===6)this.play('brush',0,t+.022,.044,.31);
   if((bar%2?[0,5]:[0,3,6]).includes(j))voicing.forEach((n,i)=>this.play('key',n,t+.008*i,.088-(j>0?.018:0),B*(j==0?1.29:.67)));
   if(melody[j])this.play('key',melody[j],t+.024,.139,B*(melody[j+1]?.46:1.35));
   this.when+=B*(j%2?.41:.59);this.eighth++
  }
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
