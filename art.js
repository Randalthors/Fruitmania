'use strict';
// Fruitmania  Shapes are drawn in a 100-unit fruit coordinate system.
const TAU = 2*Math.PI, {sin,cos,PI,abs,min,max,sqrt}=Math;
const clamp=(x,a,b)=>max(a,min(b,x)), mix=(a,b,t)=>a+(b-a)*t;
const names=['Cherry','Blueberry','Strawberry','Grapes','Orange','Apple','Pear','Peach','Pineapple','Honeydew','Watermelon'];
const radii=[20,26,33,41,50,60,71,83,96,110,129];
const paint=[
 ['#ff8370','#ff3c48','#c91e46','#72172a'],
 ['#92c5ff','#6587ee','#4647b8','#282864'],
 ['#ff9280','#ff4b4e','#e42847','#7d222c'],
 ['#dfadff','#bb74ed','#8942cc','#532575'],
 ['#ffda59','#ffa126','#fa6b17','#8c3c14'],
 ['#ff8677','#ff4841','#d62434','#82202a'],
 ['#ecf98b','#b6e04d','#78be40','#456522'],
 ['#ffdbc0','#ff9ba0','#f16287','#a23c4c'],
 ['#fff58a','#ffcf43','#f49320','#8c4b19'],
 ['#f0fbad','#c3eb78','#7aca62','#457533'],
 ['#bbf577','#78d34f','#36ae52','#174f33']
];
const ink='#50281c';
function surface(w,h=w){let el=document.createElement('canvas');el.width=Math.ceil(w);el.height=Math.ceil(h);return el}
function style(c,f,s,w){if(f){c.fillStyle=f;c.fill()}if(s){c.lineJoin=c.lineCap='round';c.lineWidth=w;c.strokeStyle=s;c.stroke()}}
function oval(c,x,y,a,b,f,s,w=1,t=0){c.beginPath();c.ellipse(x,y,abs(a),abs(b),t,0,TAU);style(c,f,s,w)}
function dot(c,x,y,r,f,s,w=1){oval(c,x,y,r,r,f,s,w)}
function path(c,d,f,s,w=1){const p=typeof d=='string'?new Path2D(d):d;if(f){c.fillStyle=f;c.fill(p)}if(s){c.lineJoin=c.lineCap='round';c.strokeStyle=s;c.lineWidth=w;c.stroke(p)}return p}
function rect(c,x,y,w,h,r,f,s,l=1){c.beginPath();if(c.roundRect)c.roundRect(x,y,w,h,r);else{r=min(r,w/2,h/2);c.moveTo(x+r,y);c.arcTo(x+w,y,x+w,y+h,r);c.arcTo(x+w,y+h,x,y+h,r);c.arcTo(x,y+h,x,y,r);c.arcTo(x,y,x+w,y,r);c.closePath()}style(c,f,s,l)}
function gradient(g,...colors){colors.forEach((k,i)=>g.addColorStop(i/(colors.length-1),k));return g}
function linear(c,y,h,...colors){return gradient(c.createLinearGradient(0,y,0,h),...colors)}
function star(c,x,y,r,col='#fff',out=null,w=1){c.save();c.translate(x,y);c.scale(r/10,r/10);path(c,'M0 -12 Q2 -2 10 0 Q2 2 0 12 Q-2 2 -10 0 Q-2 -2 0 -12Z',col,out,w*10/r);c.restore()}
function leaf(c,x,y,s,t=0,color='#78c83a'){
 c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);
 path(c,'M0 0 Q4 -24 36 -20 Q29 5 0 0Z',color,'#3b5822',2.9);
 path(c,'M2 -1 Q16 -12 26 -14 Q13 -4 2 -1','#469438');
 path(c,'M8 -10 Q15 -17 27 -17',null,'#e6fb83',2.5);c.restore()
}
function stem(c,x,y,s=1,t=0){
 c.save();c.translate(x,y);c.rotate(t);c.scale(s,s);
 path(c,'M-4 1 Q-5 -13 3 -23 Q13 -23 10 -16 Q3 -9 3 0Z','#91562a','#54331c',2.5);
 path(c,'M-1 -6 Q1 -16 6 -19',null,'#ca883b',2);c.restore()
}
function crown(c,x,y,k,t=0){
 c.save();c.translate(x,y);c.scale(k,k);c.rotate(t);
 path(c,'M-23 10 L-30 -16 L-12 -6 L0 -25 L13 -6 L30 -16 L23 10Z',linear(c,-19,11,'#fff599','#ffc322'),'#a8531d',3);
 for(let [a,b] of [[0,-24],[-29,-16],[29,-16]])dot(c,a,b,4,'#ffe768','#9b541e',2.3);
 rect(c,-25,6,50,9,4,'#ffdf40','#a8531d',3);dot(c,0,-4,4,'#ff8055','#af4814',1.4);c.restore()
}
function rng(seed){return ()=>{seed=(Math.imul(seed,1664525)+1013904223)>>>0;return seed/4294967296}}
const sprites=[];
function fruitBody(i){
 let t=surface(480),c=t.getContext('2d');c.translate(240,240);c.scale(2.56,2.56);
 let [light,base,dark,edge]=paint[i],l=[4.7,4.2,3.9,3.5,3.1,2.85,2.7,2.55,2.45,2.25,2.2][i];
 // One radius for every skin, including its outline. All decoration stays inside.
 const R=rng(83+i);
 const p=new Path2D();p.arc(0,0,50-l/2,0,TAU);
 const g=gradient(c.createRadialGradient(-15,-22,3,-9,-12,64),light,base,dark);
 path(c,p,g);c.save();c.clip(p);
 if(i===3){
  for(let j=0;j<9;j++){
   let a=j*TAU/9-PI/2,x=cos(a)*38,y=sin(a)*38;
   let glow=gradient(c.createRadialGradient(x-5,y-7,1,x,y,15),light,base,dark);
   dot(c,x,y,15,glow,'#6b2a988e',2.1);oval(c,x-6,y-6,3.5,2.1,'#fff7',null,0,-.46)
  }
  oval(c,0,2,32,26,gradient(c.createRadialGradient(-5,-10,3,0,0,36),'#da98ff','#bb73ef','#9c51ce'))
 }
 path(c,'M-56 -25 C-46 48 34 53 51 -6 L58 59 L-55 59Z','#821b2616');
 path(c,'M-44 10 Q-28 54 21 41',null,'#fffbb93b',2.4);
 if(i===10) {
  for(let a of [-1,1]){c.save();c.scale(a,1);
   for(let j=0;j<3;j++){
    let x=[8,20,32][j],r=[13,36,61][j]; 
    path(c,'M'+x+' -53 C'+(r-3)+' -37 '+(r+1)+' -22 '+(r-2)+' -17 L'+(r+1)+' -10 Q'+(r-1)+' 9 '+(r+2)+' 15 Q'+(r-5)+' 42 '+x+' 52 L'+(x-5)+' 51 Q'+(r-10)+' 38 '+(r-10)+' 22 L'+(r-8)+' 12 Q'+(r-12)+' -7 '+(r-8)+' -21 L'+(r-11)+' -27 Q'+(r-12)+' -40 '+(x-6)+' -52Z',j?'#248343':'#32964b')
   }c.restore()
  }
  oval(c,0,5,35,24,gradient(c.createRadialGradient(0,5,5,0,5,33),'#91e265','#8de06600'));
 }
 if(i===9){
  for(let a of [-1,1]){c.save();c.scale(a,1);
   for(let b of [14,29,46]){oval(c,0,0,b,52,null,'#fcffbe92',2.1);oval(c,0,0,52,b,null,'#fdffc785',1.8)}c.restore()}
  oval(c,0,6,33,20,'#c4ea74');
 }
 if(i===8)for(let a of [-1,1]){c.save();c.scale(a,1);for(let y=-90;y<100;y+=17)path(c,'M-58 '+(y-42)+'l116 84',null,'#b9691945',1.9);c.restore()}
 if(i===8)oval(c,0,6,32,21,'#ffce49');
 if(i===2)for(let [x,y,a] of [[-34,-19,-.5],[34,-19,.5],[-16,-17,-.2],[19,-16,.2],[0,-17,0],[-38,0,-.45],[38,0,.45],[-31,18,-.46],[31,18,.46],[-17,29,-.2],[17,29,.2],[0,36,0]]){
    oval(c,x,y,2.35,4.5,'#cd263b',null,0,a);oval(c,x,y-1.5,1.95,3.4,'#ffe78e',null,0,a)
 }
 if(i===4||i===6||i===9||i===10){
  for(let j=0;j<54;j++){let a=R()*TAU,r=31+R()*17;dot(c,r*cos(a),r*sin(a),.52+R()*.88,j%3?'#70421e25':'#fff5a36e')}
 }
 if(i===7)path(c,'M-4 -35 Q12 -34 18 -18 M39 17 Q31 37 2 47',null,'#d95c6da6',2.4);
 if(i===1){
  c.save();c.translate(0,-34);c.scale(1,.68);c.rotate(-.1);
  path(c,'M0 -15 L6 -7 L19 -6 L12 3 L14 13 L0 10 L-14 15 L-11 4 L-20 -6 L-6 -7 Z','#454395',edge,3);
  oval(c,0,0,7,6,'#332369');c.restore()
 }
 if(i===0){
   oval(c,-5,-21,11,4,'#b5252d');
   path(c,'M-8 -21Q-4 -43 20 -48L24 -44Q3 -39 -1 -22Z','#937236','#602f1b',2.9);
   leaf(c,1,-34,.76,.89)
 }
 if(i===2){
   path(c,'M0 -38 Q-14 -52 -36 -35 L-20 -32 Q-26 -27 -23 -20 Q-9 -22 -2 -30 Q0 -21 12 -19 L11 -30 Q21 -23 32 -27 Q27 -37 17 -39 L26 -46 Q12 -51 4 -42 L2 -52 L-6 -51Z',linear(c,-47,-19,'#c1f052','#61b631'),'#3e6121',2.65);
   path(c,'M-4 -35Q-14 -40 -23 -36 M7 -36L16 -33',null,'#d6f875',2.35)
 }
 if(i===3)leaf(c,-4,-30,.73,.24);
 if(i===4){
   path(c,'M-7 -33Q-3 -37 -10 -42L-2 -40L1 -46L4 -40L11 -40L6 -35L9 -31L1 -32L-3 -28Z','#558726','#5b5520',1.9);
   leaf(c,0,-35,.88,.94)
 }
 if(i===5||i===6){
   oval(c,0,-26,12,4.4,i===5?'#b5212d':'#68932b');
   stem(c,-1,-25,.82,i===6 ? .09:-.4);
   leaf(c,1,-30,i===6 ? .9:.8,i===6 ? .78:.45)
 }
 if(i===7){
   path(c,'M-2 -39 C-9 -29 4 -26 6 -16',null,'#d96d7791',2.3);
   leaf(c,-3,-33,.87,.49,'#83cd44');
   c.save();c.scale(-1,1);leaf(c,3,-33,.65,.59,'#b3dc54');c.restore()
 }
 if(i===8){
   for(let a of [-1,1]){c.save();c.scale(a,1);
    path(c,'M1 -22 Q3 -37 19 -44 Q19 -34 13 -29 Q22 -36 32 -32 Q22 -20 1 -22',a>0?'#67b544':'#8ac74c','#37652d',2.1);c.restore()}
   path(c,'M0 -21 Q-12 -35 0 -51 Q12 -35 0 -21',linear(c,-48,-22,'#c3ed78','#75c448','#599230'),'#37652d',2.1);
   path(c,'M0 -21L1 -43L3 -29','#458435')
 }
 if(i===9){
   path(c,'M0 -30 Q3 -35 0 -42 M-9 -40 Q-4 -43 10 -41',null,'#466529',6);
   path(c,'M0 -30 Q3 -35 0 -42 M-9 -40 Q-4 -43 10 -41',null,'#b4cb62',3.4)
 }
 oval(c,-30,-21,9,4.9,'#fff9e1be',null,0,-.93);
 dot(c,-36,-9,2.65,'#fffde1bd');
 c.restore();path(c,p,null,edge,l);
 return t
}
function fruit(c,i,x,y,r,angle=0,mood='',squash=0,look=0,blink=false){
 c.save();c.translate(x,y);c.scale(r/50,r/50);c.rotate(angle);
 if(!sprites[i])sprites[i]=fruitBody(i);
 c.drawImage(sprites[i],-93.75,-93.75,187.5,187.5);
 c.translate(0,squash*15);c.scale(1+squash,1/(1+squash));
 // A separate face layer makes blinking, looking and reacting independent of the skin.
 let fc=['#4e1422','#241d4d','#561326','#38144d','#602912','#561a1d','#39461e','#722739','#62361d','#284b25','#173e2b'][i];
 let cheek=['#ff96a7','#f699b7','#ff9f94','#ff9cce','#ff7160','#ffa195','#ff9170','#ff6783','#ff8563','#ff9390','#ff897e'][i];
 c.translate(look*2.8,[4,6,2,3,4,4,10,4,5,6,5][i]);let sc=[1.14,1.08,1.02,1.07,.98,.99,.97,.94,.94,.98,1.02][i];c.scale(sc,sc);
 let d=i===2?15:16.7;
 let line=(d,w=3.6)=>path(c,d,null,fc,w);
 for(let a of [-1,1]){
  c.save();c.scale(a,1);oval(c,d+5,7,6.5,4.25,cheek);
  if(i>3){path(c,'M19 7l1 -2m3 3l1 -2',null,'#fff7',1.25)}
  c.translate(d,0);
  if(mood==='merge'||mood==='bounce'){line('M5 -7L-4 -1L5 3',3.9)}
  else if(blink||(!mood&&i===7)){line('M-5 -2Q0 3 5 -2',3.35)}
  else if(mood==='happy'||!mood&&(i===4||i===10||i===3&&a===1)){line('M-5 0Q0 -10 5 0',3.7)}
  else if(!mood&&i===9){
   line('M-6 0 Q0 -5 6 -1 M4 -2L7 -5',3.3)
  }else{
   if(!mood&&i===5)line('M-6 -9L5 -13',3.35);
   if(!mood&&i===1)line('M-5 -13Q0 -16 4 -13',2.3);
   if(mood==='fear')line('M-6 -13L4 -9',2.9);
   let ey=mood==='fall'?1:-2;
   oval(c,0,ey,4.35,mood==='fall'?7.4:5.9,fc);dot(c,-1.4*a,ey-2.5,1.53,'#fffcee');
   if(i===2||i===8)line('M2 -5l4 -3',2.4);
  }
  c.restore()
 }
 if(mood==='merge'||mood==='happy'||!mood&&[2,4,8,10].includes(i)){
  let s=mood==='happy'||i===10?1.17:.9;c.scale(s,s);
  path(c,'M-8 4Q0 6 8 4C8 17 -7 17 -8 4Z',fc,fc,2.75);
  path(c,'M-5 10 Q0 6 5 10 Q1 16 -5 10','#ff877c')
 }else if(mood==='fall'||mood==='fear'||!mood&&i===1){
  oval(c,0,7,mood?5.6:4,mood?6.1:4.8,fc);oval(c,0,9,mood?3:2,1.65,'#ff938c')
 }else if(mood==='bounce'){line('M-6 8Q-3 4 0 7T6 7')}
 else if(i===3||i===7){line('M-8 5Q-5 12 0 6Q4 12 8 5',3)}
 else if(i===5){line('M-6 7Q2 12 7 4')}
 else if(i===6){path(c,'M0 4 Q-6 -1 -6 5 Q-5 13 0 7 Q6 13 6 5 Q6 -1 0 4',fc)}
 else line('M-6 4 Q0 13 6 4',3.45);
 c.restore()
}

// Rounded lettering for the title and the scoreboard, drawn without web fonts.
const marks={
 F:[48,'M8 63V5H46M9 32H36'],r:[30,'M5 62V26 M5 44Q10 26 27 26'],
 u:[42,'M3 25V47Q3 64 18 63Q38 63 38 42V25M38 48V62'],
 i:[11,'M6 27V62M6 1v1'],t:[27,'M10 11V50Q10 65 26 60M0 27H24'],
 m:[68,'M3 62V26M3 46C3 21 34 16 34 41V62M34 45C34 19 65 19 65 41V62'],
 a:[44,'M41 26V62M40 43C40 17 3 17 3 44C3 71 40 69 40 43Z'],
 n:[42,'M3 62V26M3 45C3 21 39 16 39 42V62'],
 S:[43,'M40 10C27 -2 3 3 3 18C3 36 42 27 42 47C42 64 15 69 1 56'],
 c:[39,'M36 28C21 17 3 26 3 43C3 61 21 69 37 58'],
 o:[44,'M41 44C41 17 3 17 3 44C3 70 41 70 41 44Z'],
 e:[44,'M5 43H40C40 17 3 18 3 44Q5 71 37 59'],
 B:[44,'M5 62V5H22C46 5 45 32 24 32H7M22 32C52 32 48 62 24 62H5'],
 s:[37,'M32 28C20 21 4 23 4 34C4 44 34 41 34 52C34 65 16 66 3 59'],
 N:[49,'M4 62V5L45 62V5'],x:[38,'M3 25L35 62M35 25L3 62'],
 0:[46,'M43 33C43 -6 3 -6 3 33C3 73 43 73 43 33Z'],
 1:[25,'M2 17L20 5V62'],
 2:[44,'M3 18C10 -3 43 0 41 20Q40 33 3 62H42'],
 3:[43,'M4 11C14 0 39 1 39 18Q39 31 20 32C50 30 47 63 24 63Q10 64 2 55'],
 4:[49,'M35 62V5H27L2 44H47'],
 5:[43,'M39 5H8L5 30C48 16 52 63 23 63Q10 63 2 55'],
 6:[44,'M37 8Q7 -7 3 35C1 72 41 69 41 45C41 22 7 22 4 44'],
 7:[43,'M2 5H42L14 62'],
 8:[44,'M22 32C0 32 -4 63 22 63C49 63 44 32 22 32C-1 32 1 4 22 4C46 4 44 32 22 32'],
 9:[44,'M8 59Q38 75 41 33C43 -4 3 -4 3 21C3 45 38 45 41 23']
};
for(const m of Object.values(marks))m[1]=new Path2D(m[1]);
function letters(c,str,x,y,h,f,weight=14,space=19){
 let a=String(str).split('').map(k=>marks[k]);
 let w=a.reduce((s,q)=>s+q[0]+space,0)-space;
 c.save();c.translate(x,y);c.scale(h/74,h/74);c.translate(-w/2,-34);
 for(let [width,p] of a){path(c,p,null,f,weight);c.translate(width+space,0)}c.restore()
}
let logo;
function logotype(c,x,y,w){
 if(!logo){
  logo=surface(1872,495);let b=logo.getContext('2d');b.scale(3,3);b.translate(27,49);
  const title='Fruitmania';
  let poses=[],cursor=11;
  for(let j=0;j<title.length;j++){
   let [a,p]=marks[title[j]],q=[.11,.08,.05,.045,.025,0,-.02,-.035,-.06,-.08][j];
   poses.push([p,cursor,[15,6,0,-4,-6,-8,-7,-6,-4,-1][j],-q]);cursor+=a+19
  }
  for(let [dy,l,f] of [[8,39,'#81462855'],[3,45,'#fffce8'],[7,33,'#743817'],[0,32,'#703516'],[3,21,'#c75321'],[0,21,null]]){
   poses.forEach(([p,x,y,a],j)=>{
    b.save();b.translate(x,y+dy);b.rotate(a);
    path(b,p,null,f||linear(b,8,68,...(j<5?['#fff57b','#ffcf39','#ff9f1b']:['#ff9c62','#ff6a46','#fa4843'])),l);
    b.restore()
   })
  }
  for(let [p,x,y,a] of poses){b.save();b.translate(x,y);b.rotate(a);
   b.translate(-2,-5);path(b,p,null,'#fff9c925',7);b.restore()}
  for(let j of [0,3,8]){let [p,x,y,a]=poses[j];b.save();b.translate(x,y);b.rotate(a);if(j==0)path(b,'M3 14V5Q3 0 11 0H30',null,'#fffdea',4);else dot(b,2,2,3,'#fffce1');b.restore()}
  for(let j of [1,2,5,6,7,9]){let [,x,y]=poses[j];dot(b,x-1,y+23,2.75,'#fffdd7c4')}
  b.save();b.translate(poses[3][1]+6,-11);b.rotate(.07);
  path(b,'M0 0 Q-25 1 -29 -23 Q-6 -26 0 -7 Q9 -38 41 -31 Q33 0 0 0Z','#fff7dc','#fffce6',12);
  leaf(b,-1,0,1.22,-.14);b.scale(-1,1);leaf(b,0,0,.91,.14,'#9bd536');b.restore();
  star(b,5,0,10,'#ffe95f','#804120',3);star(b,cursor-2,12,12,'#ffda2b','#834220',3);
 }
 c.drawImage(logo,x-w/2,y-w*165/1248,w,w*165/624)
}
