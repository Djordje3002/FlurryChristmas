// The landscape is painted once per resize. Seeded randomness keeps the village stable.
function village(el,W,H,day){
const c=el.getContext('2d'),small=W<=H;
let seed=2525;
function random(){seed=seed*16807%2147483647;return seed/2147483647}
const pick=(a,b)=>a+random()*(b-a),s=Math.min(H,W*1.24),line=H*(small?.78:.785);
function gradient(y,h,...colors){let g=c.createLinearGradient(0,y,0,h);colors.forEach((col,i)=>g.addColorStop(i/(colors.length-1),col));return g}
function dot(x,y,r,color,sy=r){c.fillStyle=color;c.beginPath();c.ellipse(x,y,r,sy,0,0,Math.PI*2);c.fill()}
function haze(x,y,r,col){let g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');dot(x,y,r,g)}
function path(col,pts){c.fillStyle=col;c.beginPath();c.moveTo(...pts[0]);for(let a of pts.slice(1)){if(a.length===2)c.lineTo(...a);else if(a.length===4)c.quadraticCurveTo(...a);else c.bezierCurveTo(...a)}c.closePath();c.fill()}
function rect(x,y,w,h,col){c.fillStyle=col;c.fillRect(x,y,w,h)}
function beam(x,y,a,b,w,col){c.strokeStyle=col;c.lineWidth=w;c.lineCap='round';c.beginPath();c.moveTo(x,y);c.lineTo(a,b);c.stroke()}
rect(0,0,W,H,day?gradient(0,H*.76,'#4fa6d1','#77c3ef','#c5e5f9','#ffefd0'):gradient(0,H*.82,'#101c45','#1a3771','#375e9c','#8a91ca','#ffbdac'));
haze(W*.76,H*.34,s*.62,day?'#f6fdff3c':'#50c9f437');
haze(W*.03,line,s*.36,'#ffbe8a66');
if(!day)for(let i=0;i<Math.max(W*H/5800,80);i++){
 let x=random()*W,y=random()*H*.68,r=pick(.35,1.5);c.globalAlpha=pick(.22,.86);dot(x,y,r,'#fffaf0');
 if(i%12===0){haze(x,y,12,'#bce6ff66');beam(x-3,y,x+3,y,.6,'white');beam(x,y-4,x,y+4,.7,'white')}
}
c.globalAlpha=1;
let mx=W*(small?.86:.863),my=H*(small?.405:.218),mr=s*(small?.055:.048);
haze(mx,my,mr*6,'#ffdd9230');haze(mx,my,mr*2,'#ffef9955');dot(mx,my,mr,gradient(my-mr,my+mr,'#fffde2','#ffe2a1'));
if(!day){c.globalAlpha=.14;for(let i=0;i<11;i++){let t=random()*6.28,r=random()*.76;dot(mx+mr*r*Math.cos(t),my+mr*r*Math.sin(t),mr*pick(.03,.14),'#ecac68')}c.globalAlpha=1}
// distant mountains
for(let j=0;j<2;j++){
 let x=-s*.22;
 while(x<W+s*.36){
 let width=s*pick(.15,.36),y=line-s*pick(.132,.27)+j*s*.053;
 let base=day?['#a2c4e5','#85a9d2'][j]:['#7885bc','#586fa7'][j],light=day?'#edf7ff':'#b0bde5';
 let pts=[[x-width,line]];
 for(let i=-30;i<=30;i++)pts.push([x+width*i/30,y+(line-y)*Math.abs(i/30)*.91+random()*s*.012]);
 path(base,pts.concat([[x+width,line]]));
 path(light,pts.slice(19,43).concat([[x+width*.21,y+s*.045],[x+width*.16,y+s*.078],[x,y+s*.028],[x-width*.14,y+s*.065],[x-width*.15,y+s*.048]]));
 path(day?'#6a9cc343':'#3948854d',[[x,y+s*.01],[x+width,line],[x+width*.42,line],[x+width*.09,y+.075*s],[x+.14*width,y+.084*s]]);
 x+=width*pick(.79,1.5)
 }}
rect(0,line-s*.29,W,s*.3,gradient(line-s*.29,line,'#f1d7ff00',day?'#effaffaa':'#c3c6f899'));
function fir(x,y,h,detailed,lit=false){
 c.save();c.translate(x,y);c.scale(h,h);
 let cols=day?['#194852','#24626a','#417a83','#9cbdda','#e1f2ff','#ffffff']:['#112645','#18365b','#274d77','#6481b5','#a9c4ee','#e8f5ff'];
 rect(-.03,-.58,.06,.58,'#342c47');
 let tiers=detailed?7:4;
 for(let j=0;j<tiers;j++){
 let f=j/(tiers-1),w=.277-f*.22,b=-.047-f*.772,t=Math.max(-1,b-(.406-f*.206));
 path(cols[0],[[-w,b-.022],[0,t],[w,b-.022],[w*.38,b+.01,0,b],[-w*.6,b+.01,-w,b-.022]]);
 let branches=detailed?11:6;
 for(let k=0;k<branches;k++){
 let dx=k/(branches-1)*2-1,fx=w*dx,fy=b-Math.abs(dx)*.045+pick(-.023,.008),a=w*pick(.12,.23);
 let start=Math.max(-1,t-.025);
 path(cols[k%2+1],[[0,start],[fx*.6,fy-.1,fx+a,fy-.022],[fx+a*.62,fy+.011,fx,fy],[fx-a*.52,fy+.011,fx-a,fy-.02],[fx*.6,fy-.1,0,start]]);
 let dy=fy-.031;
 path(cols[3],[[0,start],[fx*.75,dy-.064,fx+a,dy],[fx+a,dy+.037,fx,dy+.035],[fx-a,dy+.031,fx-a,dy],[fx*.7,dy-.08,0,start]]);
 path(cols[4],[[0,start],[fx*.65,dy-.064,fx+a,dy],[fx+a,dy+.017,fx,dy+.016],[fx-a,dy+.018,fx-a,dy],[fx*.6,dy-.09,0,start]]);
 if(detailed)dot(fx,dy-.007,a*.9,cols[5],a*.42);
 }}
 if(lit)for(let j=0;j<5;j++){let y=-.16-j*.153,w=.23-j*.041;
 for(let i=0;i<9-j;i++){let f=i/(8-j)*2-1,py=y+.027*Math.cos(f*2.1)+f*.032,px=f*w;haze(px,py,.042,'#ff9532b0');dot(px,py,.007,'#ffe292');dot(px,py,.0038,'#fffce2')}}
 c.restore()
}
for(let i=0;i<3;i++){
 let col=(day?['#739dc2','#648cb3','#456f98']:['#6173aa','#405c93','#2b497a'])[i];
 for(let x=-10;x<W;x+=s*pick(.005,.015)){
 let h=s*(pick(.022,.08)+.02*Math.sin(x/W*9+i)+.09-i*.024),w=h*.127;
 path(col,[[x-w,line],[x-.35*w,line-h*.56],[x-.7*w,line-h*.5],[x,line-h],[x+.6*w,line-h*.52],[x+.28*w,line-h*.59],[x+w,line]])
 }}
function hill(y,amp,phase,top,bot){
 c.beginPath();c.moveTo(0,H);
 for(let x=-10;x<=W+12;x+=6)c.lineTo(x,y+amp*Math.sin(x/W*5+phase)+amp*.33*Math.sin(x/W*8+phase+.5));
 c.lineTo(W,H);c.fillStyle=gradient(y-amp,y+amp*2.6,top,bot);c.fill()}
hill(line-s*.054,s*.016,4,'#c2dcfa','#7e96c3');
function house(x,y,a,col){
 c.save();c.translate(x,y);c.scale(a,a);
 let roof=day?'#635271':'#3e365b',snow=day?'#ffffff':'#e0edff';
 rect(-.52,-.66,1.38,.66,col);rect(.47,-.66,.39,.66,'#141f42a6');
 for(let k=0;k<9;k++)rect(-.5,-k*.072,1.34,.014,'#2b163238');
 path(col,[[-.52,-.65],[0,-1.2],[.51,-.65]]);
 rect(.52,-1.18,.145,.38,'#753e48');rect(.5,-1.215,.185,.07,snow);
 for(let i=0;i<6;i++)haze(.58+Math.sin(i*.85)*.065,-1.25-.083*i,.13+i*.013,'#ffefd830');
 path(roof,[[-.61,-.59],[0,-1.27],[.39,-1.27],[.99,-.59],[.55,-.59],[0,-1.13],[-.51,-.59]]);
 path(day?'#d3e3f3':'#9bb6df',[[.01,-1.28],[.4,-1.28],[1,-.637],[.55,-.637]]);
 beam(-.61,-.65,0,-1.29,.095,snow);beam(0,-1.29,.57,-.65,.095,snow);beam(.57,-.65,.97,-.65,.08,snow);
 for(let j=0;j<12;j++){let px=-.56+j*.1,py=-1.16+Math.abs(px)*1.05;haze(px,py,.075,'#ffac2775');dot(px,py,.016,'#ffdf77')}
 function windowAt(xx,yy,w,h){
 rect(xx-w*.61,yy-h*.55,w*1.22,h*1.1,'#392743');rect(xx-w/2,yy-h/2,w,h,gradient(yy-h/2,yy+h/2,'#ffbd4e','#fff6ba'));
 rect(xx-.011,yy-h/2,.022,h,'#b45a2d');rect(xx-w/2,yy-.014,w,.024,'#94401f');haze(xx,yy,h*1.15,'#ffbc4770');
 beam(xx-w*.64,yy+h*.53,xx+w*.64,yy+h*.53,.038,snow)}
 windowAt(0,-.808,.156,.178);windowAt(-.3,-.352,.198,.256);windowAt(.291,-.352,.198,.256);windowAt(.67,-.36,.13,.255);
 rect(-.107,-.46,.215,.46,'#372c48');dot(.052,-.21,.017,'#ffdb52');dot(0,-.35,.058,'#276453');dot(0,-.31,.021,'#e42c33');c.restore()
}
for(let [x,h] of [[.06,.15],[.2,.073],[.243,.061],[.367,.047],[.491,.058],[.86,.069],[.91,.088]])house(W*x,line-s*.038,s*h,pick(0,1)>.5?'#92505c':'#784258');
for(let i=0;i<34;i++){let x=random()*W;fir(x,line-s*.017,s*pick(.038,.123),false)}
hill(line-s*.006,s*.02,2,'#edf6ff','#92acd6');
house(.139*W,line+.013*s,s*(small?.135:.113),'#a34443');house(.877*W,line+.028*s,s*.14,'#90434d');
for(let [x,h] of [[.236,.135],[.285,.08],[.413,.127],[.467,.19],[.51,.098],[.796,.155],[.835,.208],[.972,.24],[.064,.287]])fir(x*W,line+.018*s,s*h,true);
hill(line+s*.026,s*.019,5,'#fbfdff','#b7ccef');
fir(W*.008,line+s*.048,s*(small?.48:.53),true,true);fir(W*1.005,line+s*.047,s*(small?.57:.62),true,true);
fir(W*.935,line+s*.062,s*.307,true,true);fir(W*.07,line+s*.064,s*.237,true,true);
hill(line+s*.046,s*.033,4.5,'#f1f8ff','#c4d7f3');
hill(line+s*.124,s*.032,1.94,'#fcfeff','#d4e6fc');
for(let j=0;j<480;j++){let x=random()*W,y=pick(line+s*.069,H);dot(x,y,pick(.3,1.75),j%2?'#ffffffa8':'#94b0de52',pick(.3,1.1))}
}

