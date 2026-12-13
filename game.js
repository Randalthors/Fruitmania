'use strict';
const $=id=>document.getElementById(id);
function readPref(k,f){try{return localStorage.getItem('fruitmania.1.'+k)??f}catch{return f}}
function pref(k,v){try{localStorage.setItem('fruitmania.1.'+k,String(v))}catch{}}
function safeScore(x){let n=Number(x);return Number.isSafeInteger(n)&&n>0?n:0}
let best=safeScore(readPref('best','0')),previousBest=best;
const sound=new Sound(),game=$('game'),ctx=game.getContext('2d'),back=$('grove').getContext('2d');
const reduced=matchMedia('(prefers-reduced-motion: reduce)').matches;
let vw,vh,zoom,ox,oy,dpr,tall,unitW,unitH,jar,mode='play',target=W/2,age=0;
let particles=[],absorbs=[],labels=[],prizes=[],scorePulse=0,intro=true,held=null,keys=new Set(),keyTime=0;
let glass,front;
function resize(){
 vw=game.clientWidth;vh=game.clientHeight;dpr=min(2,window.devicePixelRatio||1);
 if(!vw||!vh)return;
 for(let c of [ctx,back]){c.canvas.width=Math.round(vw*dpr);c.canvas.height=Math.round(vh*dpr);c.setTransform(dpr,0,0,dpr,0,0)}
 tall=vw/vh<=1.015;
 const insets=getComputedStyle($('app')),top=parseFloat(insets.paddingTop)||0,bottom=parseFloat(insets.paddingBottom)||0;
 const usable=vh-top-bottom;
 const reserve=tall?max(0,65-min(vw/612,usable/1152)*61):0;
 zoom=tall?min(vw/612,(usable-reserve)/1152):min(vw/1080,usable/960);
 ox=(vw-W*zoom)*.5;oy=top+reserve+(usable-reserve-H*zoom)*.5+zoom*(tall?132:47);
 unitW=vw/zoom;unitH=(usable-reserve)/zoom;
 orchard(back,vw,vh,oy+(H+14)*zoom,tall);
 glass=glassLayer(false);front=glassLayer(true);draw()
}
function glassLayer(fg){
 let k=min(4,max(1.5,zoom*dpr)),el=surface((W+100)*k,(H+90)*k),c=el.getContext('2d');
 c.scale(k,k);c.translate(50,40);
 if(!fg){
   oval(c,W/2,H+26,W/2+45,21,'#9d492839');
   oval(c,W/2,H+24,W/2+15,13,'#83391839');
   rect(c,-15,-3,W+30,H+23,35,linear(c,0,H,'#fffef3bb','#ffefc9ec','#ffdd9af7'),'#9a5529',4);
   c.save();rect(c,-4,4,W+8,H+3,23,'#fff8da80');c.clip();
   c.fillStyle=linear(c,0,H,'#fffdf1b8','#fff1d171','#ffdfa166');c.fillRect(0,0,W,H);
   path(c,'M0 206 L130 0 H206 L0 330Z M0 364 L226 0 H248 L0 400Z M240 595 L546 99 V245 L333 595Z','#fffcf035');
   c.fillStyle=gradient(c.createLinearGradient(-3,0,38,0),'#e1965170','#f7cd7722','#ffeb9f00');c.fillRect(0,0,38,H);
   c.fillStyle=gradient(c.createLinearGradient(W,0,W-38,0),'#d384556b','#f7cd7711','#ffeb9f00');c.fillRect(W-38,0,38,H);
   c.fillStyle=linear(c,0,42,'#ffc47c6b','#ffda7100');c.fillRect(0,0,W,42);
   c.restore();
   rect(c,-25,-12,W+50,28,14,'#f6c079','#965026',4);
   rect(c,-21,-9,W+42,16,9,'#fff8d7');
   rect(c,-9,-4,W+18,10,5,'#f2c884');
 }else{
   path(c,'M-8 6V'+(H-20)+'Q-8 '+(H+11)+' 19 '+(H+11)+' H'+(W-19)+'Q'+(W+8)+' '+(H+11)+' '+(W+8)+' '+(H-20)+'V6',null,'#ffedb3',12);
   for(let s of [1,-1]){
    c.save();if(s<0){c.translate(W,0);c.scale(-1,1)}
    rect(c,-12,7,7,H-24,4,'#fffcec');
    rect(c,0,20,4,H-32,3,'#e5a25982');
    rect(c,9,36,9,121,5,'#fffef2c2');
    rect(c,9,166,9,20,5,'#fffef2c2');
    path(c,'M-10 515 V548 Q-10 578 16 578 H72',null,'#fffceb',5);c.restore()
   }
   rect(c,-22,2,W+44,12,7,'#fffcedc7');
   rect(c,-15,3,81,5,3,'#fff');
   rect(c,W-38,3,48,5,3,'#fff');
   rect(c,19,H+6,W-38,6,3,'#fffdf0ab')
 }
 return el
}
function card(c,x,y,w,h,r=31){
 rect(c,x-2,y+10,w+4,h,r,'#77421727');
 rect(c,x,y+5,w,h,r,'#f0aa48','#874423',4.5);
 rect(c,x,y,w,h,r,linear(c,y,y+h,'#fffdf0','#fff1c7'),'#874423',4.5);
 rect(c,x+7,y+7,w-14,h-14,r-6,null,'#ffda8b',3.5);
 path(c,'M'+(x+10)+' '+(y+35)+'q0 -24 24 -24h25',null,'#fff',4)
}
function displayScore(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);card(c,-110,0,220,211);
 letters(c,'Score',0,42,30,'#854626',16,20);
 star(c,-72,42,7,'#ffbf37');star(c,72,42,7,'#ffbf37');
 let h=min(60,177/(String(jar.points).length*.84))*(1+scorePulse*.12);
 letters(c,jar.points,0,97,h,'#6a321d',16,21);
 c.beginPath();c.setLineDash([4.5,9]);c.moveTo(-82,144);c.lineTo(82,144);style(c,null,'#e5b46b',3);c.setLineDash([]);
 crown(c,-74,176,.46,-.14);letters(c,'Best',-23,175,21,'#a96128',16);
 letters(c,best,53,175,min(27,79/(String(best).length*.84)),'#70391f',16);
 c.restore()
}
function displayNext(c,x,y,s=1){
 c.save();c.translate(x,y);c.scale(s,s);card(c,-91,0,182,188);
 letters(c,'Next',0,41,30,'#854626',16,21);
 dot(c,0,117,51,'#ffdf8580');dot(c,0,117,45,'#ffec9bba');
 for(let [a,b,r] of [[-52,100,6],[52,130,7],[41,74,4],[-37,151,4]])star(c,a,b,r,'#ffbc31');
 let t=1-.19*max(0,1-(.485-jar.cooldown)*5);
 fruit(c,jar.next,0,121+2*sin(age*2),t*(32+jar.next*2.35),.12*sin(age*1.7),'',0,0,sin(age*2.41)>.998);
 c.restore()
}
function chain(c){
 let wt=tall?582:min(793,unitW-50),k=wt/793;
 c.save();c.translate(W/2,H+(tall?87:86));c.scale(k,k);
 card(c,-396,-43,792,86,41);
 let sizes=[16,18,20,21,22,23,24,25,26,28,31];
 let px=-369;
 for(let j=0;j<11;j++){
  let r=sizes[j],x=px+r;
  fruit(c,j,x,2.5,r,j%2?.095:-.09);
  if(j===10)crown(c,x+12,-28,.42,.3);
  if(j<10){
   let a=x+r+8.5;
   path(c,'M'+a+' -5l6 6 -6 6',null,'#c98840',4.5)
  }
  px+=2*r+23
 }
 c.restore()
}
function hud(c){
 if(tall){
   let k=clamp((unitH-1152)*.23,0,48);
   logotype(c,W/2,-298-k,418);
   card(c,-14,-229,560,91,28);
   letters(c,'Score',78,-205,21,'#854626',16);
   letters(c,jar.points,78,-168,min(34,141/(String(jar.points).length*.85)),'#753319',16);
   crown(c,218,-204,.39,-.1);letters(c,'Best',273,-205,21,'#96511d',16);
   letters(c,best,260,-168,min(32,136/(String(best).length*.85)),'#6d381c',16);
   for(let x of [169,346]){c.setLineDash([4,8]);path(c,'M'+x+' -208v49',null,'#efbb63',3);c.setLineDash([])}
   letters(c,'Next',400,-182,23,'#854626',16);
   fruit(c,jar.next,484,-179,25+jar.next*1.45,.08*sin(age*2))
 }else{
   logotype(c,W/2,-171,440);
   let s=clamp(min(unitW/1380,640/vh),1,1.32);
   displayScore(c,-60-124*s,19,s);displayNext(c,W+60+107*s,19,s);
 }
 chain(c)
}
function message(c,msg,x,y,h,fill='#783d25',border='#fffbee',l=7){
 c.save();c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
 c.font='1000 '+h+'px "Trebuchet MS",system-ui,sans-serif';c.lineWidth=l;
 if(border){c.strokeStyle=border;c.strokeText(msg,x,y)}c.fillStyle=fill;c.fillText(msg,x,y);c.restore()
}
function floating(c){
 let x=jar.grip(target),i=jar.current,r=radii[i],enter=clamp((.235-jar.cooldown)*5,0,1);
 if(!enter)return;c.save();c.globalAlpha=enter;
 fruit(c,i,x,-59+sin(age*3)*3,r*(.68+.32*enter),sin(age*2.9)*.11,jar.over?'fear':'',.014*sin(age*4),0,sin(age*2.3)>.998);
 c.restore()
}
function specks(c){
 if(reduced)return;
 for(let i=0;i<24;i++){
  let x=(sin(i*112.3)*.5+.5)*vw+sin(age*.35+i*5)*27,y=((i*137+age*(8+i%9))%(vh*.77)),a=i+age*.65,k=i%5+2;
  c.save();c.translate(x,y);c.rotate(a);
  if(i%3===1)star(c,0,0,4+cos(a)*2,'#ffffe3c2');
  else oval(c,0,0,k*1.7,k*.75,'#ffffe6b0');c.restore()
 }
}
function draw(){
 const c=ctx;c.clearRect(0,0,vw,vh);specks(c);c.save();c.translate(ox,oy);c.scale(zoom,zoom);
 c.drawImage(glass,-50,-40,W+100,H+90);c.save();c.beginPath();c.rect(-9,-250,W+18,H+260);c.clip();
 if(intro&&!jar.over){
  c.save();c.translate(W/2,168);
  c.globalAlpha=.84;
  let touch=matchMedia('(pointer:coarse)').matches,txt=touch?'Tap to drop':'Click to drop';
  if(touch){path(c,'M-70 -4v-8q3 -6 6 0v11l3 -2 8 3v8l-5 6h-9l-9 -10q-2 -5 3 -4l3 4Z',null,'#a97b49',2.8)}
  else{rect(c,-89,-15,20,30,10,null,'#af7f46',3);rect(c,-81,-9,4,8,2,'#af7f46')}
  message(c,txt,16,0,22,'#a5733e',null);
  c.restore()
 }
 for(let b of jar.items){
  if(b.young>.12)continue;
  if(b.vy>450&&!reduced){
   for(let dir of [-1,1])rect(c,b.x+b.r*.58*dir-1.7,b.y-b.r-9-b.vy*.018,3.4,b.vy*.018,2,'#fffef5cd')
  }
  if(H-b.y-b.r<20)oval(c,b.x,H-3,b.r*.92,7,'#9a4c273d');
  let z=1-b.thump/.15,m=jar.over&&b.y-b.r<8?'fear':b.joy?'happy':b.thump>.066?'bounce':b.vy>240?'fall':'';
  let squash=(b.thump?b.bump*sin(z*TAU)*(1-z):0)-(b.vy>240?.065:0);
  if(b.young>0)squash-=sin(PI*b.young/.12)*.085;
  if(b.thump>0&&!reduced){
   c.save();c.globalAlpha=.7*(1-z);dot(c,b.x,b.y,b.r+z*19,null,'#fffcec',3.1);c.restore()
  }
  let blink=sin(age*(1.61+(b.id%7)*.14)+b.id*1.2)>.997;
  fruit(c,b.i,b.x,b.y,b.r,b.a,m,squash,clamp((target-b.x)/240,-1,1),blink)
 }
 for(let p of absorbs){
  let u=clamp(p.time/.168,0,1),t=u*u;
  for(let b of [p.a,p.b]){
   let s=1-t*.92,x=mix(b.x,p.x,t),y=mix(b.y,p.y,t)-sin(u*PI)*7;
   fruit(c,b.i,x,y,s*b.r,mix(b.a,0,u),'merge',sin(u*PI)*.13)
  }
 }
 c.restore();c.drawImage(front,-50,-40,W+100,H+90);hud(c);floating(c);
 if(jar.over>0){
  let frac=1-jar.over/FALL_LIMIT;
  rect(c,-23,-10,W+46,25,12,'#ff473a45','#c43a22',3);rect(c,0,-4,W*frac,12,6,'#f85634');
  message(c,'Too full!  '+Math.ceil(jar.over),W/2,62,31,'#c84227')
 }
 for(let p of particles){
  let u=1-p.t/p.life;
  c.save();c.translate(p.x,p.y);c.rotate(p.a);c.globalAlpha=clamp(u*3,0,1);
  let k=p.r*(.5+.5*u);
  if(p.shape===3)slice(c,k);
  if(p.shape===0)star(c,0,0,k,p.col,'#fff8cc',1.7);
  if(p.shape===1)dot(c,0,0,k*.53,p.col);
  if(p.shape===2)rect(c,-k,-k*.4,k*2,k*.8,2,p.col);
  c.restore()
 }
 for(let p of labels){
  let t=p.t/.94;c.save();c.globalAlpha=min(1,(1-t)*3);
  let y=p.y-48*t;message(c,'+'+p.value,p.x,y,31+7*sin(PI*t),'#b5521c','#fff9dd',8);
  if(p.chain>=2)message(c,p.chain+'× chain',p.x,y-38,25,'#418329','#ffffdf',7);c.restore()
 }
 for(let p of prizes)celebrate(c,p);
 c.restore()
}

// The finale is purely visual. Physics can settle into the freed space from frame one.
function slice(c,r){
 c.scale(r/25,r/25);
 path(c,'M-25 -8H25A25 25 0 0 1 -25 -8Z','#78d43f','#205339',2.6);
 path(c,'M-21 -8H21A21 21 0 0 1 -21 -8Z','#fff5c7');
 path(c,'M-18 -8H18A18 18 0 0 1 -18 -8Z','#ff5961');
 for(let q of [-1,0,1])oval(c,q*8,q?-.6:3,1.25,2.4,'#642734',null,0,-q*.47)
}
function burst(p){
 const count=reduced?12:94;
 for(let j=0;j<count;j++){
  const a=j*2.39996,k=j<9&&!reduced,v=k?270+Math.random()*192:83+Math.random()*593;
  particles.push({x:W/2,y:157,vx:cos(a)*v,vy:sin(a)*v-210,a,life:.78+Math.random()*.65,
  col:['#e85864','#ffda32','#8cdb57','#ff849a','#fffde5','#39995f'][j%6],r:k?23+Math.random()*11:5+Math.random()*9,shape:k?3:j%3,t:0})
 }
}
function celebrate(c,p){
 let t=p.t;if(t<.115)return;
 const u=clamp((t-.115)/.61,0,1),e=1-(1-u)**3,x=mix(p.x,W/2,e),y=mix(p.y,157,e);
 c.save();c.translate(x,y);
 if(t<1.39){
   let k=clamp((t-.115)/.14,0,1),bloom=clamp((t-1.23)/.16,0,1);
   let r=k*(97+sin(u*PI)*16+17*bloom+4*sin(t*11));
   c.save();c.globalAlpha=.76*k;c.rotate(t*.7);
   for(let j=0;j<18;j++){c.rotate(TAU/18);path(c,'M0 0 L-16 -130 Q0 -164 16 -130Z','#ffce3690')}
   c.restore();
   fruit(c,10,0,0,r,(1-u)*.8+sin(t*10)*.09,'happy');
   if(t>.44)crown(c,25,-r+2,min(1,(t-.44)*6)*1.28,.24);
   if(bloom>0)dot(c,0,0,r,'rgba(255,255,211,'+bloom*.94+')');
   if(t>.38)message(c,'Watermelon!',0,117,46,'#328235','#fffdf0',11)
 }else{
   let dt=t-1.39;c.globalAlpha=min(1,(2.82-t)*2.4);
   if(dt<.38){
    c.save();c.globalAlpha=1-dt/.38;dot(c,0,0,80+dt*390,null,'#fffef2',13);
    dot(c,0,0,58+dt*264,'#ffea73ba');c.restore()
   }
   c.translate(0,-dt*52);message(c,'+'+p.value,0,0,57,'#398436','#fffdf0',12);
   if(p.chain>1)message(c,p.chain+'× chain',0,47,27,'#ae541f','#fffae5',7)
 }
 c.restore()
}
function effects(kind,p,speed){
 if(kind==='merge'){
  let {i,x,y,chain,value}=p;
  if(jar.points>best){best=jar.points;pref('best',best)}
  sound.cue(kind,i,chain);scorePulse=1;
  absorbs.push({...p,time:0});labels.push({x:clamp(x,85,W-85),y:max(68,y-p.a.r),value,chain,t:0});
  let big=i===10;
  if(big){
   labels.pop();prizes.push({x,y,t:0,value,chain});
   $('announce').textContent='Watermelon! '+value+' points and extra space!';
   return
  }
  for(let j=0;j<(reduced?5:15);j++){
   let a=Math.random()*TAU,v=100+Math.random()*235;
   let col=[paint[min(10,i)][1],'#fff5a4','#ffcf21','#fffde2'][j%4];
   particles.push({x,y,vx:cos(a)*v,vy:sin(a)*v-86,a,life:.38+Math.random()*.3,col,r:Math.random()*8+4,shape:j%2,t:0})
  }
  $('announce').textContent=(names[i]||'Double watermelon')+'! '+jar.points+' points. Next drop '+names[jar.current];
 }else if(kind==='end'){sound.cue('end');panel('end')}
 else sound.cue(kind,p.i)
}
function update(dt){
 if(mode!=='play')return;
 age+=dt;scorePulse=max(0,scorePulse-dt*4.5);for(let p of prizes){
  p.t+=dt;
  if(p.t>=1.39&&!p.pop){
   p.pop=true;burst(p);sound.cue('burst')
  }
 }
 prizes=prizes.filter(p=>p.t<2.82);
 let dir=(keys.has('ArrowRight')||keys.has('KeyD')?1:0)-(keys.has('ArrowLeft')||keys.has('KeyA')?1:0);
 if(dir){keyTime+=dt;if(keyTime>.09)target=jar.grip(target+dir*dt*(keys.has('ShiftLeft')||keys.has('ShiftRight')?96:415))}
 for(let p of particles){p.t+=dt;p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*845;p.a+=dt*6}
 particles=particles.filter(p=>p.t<p.life);
 absorbs=absorbs.filter(p=>(p.time+=dt)<.168);labels=labels.filter(p=>(p.t+=dt)<.94);
 const sleeping=jar.sleep;
 jar.step();
 if(!intro&&!jar.ended&&(!jar.sleep&&jar.clock-checkpointTime>.65||(!sleeping&&jar.sleep)))saveRound()
}
let checkpointTime=0;
function saveRound(){
 if(!jar||jar.ended||intro)return;
 const {points,current,next,bag,won,items,id,clock,last,chain,cooldown,over}=jar;
 pref('round',JSON.stringify({v:1,points,current,next,bag,won,items,id,clock,last,chain,cooldown,over,target,previousBest}));
 checkpointTime=clock
}
function clearRound(){try{localStorage.removeItem('fruitmania.1.round')}catch{}}
function recover(){
 try{
  const d=JSON.parse(readPref('round','null'));
  const small=n=>Number.isInteger(n)&&n>=0&&n<5;
  if(!d||d.v!==1||!Array.isArray(d.items)||d.items.length>220||!small(d.current)||!small(d.next)||!Array.isArray(d.bag)||!d.bag.every(small))return false;
  for(let b of d.items){
    if(!Number.isInteger(b.i)||b.i<0||b.i>9||b.r<=0||b.r>111||b.gone)return false;
    if(![b.x,b.y,b.vx,b.vy,b.a,b.spin,b.im,b.age,b.r,b.thump,b.bump,b.young,b.joy,b.id].every(Number.isFinite))return false
  }
  if(![d.id,d.clock,d.last,d.chain,d.cooldown,d.over,d.target].every(Number.isFinite))return false;
  jar=new Jar(effects);
  for(let prop of ['items','id','clock','last','chain','cooldown','over','current','next','bag'])jar[prop]=d[prop];
  jar.sleep=false;
  jar.points=safeScore(d.points);jar.won=safeScore(d.won);best=max(best,jar.points);
  previousBest=safeScore(d.previousBest);target=clamp(d.target,0,W);intro=false;checkpointTime=jar.clock;
  $('announce').textContent='Round restored. '+jar.points+' points. Holding '+names[jar.current];
  return true
 }catch{return false}
}
function fresh(){
 previousBest=best;particles=[];absorbs=[];labels=[];prizes=[];intro=true;target=W/2;
 jar=new Jar(effects);
 $('announce').textContent='Empty jar. Holding '+names[jar.current]+'. Next '+names[jar.next]+'.'
}
function audioToggle(key){
 let jazz=key==='music',field=jazz?'onMusic':'onSfx';
 sound[field]=!sound[field];sound.start();pref(jazz?'jazz':'fx',Number(sound[field]));
 buttons();if(!jazz&&sound.onSfx)sound.cue('click')
}
function buttons(){
 $('restoreSound').hidden=mode!=='pause'||!(sound.onSfx||sound.onMusic);
 for(let [key,on,txt] of [['music',sound.onMusic,'music (M)'],['sfx',sound.onSfx,'effects (S)']]){
  $(key).setAttribute('aria-pressed',String(on));$(key).classList.toggle('off',!on);
  $(key).title=(on?'Mute ':'Unmute ')+txt
 }
}
function panel(next){
 held=null;keys.clear();keyTime=0;
 if(next==='fresh'){clearRound();fresh();checkpointTime=0;next='play';window.dispatchEvent(new Event('fruitmania-new-round'))}
 else if(next==='end')clearRound();
 else if(next!=='play')saveRound();
 mode=next;sound.paused=mode!=='play';sound.levels();buttons();
 $('shade').hidden=mode==='play';$('game').inert=mode!=='play';
 if(mode==='play'){game.focus({preventScroll:true});draw();return}
 const configs={
  help:['How to play','<p class="left">Move your mouse or drag to aim. Click or lift your finger to drop. Two matching fruits merge into the next one in the row below the jar.</p><p class="left">Chain merges for up to <b>5× points</b>. Keep fruit below the rim. If the red timer runs out, the round ends.</p><p class="left">Use <b>← →</b> to aim, <b>Space</b> to drop and <b>P</b> to pause. Merge two honeydews for <b>1,000 points</b>. The watermelon pops and frees up space!</p>','Got it','play'],
  pause:['Paused','<p>Score <b>'+jar.points+'</b> &nbsp; · &nbsp; Best <b>'+best+'</b></p>','Resume','play','Restart','reset'],
  reset:['Start over?','<p>Your current round will end.<br>Your best score stays saved.</p>','Keep playing','play','New round','fresh'],
  end:[jar.points>previousBest&&jar.points>=best?'New best!':'Jar full!','<p>Score <b>'+jar.points+'</b> &nbsp; · &nbsp; Best <b>'+best+'</b></p>'+(jar.won?'<p>Watermelons made <b>'+jar.won+'</b></p>':''),'Play again','fresh']
 };
 let [title,copy,primary,act,secondary,alt]=configs[next];
 $('heading').textContent=title;$('copy').innerHTML=copy;
 $('primary').textContent=primary;$('secondary').hidden=!alt;$('secondary').textContent=secondary||'';
 $('primary').onclick=()=>{sound.start();sound.cue('click');panel(act)};
 $('secondary').onclick=()=>{sound.start();sound.cue('click');panel(alt)};
 $('restoreSound').onclick=()=>{sound.reset();panel('play')};
 const c=$('portrait').getContext('2d');c.clearRect(0,0,690,198);
 if(next==='help'){
  fruit(c,2,149,112,56,-.1);fruit(c,2,316,112,56,.1);
  message(c,'+',232,117,56);message(c,'=',413,117,55);fruit(c,3,546,104,77,0,'happy')
 }else{
  let i=next==='end'?jar.items.reduce((r,q)=>max(r,q.i),0):next==='pause'?7:4;
  fruit(c,i,345,111,78,-.09,next==='end'&&jar.points>previousBest&&jar.points>=best?'happy':next==='reset'?'fall':'');
  for(let [x,y,r] of [[218,84,23],[251,137,10],[469,124,20],[444,59,12]])star(c,x,y,r,'#ffce27','#c4732c',2)
 }
 $('primary').focus({preventScroll:true})
}
function aim(e){target=clamp((e.clientX-game.getBoundingClientRect().left-ox)/zoom,0,W)}
function drop(){sound.start();if(jar.drop(target)){intro=false;saveRound();$('announce').textContent='Holding '+names[jar.current]+'. Next '+names[jar.next]}}
game.addEventListener('pointerdown',e=>{
 if(mode!=='play'||!e.isPrimary||e.button!==0)return;
 if(e.pointerType==='mouse')sound.start();
 game.focus({preventScroll:true});held=e.pointerId;try{game.setPointerCapture(held)}catch{}aim(e)
});
// Safari may authorize sound only on touchend or click. Never drop twice.
for(const event of ['touchend','click'])game.addEventListener(event,()=>{
 if(mode==='play')sound.start()
},{passive:true});
game.addEventListener('pointermove',e=>{
 if(mode==='play'&&(held===e.pointerId||e.pointerType==='mouse'&&held===null))aim(e)
});
game.addEventListener('pointerup',e=>{
 if(mode!=='play'||e.pointerId!==held)return;held=null;
 const bounds=game.getBoundingClientRect();
 if(e.clientX>=bounds.left&&e.clientX<=bounds.right&&e.clientY>=bounds.top&&e.clientY<=bounds.bottom){aim(e);drop()}
});
for(let t of ['pointercancel','lostpointercapture'])game.addEventListener(t,e=>{if(held===e.pointerId)held=null});
game.addEventListener('contextmenu',e=>e.preventDefault());
for(let key of ['music','sfx'])$(key).onclick=()=>{audioToggle(key);game.focus({preventScroll:true})};
$('rules').onclick=()=>{sound.start();sound.cue('click');panel('help')};
$('pause').onclick=()=>{sound.start();sound.cue('click');panel('pause')};
addEventListener('keydown',e=>{
 if(e.metaKey||e.ctrlKey||e.altKey)return;
 let k=e.code;
 if(mode!=='play'&&k==='Tab'){
  e.preventDefault();
  const options=[$('primary'),$('secondary'),$('restoreSound')].filter(el=>!el.hidden);
  options[(options.indexOf(document.activeElement)+(e.shiftKey?-1:1)+options.length)%options.length].focus();return
 }
 if(k==='Escape'||k==='KeyP'){
  e.preventDefault();if(!e.repeat&&mode!=='end'){sound.start();panel(mode==='play'?'pause':'play')}return
 }
 if(k==='KeyM'||k==='KeyS'){if(!e.repeat)audioToggle(k==='KeyM'?'music':'sfx');return}
 if(mode!=='play'||e.target.tagName==='BUTTON'&&['Space','Enter'].includes(k))return;
 if(['KeyA','KeyD','ArrowLeft','ArrowRight','ShiftLeft','ShiftRight'].includes(k)){
   e.preventDefault();sound.start();
   if(!e.repeat){keys.add(k);keyTime=0;if(!k.startsWith('Shift'))target=jar.grip(target+(['KeyA','ArrowLeft'].includes(k)?-5:5))}
 }
 if(k==='Space'||k==='Enter'||k==='ArrowDown'){e.preventDefault();if(!e.repeat)drop()}
});
addEventListener('keyup',e=>keys.delete(e.code));
addEventListener('blur',()=>{keys.clear();held=null});
function background(){
 if(mode==='play'&&!intro)panel('pause');
 sound.visibility(true)
}
document.addEventListener('visibilitychange',()=>document.hidden?background():sound.visibility(false));
addEventListener('pageshow',()=>{if(!document.hidden)sound.visibility(false)});
addEventListener('storage',e=>{if(e.key==='fruitmania.1.best')best=max(best,safeScore(e.newValue))});
if(!recover())fresh();buttons();resize();if(!intro)panel('pause');addEventListener('resize',resize);
addEventListener('pagehide',()=>{saveRound();background()});
if((navigator.standalone||matchMedia('(display-mode: standalone)').matches)&&navigator.storage?.persist)navigator.storage.persist().catch(()=>{});
if(window.ResizeObserver)new ResizeObserver(()=>{if(vw!==game.clientWidth||vh!==game.clientHeight)resize()}).observe(game);
let lastTime=0,accumulator=0;
function frame(time){
 accumulator+=lastTime?min(.075,(time-lastTime)/1000):0;lastTime=time;
 if(mode==='play'){
   while(accumulator>=DT){update(DT);accumulator-=DT}
   draw()
 }else accumulator=0;
 requestAnimationFrame(frame)
}
requestAnimationFrame(frame);
