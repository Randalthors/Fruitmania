'use strict';
// A painted orchard. Rebuild this layer only on resize.
function orchard(c,w,h,ground,compact){
 const random=rng(7144),rand=(a,b)=>mix(a,b,random()),pick=a=>a[Math.floor(random()*a.length)];
 const u=h/960, v=min(1.22,w/h/1.48);
 c.save();c.scale(u,u);w/=u;h=960;ground/=u;
 function blob(x,y,r,f){dot(c,x,y,r,f)}
 function petal(x,y,r,a,col){oval(c,x,y,r,r*.48,col,null,0,a)}
 function flower(x,y,r,petals='#fffef0'){
  for(let i=0;i<5;i++){let a=i*TAU/5;oval(c,x+r*.61*cos(a),y+r*.61*sin(a),r*.55,r*.42,petals,null,0,a)}
  dot(c,x,y,r*.44,'#ffb82e');dot(c,x-1,y-1,r*.24,'#ffe75a')
 }
 function grass(x,y,r,col){
  for(let i=-2;i<=2;i++){
   let a=i*.46,d=r*rand(.6,1);
   c.save();c.translate(x,y);c.rotate(a);
   c.beginPath();c.moveTo(0,0);c.quadraticCurveTo(-d*.35,-d*.56,0,-d);c.quadraticCurveTo(d*.35,-d*.6,0,0);style(c,col);c.restore()
  }
 }
 c.fillStyle=linear(c,0,720,'#65d4ed','#a3e9ef','#fffbce');c.fillRect(0,0,w,h);
 let haze=c.createRadialGradient(w*.51,316,58,w*.5,320,w*.68);
 c.fillStyle=gradient(haze,'#fffee29e','#fff7cb00');c.fillRect(0,0,w,ground);
 for(let s of [1,-1]){
  c.save();if(s<0){c.translate(w,0);c.scale(-1,1)}
  for(let [x,y,k] of [[.14,206,1.06],[.35,100,.42],[.08,399,1.12],[.31,320,.6]]){
   c.save();c.translate(x*w,y+(s===1?0:rand(-54,65)));c.scale(k,k*.87);
   path(c,'M-182 12Q-199 -2 -166 -13Q-159 -63 -101 -48C-69 -143 45 -125 58 -62Q106 -80 128 -20Q181 -20 182 11 Q151 33 -119 23Q-169 22 -182 12Z','#fffef1cd');
   path(c,'M-157 -18Q-137 -53 -99 -38Q-75 -112 9 -94Q-57 -101 -87 -26Q-125 -46 -157 -18','#fff');
   oval(c,10,34,132,4,'#fffef1a0');oval(c,189,6,28,7,'#fffef1c9');c.restore()
  }
  c.restore()
 }
 // Round distant hills and hedgerows
 for(let j=0;j<3;j++){
  let y=ground-254+j*77;
  c.beginPath();c.moveTo(-60,ground);c.lineTo(-60,y);
  for(let x=-60;x<w+200;x+=40)c.lineTo(x,y-sin(x/129-j*2)*29-cos(x/236+j)*38);
  c.lineTo(w,ground);c.closePath();style(c,linear(c,y-48,ground,['#b6dca1','#a7d96f','#cce873'][j],['#e9f1ac','#d5e688','#9ccf58'][j]));
  for(let i=0;i<w/24;i++){
   let x=rand(-20,w+20),y1=y-sin(x/129-j*2)*29-cos(x/236+j)*38;
   if(j<2){let r=rand(5,23);oval(c,x,y1,r,r*rand(1.05,2),['#bbdfa1','#abd96f'][j])}
   else {oval(c,x,y1+26,rand(20,62),4,'#fff39f70',null,0,-.08)}
  }
 }
 for(let s of [1,-1]){
  c.save(); if(s<0){c.translate(w,0);c.scale(-1,1)}
  // Fence
  c.save();c.translate(0,ground-180);c.transform(1,.085,0,1,0,0);
  for(let j of [0,62]){rect(c,-40,j,w*.54+40,25,5,'#e2c38b');rect(c,-40,j,w*.54+40,19,5,'#fff4c4')}
  for(let x=17;x<w*.54;x+=80){
    c.save();c.translate(x,0);
    path(c,'M-16 119V-27Q-1 -52 15 -33V119Z','#dfbd86');path(c,'M-21 119V-29Q-7 -57 10 -32V119Z',linear(c,-37,90,'#ffffdb','#fff1bd'));
    dot(c,-6,10,3.5,'#dfbd86');c.restore()
  }c.restore()
  // Orange tree at each edge
  let k=compact?.51:clamp(v,.62,1);
  c.save();c.scale(k,1);
  path(c,'M-90 832Q59 644 -78 150L-4 132Q9 221 34 298Q131 264 201 75L217 95Q181 278 47 363Q79 579 101 668Q110 753 205 807Z','#b46936');
  path(c,'M20 809Q89 609 9 328Q111 312 165 187Q125 322 42 353Q60 635 135 803Z','#d19041');
  path(c,'M16 380 Q80 413 116 325 Q114 407 32 451Z','#bd7638');
  path(c,'M-10 427 Q28 505 29 589M51 526 Q40 669 80 702',null,'#f7b35a61',10);
  c.restore()
  for(let j=0;j<3;j++){
   let y0=ground-40+j*37,rad=rand(46,67);
   for(let x=-30;x<w*.47;x+=rand(39,67)){
    let y=y0-abs(cos(x*.012+j))*rad*.83-rand(6,41);
    let r=rad*rand(.8,1.32);
    blob(x,y,r,['#84bd4b','#84c344','#519f46'][j]);
    blob(x,y-15,r*.88,['#bfdb55','#a9d842','#80c33d'][j]);
    for(let i=0;i<10;i++){
     let a=rand(-PI,0),d=rand(.47,.88)*r;
     petal(x+cos(a)*d,y-7+sin(a)*d,rand(6,17),a,pick(['#e3ed67','#e5fb902d','#41933774','#fff38991']))
    }
   }
  }
  for(let i=0;i<w*.067;i++){
   let x=rand(0,w*.38),y=ground-rand(29,101);
   grass(x,y,rand(13,41),pick(['#599f3d','#a5cf35','#79b338']));
   if(random()>.63)flower(x,y-26,rand(6,16),pick(['#fffcee','#fff7bd','#ffeb8b']))
  }
  // Groups of leaves, clusters of oranges and five-petal blossoms
  c.save();c.scale(k,k);
  let edge=compact?350:390;
  for(let j=0;j<3;j++){
   for(let a=0;a<1.7;a+=.15){
    let d=edge-j*100+rand(-38,23),x=d*cos(a)-89,y=d*sin(a)-71;
    let r=rand(69,112);
    blob(x,y,r,['#509b44','#68b443','#89ca3d'][j]);
    blob(x,y-15,r*.94,['#76bd40','#96d541','#b4e046'][j]);
    for(let i=0;i<13;i++){
     let q=rand(-PI,PI),b=r*rand(.41,.96),dx=x+cos(q)*b,dy=y+sin(q)*b;
     petal(dx,dy,rand(10,25),q+.1,pick(['#cbe94b','#f6fa835c','#40973579','#e2f566b0','#33843d6e']))
    }
   }
  }
  function branchFruit(x,y,r){
   let f=gradient(c.createRadialGradient(x-r*.25,y-r*.56,r*.04,x,y,r),'#ffd948','#ffb522','#fb8516');
   blob(x+3,y+9,r,'#417f2845');blob(x,y,r,f);
   oval(c,x-.44*r,y-.5*r,.22*r,.1*r,'#ffeda5d1',null,0,-.69);
   for(let i=0;i<7;i++){let a=rand(.3,2);blob(x+r*.81*cos(a),y+r*.81*sin(a),r*.04,'#d8601873')}
   petal(x-.41*r,y-r,.56*r,.25,'#437f30');petal(x+.3*r,y-r,.51*r,-.41,'#649c2a')
  }
  for(let [x,y,r] of [[5,211,41],[124,269,32],[212,141,39],[323,25,27],[79,65,24],[127,191,21],[-4,349,25]])branchFruit(x+rand(-19,19),y+rand(-13,20),r);
  for(let [x,y] of [[237,53],[42,145],[158,112],[33,278],[188,217],[116,335],[283,89]]){
    flower(x,y,rand(10,16));if(random()>.42)flower(x+19,y+15,9)
  }
  c.restore();c.restore()
 }
 // Picnic cloth
 c.fillStyle='#c67935';c.fillRect(0,ground-24,w,h-ground+24);
 c.fillStyle=linear(c,ground-24,ground+54,'#ffe687','#ffc36c','#ffaf52');c.fillRect(0,ground-24,w,69);
 for(let i=0;i<w/36;i++)oval(c,random()*w,ground-rand(1,21),rand(14,78),1.7,'#df8b443e');
 let gy=ground-5;
 c.fillStyle='#ffda98';c.fillRect(0,gy,w,960-gy);
 for(let j=0;j<12;j++){
  let y=gy+j*20+j*j*.94,b=gy+(j+1)*20+(j+1)*(j+1)*.94;
  if(j%2===0){c.fillStyle='#ff9c5266';c.fillRect(0,y,w,b-y)}
 }
 for(let j=-40;j<=40;j+=2){
  let x=w/2+(j-.5)*53;
  c.beginPath();c.moveTo(x,gy);c.lineTo(x+53,gy);c.lineTo(w/2+(j+.5)*97,gy+320);c.lineTo(w/2+(j-.5)*97,gy+320);c.closePath();style(c,'#ff9b5259')
 }
 c.fillStyle=linear(c,gy,gy+70,'#fffbe550','#fff9d100');c.fillRect(0,gy,w,86);
 c.restore()
}
