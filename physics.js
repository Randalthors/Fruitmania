'use strict';
const W=532,H=570,DT=1/120,FALL_LIMIT=2.45;
// Fixed time steps, circular rigid bodies and iterative friction impulses.
// Keep visual wobble separate from the collider so bouncing can't cause a second hit.
class Jar {
 constructor(event=()=>{},random=Math.random){
  this.rand=random; this.event=event;this.items=[];this.id=0;this.clock=0;this.points=0;this.bag=[];
  this.current=2;this.next=4;this.cooldown=0;this.over=0;this.chain=0;this.last=-2;this.won=0;this.ended=false;
  this.rest=0;this.sleep=false;this.contacts=[];
 }
 add(i,x,y,angle=0){
  let r=radii[i],im=1/((r/40)**1.6);
  let b={id:++this.id,i,r,x,y,a:angle,vx:0,vy:0,spin:0,im,age:0,young:0,bump:0,thump:0,joy:0,entered:false};
  this.items.push(b);this.sleep=false;this.rest=0;return b
 }
 start(){
  for(let [i,x,y,a] of [[7,83,82,-.2],[2,190,33,.1],[3,265,41,-.13],[5,369,60,-.12],[4,480,50,.18],
    [1,26,183,-.2],[0,165,135,-.15],[6,426,220,.27],[4,241,152,-.22],[2,134,229,.1],[1,315,177,.23]]){
    this.add(i,x,H-y,a)
  }
  for(let n=0;n<240;n++)this.step();
  this.items.forEach(b=>{b.a=b.i===6?-.15:clamp(b.a,-.41,.41);b.joy=0;b.bump=0});
  this.clock=0;this.last=-2;this.chain=0;this.cooldown=0
 }
 drawNext(){
   if(!this.bag.length){
    this.bag=[0,0,0,1,1,1,2,2,2,3,3,4,4];
    for(let j=this.bag.length-1;j>0;j--){let k=Math.floor(this.rand()*(j+1));[this.bag[k],this.bag[j]]=[this.bag[j],this.bag[k]]}
   }
   return this.bag.pop()
 }
 grip(x){let r=radii[this.current];return clamp(x,r,W-r)}
 drop(x){
  if(this.ended||this.cooldown>0)return false;
  let i=this.current,r=radii[i],x0=this.grip(x),y0=-59;
  for(let b of this.items){
    let z=(r+b.r)**2-(b.x-x0)**2;
    if(z>0)y0=min(y0,b.y-sqrt(z)-.2)
  }
  if(y0 < -110)return false;
  let b=this.add(i,x0,y0);b.vy=54;
  this.event('drop',b);this.current=this.next;this.next=this.drawNext();
  this.cooldown=.485;this.chain=0;this.last=-2;return true
 }
 fuse(a,b){
  a.gone=true;b.gone=true;
  const i=a.i+1,r=i===10?0:radii[i],x=clamp((a.x+b.x)*.5,r,W-r),y=min((a.y+b.y)*.5,H-r);
  this.chain=this.clock-this.last<1.4?this.chain+1:1;this.last=this.clock;
  const value=(i===10?1000:5*i*(i+1))*min(this.chain,5);this.points+=value;
  // A completed watermelon exists only in the celebration, never as a collider.
  if(i<10){
   let f=this.add(i,x,y,(a.a+b.a)*.14);
   f.r=a.r*.77;f.young=.24;f.joy=.84;
   f.vx=clamp((a.vx+b.vx)*.37,-100,100);f.vy=clamp((a.vy+b.vy)*.28-60,-115,110);
   f.spin=(a.spin+b.spin)*.32;
  } else {this.won++;this.sleep=false;this.rest=0}
  this.event('merge',{a,b,x,y,i,value,chain:this.chain})
 }
 hit(b,speed){
  if(speed>91&&b.thump<=0&&b.young<=0){
    b.bump=min(.17,.04+speed/5500*1.06);b.thump=.15;
    if(speed>160)this.event('hit',b,speed)
  }
 }
 // Contact normals point from body A toward B, or toward an immovable wall.
 contact(a,b,nx,ny,d){
  const rv=((b?b.vx:0)-a.vx)*nx+((b?b.vy:0)-a.vy)*ny;
  let e=rv < -94 ? ((b?.young>0||a.young>0) ? .09 : b ? .27 : .32) : 0;
  if(rv< -91){this.hit(a,-rv);if(b)this.hit(b,-rv)}
  let t=this.contacts[this.count]||(this.contacts[this.count]={});
  t.a=a;t.b=b;t.nx=nx;t.ny=ny;t.depth=d;t.sum=0;t.slide=0;
  t.inv=1/(a.im+(b?b.im:0));t.rebound=-e*rv;this.count++
 }
 step(){
  if(this.ended)return;
  const dt=DT;this.clock+=dt;this.cooldown=max(0,this.cooldown-dt);
  for(let b of this.items){
   b.age+=dt;b.thump=max(0,b.thump-dt);b.joy=max(0,b.joy-dt);
   if(b.young>0){b.young=max(0,b.young-dt);
    let v=clamp((.24-b.young-.085)/.155,0,1);
    b.r=mix(radii[b.i-1]*.77,radii[b.i],v*v*(3-2*v));
   }
  }
  if(!this.sleep)this.solve(dt);
  let risk=false;
  for(let b of this.items){
   if(b.y-b.r>=0)b.entered=true;
   if((b.entered||b.age>1.1)&&b.y-b.r< -1&&b.young<=0){risk=true;break}
  }
  this.over=risk?this.over+dt:0;
  if(this.over>FALL_LIMIT){this.ended=true;this.event('end')}
 }
 solve(dt){
  let q=this.items,n=q.length,changed=false;
  for(let b of q){
   b.vy=min(1480,b.vy+dt*1730);b.vx*=.9996;
   b.spin*=.996;b.x+=b.vx*dt;b.y+=b.vy*dt;
   b.a+=b.spin*dt;
  }
  // Claim each source once. A new fruit must finish growing before the next fusion.
  for(let i=0;i<n;i++){
   let a=q[i];if(a.gone||a.young>0||a.i>=10)continue;
   for(let j=i+1;j<n;j++){
    let b=q[j];if(b.gone||b.young>0||b.i!==a.i)continue;
    if((a.x-b.x)**2+(a.y-b.y)**2<=(a.r+b.r+.45)**2){
     this.fuse(a,b);changed=true;break
    }
   }
  }
  if(changed){q=this.items=q.filter(b=>!b.gone);n=q.length}
  this.count=0;
  for(let i=0;i<n;i++){
   let a=q[i];
   if(a.x<=a.r+.1)this.contact(a,null,-1,0,a.r-a.x);
   if(a.x>=W-a.r-.1)this.contact(a,null,1,0,a.x+a.r-W);
   if(a.y>=H-a.r-.1)this.contact(a,null,0,1,a.y+a.r-H);
   for(let j=i+1;j<n;j++){
    let b=q[j],dx=b.x-a.x,dy=b.y-a.y,s=a.r+b.r;
    if(abs(dx)>s+.1||abs(dy)>s+.1)continue;
    let d=sqrt(dx*dx+dy*dy);if(d>s+.1)continue;
    this.contact(a,b,d>1e-6?dx/d:1,d>1e-6?dy/d:0,s-d)
   }
  }
  const all=this.contacts;
  for(let pass=0;pass<12;pass++)for(let i=0;i<this.count;i++){
   let t=all[pass%2?this.count-1-i:i],{a,b,nx,ny,inv}=t;
   let dx=(b?b.vx:0)-a.vx,dy=(b?b.vy:0)-a.vy;
   let normal=max(-t.sum,(t.rebound-dx*nx-dy*ny)*inv);t.sum+=normal;
   let u=-dx*ny+dy*nx-a.spin*a.r-(b?b.spin*b.r:0),cap=t.sum*.37;
   let tangent=clamp(t.slide-u*inv/3,-cap,cap)-t.slide;t.slide+=tangent;
   let fx=nx*normal-ny*tangent,fy=ny*normal+nx*tangent;
   a.vx-=fx*a.im;a.vy-=fy*a.im;a.spin-=2*tangent*a.im/a.r;
   if(b){b.vx+=fx*b.im;b.vy+=fy*b.im;b.spin-=2*tangent*b.im/b.r}
  }
  // Split positional correction avoids explosive impulses in a crowded pile.
  for(let pass=0;pass<5;pass++)for(let i=0;i<this.count;i++){
    let {a,b,nx,ny,inv}=all[i];
    let depth=b?a.r+b.r-(b.x-a.x)*nx-(b.y-a.y)*ny:
     ny?a.y+a.r-H:nx>0?a.x+a.r-W:a.r-a.x;
    if(depth<.035)continue;
    let correct=(depth-.035)*inv*.76;
    a.x-=correct*nx*a.im;a.y-=correct*ny*a.im;
    if(b){b.x+=correct*nx*b.im;b.y+=correct*ny*b.im}
  }
  let slow=!changed;
  for(let b of q){
   b.x=clamp(b.x,b.r,W-b.r);b.y=min(b.y,H-b.r);
   if(b.vx*b.vx+b.vy*b.vy>18||abs(b.spin)*b.r>6||b.young>0)slow=false
  }
  this.rest=slow?this.rest+dt:0;
  if(this.rest>.32){this.sleep=true;for(let b of q){b.vx=b.vy=b.spin=0}}
 }
}
