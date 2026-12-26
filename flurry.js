(()=>{
'use strict';
const $=id=>document.getElementById(id),world=$('world'),canvas=$('pip'),copy=$('copy');
const ground=$('ground'),spark=$('spark'),stage=$('scenery');
const floor=ground.getContext('2d'),sky=spark.getContext('2d');
const motion=matchMedia('(prefers-reduced-motion:reduce)'),coarse=matchMedia('(pointer:coarse)');
const colors=[['#e71331','#fff1d3'],['#008266','#ffdf94'],['#6d48bd','#ffbcd5'],['#1b62c7','#dcfff9'],['#b10848','#ffdf83']];
let pip,game;
try{pip=buildPip(canvas)}catch(error){console.warn('Using the lightweight snowman',error);canvas.hidden=true;$('fallback').style.display='block'}
const clamp=(x,a,b)=>Math.min(b,Math.max(a,x)),rnd=(n,m)=>n+Math.random()*(m-n);
let w,h,small,size,home,base,now=0,last=0,still=99,buttonOver=false;
const restX=-.50,restY=-.028;
let gazeX=restX,gazeY=restY,headX=restX,headY=restY;
let x,y,targetX,targetY,lookX,lookY,lean=0,scale=1,walk=0,lastPuff=0,pose=0,spin=0,previous=0;
let outfit=0,day=false,snow=!motion.matches,cardMode=false,quiet=true,audio,noise,notice;
let flakes=[],sparks=[],feet=[],starPositions=[];
function toggleButton(id,on,offText,onText){
 const el=$(id);el.setAttribute('aria-pressed',String(on));el.title=on?onText:offText;el.setAttribute('aria-label',el.title)}
function announce(text){let e=$('alert');clearTimeout(notice);e.textContent=text;e.classList.add('show');notice=setTimeout(()=>e.classList.remove('show'),1700)}
function selectOutfit(n){outfit=(n+colors.length)%colors.length;pip?.outfit(...colors[outfit]);$('fallback').style.filter='hue-rotate('+outfit*71+'deg)'}
function updateTime(){
 village(stage,w,h,day);world.classList.toggle('day',day);
 $('sun').setAttribute('d',day?'M21 13a9 9 0 0 1-10-10A9.3 9.3 0 1 0 21 13Z':'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1.5V4m0 16v2.5M1.5 12H4m16 0h2.5M4.6 4.6l1.9 1.9m11 11 1.9 1.9m0-14.8-1.9 1.9m-11 11-1.9 1.9');
 toggleButton('time',day,'Switch to day','Switch to night')}
function fit(){
 w=world.clientWidth;h=world.clientHeight;small=w<=h;
 const dpr=Math.min(devicePixelRatio,2);
 for(let el of [stage,ground,spark]){el.width=Math.round(w*dpr);el.height=Math.round(h*dpr);el.getContext('2d').setTransform(dpr,0,0,dpr,0,0)}
 size=small?Math.min(h*.526,w*1.045):Math.min(h*.823,w*.563);
 home=small?w*.517:w*.718;
 base=h*(small?.859:.878);x=targetX=home;y=targetY=base;still=99;
 canvas.style.width=canvas.style.height=size+'px';pip?.resize(size);
 $('fallback').style.fontSize=size*.7+'px';$('fallback').style.width=size+'px';
 flakes=Array.from({length:clamp(Math.round(w*h/6200),62,270)},()=>({x:Math.random()*w,y:Math.random()*h,r:Math.pow(Math.random(),2)*2.2+.64,seed:rnd(0,6)}));
 starPositions=Array.from({length:18},()=>[rnd(0,w),rnd(0,h*.62),rnd(1.4,4),rnd(0,9)]);
 feet=[];sparks=[];updateTime();force=true;
 if(game?.active)game.resize()
}
function drawStar(cx,cy,r,color){
 sky.fillStyle=color;sky.beginPath();sky.moveTo(cx,cy-r*1.35);sky.quadraticCurveTo(cx+r*.15,cy-r*.1,cx+r,cy);sky.quadraticCurveTo(cx+r*.14,cy+r*.1,cx,cy+r*1.35);sky.quadraticCurveTo(cx-r*.14,cy+r*.1,cx-r,cy);sky.quadraticCurveTo(cx-r*.14,cy-r*.1,cx,cy-r*1.35);sky.fill()}
function burst(cx,cy,magic,count){
 if(motion.matches)return;
 for(let i=0;i<count;i++){
 let a=rnd(-3.05,-.091),v=rnd(.06,.61)*size;
 sparks.push({x:cx,y:cy,vx:v*Math.cos(a),vy:v*Math.sin(a),r:rnd(1.5,magic?10:5),life:1,fall:rnd(1.1,2.2),color:magic?['#ffdc6a','#fff8e4','#fff','#ff8575'][i%4]:'#ffffff',magic})}
}
function powder(cx,cy){
 feet.push([cx,cy,now]);if(feet.length>19)feet.shift();
 burst(cx,cy,false,7);fx('snow')
}
function particles(dt,t){
 sky.clearRect(0,0,w,h);
 if(!day)for(let [cx,cy,r,f] of starPositions){sky.globalAlpha=.61+.34*Math.sin(2*t+f);drawStar(cx,cy,r,'#fff0cc')}
 if(snow)for(let p of flakes){
 let k=p.r;
 p.y+=dt*(17+19*k);p.x+=dt*(12*Math.sin(p.seed+t*.7)+9);
 if(p.y>h+4){p.y=-4;p.x=rnd(0,w)}if(p.x>w+4)p.x=-3;
 sky.globalAlpha=.29+.14*k+.12*Math.sin(t*1.4+p.seed);
 sky.fillStyle='#fff';sky.beginPath();sky.arc(p.x,p.y,k,0,6.29);sky.fill()
 }
 for(let i=sparks.length-1;i>=0;i--){let p=sparks[i];p.life-=dt*p.fall;if(p.life<=0){sparks.splice(i,1);continue}
 p.x+=dt*p.vx;p.y+=dt*p.vy;p.vy+=dt*size*.96;
 sky.globalAlpha=p.life;
 if(p.magic)drawStar(p.x,p.y,p.r,p.color);
 else{sky.fillStyle=p.color;sky.beginPath();sky.arc(p.x,p.y,p.r*p.life,0,6.29);sky.fill()}}
 sky.globalAlpha=1
}
function shadow(height,d){
 floor.clearRect(0,0,w,h);
 for(let [cx,cy,born] of feet){
 let k=clamp(1-(now-born)/3.4,0,1);
 if(!k)continue;
 floor.fillStyle='rgba(103,143,198,'+(.19*k)+')';floor.beginPath();floor.ellipse(cx,cy,d*.049,d*.014,0,0,6.29);floor.fill()
 }
 floor.save();floor.translate(x,y);floor.scale(d*.329,d*.055);
 let g=floor.createRadialGradient(0,0,0,0,0,1);g.addColorStop(0,'#305b9b9c');g.addColorStop(.44,'#436caa52');g.addColorStop(1,'#437ebe00');
 floor.fillStyle=g;floor.globalAlpha=1-height*.65;floor.fillRect(-1,-1,2,2);floor.restore()
}
function steer(a,b,keyboard=false){
 if($('card').open)return;still=0;buttonOver=false;lookX=a;lookY=b;
 // Let the face track small movements without shuffling the whole body.
 const edge=size*.262, reach=keyboard?0:size*scale*.068;
 targetX=clamp(clamp(x,a-reach,a+reach),edge,w-edge);
 targetY=base+clamp((b/h-.55)*h*.205,-size*.123,size*.107);
 force=true
}
function retreat(){still=99;buttonOver=true;force=true}
world.addEventListener('pointermove',e=>{
 if(game?.active)return;
 if(e.target.closest('button')){if(!buttonOver)retreat();return}
 steer(e.clientX,e.clientY)
});
world.addEventListener('pointerleave',retreat);
world.addEventListener('pointerdown',e=>{
 if(game?.active)return;
 if(e.target.closest('button')||e.button!==0)return;
 steer(e.clientX,e.clientY);jump(false);burst(e.clientX,e.clientY,true,18)
});
function jump(swap){
 if(swap){if(spin>0)return;spin=1;previous=outfit;if(motion.matches)selectOutfit(outfit+1)}
 pose=1;force=true;burst(x,y-size*.33,true,swap?76:24);fx('pop')
}
document.addEventListener('keydown',e=>{
 if(game?.active||$('card').open||e.ctrlKey||e.metaKey||e.altKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight'){
 e.preventDefault();steer(targetX+(e.key==='ArrowLeft'?-1:1)*w*.09,h*.64,true)}
 if((e.key===' '||e.key==='ArrowUp')&&!e.target.closest('button')){e.preventDefault();if(!e.repeat)jump(false)}
});
$('dress').onclick=()=>{retreat();jump(true)};
$('time').onclick=()=>{day=!day;updateTime();force=true;fx('pop')};
$('weather').onclick=()=>{snow=!snow;toggleButton('weather',snow,'Start snow','Pause snow');force=true;fx('snow')};
// Short generated foley only. The audio context stays off until explicitly enabled.
function fx(type){
 if(quiet||!audio)return;let t=audio.currentTime,g=audio.createGain(),s;
 if(type==='pop'){
 s=audio.createOscillator();s.frequency.setValueAtTime(305,t);s.frequency.exponentialRampToValueAtTime(660,t+.095)
 }else{
 s=audio.createBufferSource();s.buffer=noise;
 const f=audio.createBiquadFilter();f.type='lowpass';f.frequency.value=1250+Math.random()*700;s.connect(f);f.connect(g)}
 if(type==='pop')s.connect(g);g.connect(audio.destination);g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(type==='pop'?.068:.11,t+.013);g.gain.exponentialRampToValueAtTime(.0001,t+.168);s.start();s.stop(t+.2)
}
$('sound').onclick=async()=>{
 try{
 if(!audio){audio=new AudioContext();noise=audio.createBuffer(1,Math.floor(audio.sampleRate*.22),audio.sampleRate);let n=noise.getChannelData(0);for(let i=0;i<n.length;i++)n[i]=rnd(-1,1)}
 quiet=!quiet;
 if(!quiet)await audio.resume();else await audio.suspend();
 toggleButton('sound',!quiet,'Turn sound on','Mute sound');$('soundIcon').setAttribute('d',quiet?'m16 10 5 5m0-5-5 5':'M16 8a6 6 0 0 1 0 8m3-11a10 10 0 0 1 0 14');fx('pop')
 }catch{announce('Sound is unavailable in this browser')}
};
const modal=$('card');
$('compose').onclick=()=>{retreat();$('url').hidden=true;modal.showModal()};
$('close').onclick=()=>modal.close();
modal.addEventListener('click',e=>{if(e.target===modal){let r=modal.getBoundingClientRect();if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)modal.close()}});
function link(){
 const u=new URL(location.href);
 u.hash=new URLSearchParams({wish:$('wish').value.trim(),from:$('from').value.trim(),coat:String(outfit),day:day?'1':'0'}).toString();
 return u.href
}
function applyCard(url){
 const p=new URL(url).hash.slice(1),q=new URLSearchParams(p);
 let wish=(q.get('wish')||'').trim().slice(0,84),from=(q.get('from')||'').trim().slice(0,24);
 if(!wish){$('message').textContent='';$('guide').hidden=false;cardMode=false;return}
 $('from').value=from;$('wish').value=wish;cardMode=true;
 $('guide').hidden=true;$('message').textContent=wish+(from?'\n— '+from:'');
 day=q.get('day')==='1';selectOutfit(clamp(parseInt(q.get('coat'),10)||0,0,colors.length-1));updateTime();force=true
}
function validWish(){let el=$('wish');el.setCustomValidity(el.value.trim()?'':'Add a short wish first.');return el.reportValidity()}
$('form').oninput=()=>{$('url').hidden=true;$('wish').setCustomValidity('')};
$('preview').onclick=()=>{if(validWish()){applyCard(link());modal.close();jump(false)}};
$('form').onsubmit=async e=>{
 e.preventDefault();if(!validWish())return;const u=link();
 try{await navigator.clipboard.writeText(u);applyCard(u);modal.close();announce('Card link copied!');jump(false)}
 catch{$('url').hidden=false;$('url').value=u;$('url').focus();$('url').select()}
};
let force=true;
function tick(ms){
 requestAnimationFrame(tick);
 if(document.hidden||ms-last<15)return;
 let dt=Math.min(.05,(ms-last)/1000);last=ms;now+=dt;still+=dt;
 if(game?.active){
   if(!game.paused)particles(dt,now);
   game.frame(dt);
   return;
 }
 const idle=still>5.5;
 if(idle){targetX=home;targetY=base}
 const reduced=motion.matches;
 let dx=targetX-x,dy=targetY-y;
 let ease=1-Math.exp(-dt*(reduced?17:idle?5.5:6.6));
 x+=dx*ease;y+=dy*ease;
 let v=clamp(Math.abs(dx)/(size*.206),0,1);
 walk+=(v-walk)*(1-Math.exp(-dt*10));lean+=(clamp(dx/(size*.25),-1,1)-lean)*ease;
 if(walk>.32&&now-lastPuff>.138&&!reduced){powder(x,y);lastPuff=now}
 pose=Math.max(0,pose-dt*1.47);spin=Math.max(0,spin-dt*1.28);
 if(spin>0&&spin<.6&&outfit===previous)selectOutfit(previous+1);
 let hop=reduced?0:Math.sin(pose*Math.PI),twist=reduced?0:Math.PI*2*(1-spin*spin*(3-2*spin));
 let overlap=small?0:clamp((w*.65-x)/(w*.24),0,1);
 let wantScale=1-overlap*.235+(y-base)/size*.49;
 scale+=(wantScale-scale)*ease;
 let d=size*scale,height=hop*.155+(reduced?0:Math.abs(Math.sin(now*14.8))*.029*walk);
 let left=x-d*.5,top=y-d*(.914+height);
 let el=pip?canvas:$('fallback');
 el.style.transform='translate3d('+left+'px,'+top+'px,0) scale('+scale+')';el.style.transformOrigin='0 0';
 copy.style.opacity=1-overlap*.67;
 // Aim from the moving eye line, including the upward motion of a jump.
 const lx=idle?restX:Math.tanh((lookX-x)/(d*.152));
 const ly=idle?restY:Math.tanh((lookY-y+d*(.525+height))/(d*.235));
 const eyeEase=reduced?1:1-Math.exp(-dt*35);
 const headEase=reduced?1:1-Math.exp(-dt*17);
 gazeX+=(lx-gazeX)*eyeEase;gazeY+=(ly-gazeY)*eyeEase;
 headX+=(lx-headX)*headEase;headY+=(ly-headY)*headEase;
 if(force||!reduced||Math.abs(dx)+Math.abs(dy)>.08||walk>.01||pose>0||spin>0){
 pip?.draw(reduced?1:now,headX,headY,reduced?0:lean,reduced?0:walk,hop,twist,day,gazeX,gazeY);
 shadow(height,d)}
 if(force||!reduced||snow||sparks.length)particles(dt,reduced?0:now);
 force=false
}
window.addEventListener('resize',fit);
window.addEventListener('hashchange',()=>{applyCard(location.href);if(game?.active)game.resize()});
motion.addEventListener('change',()=>{snow=!motion.matches;toggleButton('weather',snow,'Start snow','Pause snow');force=true});
$('instruction').textContent=coarse.matches?'Drag to guide Pip · Tap to jump':'Move your cursor to guide Pip';
toggleButton('weather',snow,'Start snow','Pause snow');fit();selectOutfit(0);applyCard(location.href);
if(pip && typeof installGame==='function'){
 game=installGame({pip,stage,canvas,fx,motion,coarse,day:()=>day,
   onReturn(){pose=spin=walk=lean=0;headX=gazeX=restX;headY=gazeY=restY;scale=1;fit()}
 });
}
requestAnimationFrame(tick)
})();
