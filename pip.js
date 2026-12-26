// Pip is a jointed model in a transparent WebGL viewport. All geometry and textures are local.
function buildPip(canvas){
const renderer=new T.WebGLRenderer({canvas,alpha:true,antialias:true,powerPreference:'low-power'});
const scene=new T.Scene(),camera=new T.PerspectiveCamera(29,1,.1,30);
camera.position.set(0,0,11.2);
const group=(p,x=0,y=0,z=0)=>{const g=new T.Group();g.position.set(x,y,z);p.add(g);return g};
const root=group(scene),body=group(root),head=group(body,0,.589,.075),face=group(head);
const pi=Math.PI,V=(...v)=>new T.Vector3(...v);
let seed=442;
const rand=()=>{seed=seed*16807%2147483647;return seed/2147483647};
const hemi=new T.HemisphereLight(0xfffaff,0xadccff,1.73);scene.add(hemi);
function light(c,k,x,y,z){const l=new T.DirectionalLight(c,k);l.position.set(x,y,z);scene.add(l);return l}
const key=light(0xffe9c7,2.14,-4,6,4),rim=light(0xffdb9b,3,3,4,-5);
light(0xaacaff,1.1,-5,0,-3);
const material=(color,o={})=>new T.MeshStandardMaterial({color,roughness:.84,...o});
const flat=color=>new T.MeshBasicMaterial({color});
function mesh(p,geo,m,x,y,z){const obj=new T.Mesh(geo,m);obj.position.set(x,y,z);p.add(obj);return obj}
const unit=new T.SphereGeometry(1,48,32);
function ball(p,m,x,y,z,a,b=a,d=a,geo=unit){let o=mesh(p,geo,m,x,y,z);o.scale.set(a,b,d);return o}
function tube(p,m,coords,r,segments=18){let path=new T.CatmullRomCurve3(coords.map(a=>V(...a)));return mesh(p,new T.TubeGeometry(path,segments,r,9,false),m,0,0,0)}
function texture(w,h,draw,r=1,t=1){
 const c=document.createElement('canvas');c.width=w;c.height=h;let cx=c.getContext('2d');draw(cx,w,h);
 const map=new T.CanvasTexture(c);map.wrapS=map.wrapT=T.RepeatWrapping;map.repeat.set(r,t);map.anisotropy=4;return map}
const fleck=texture(256,256,(c,w,h)=>{let p=c.createImageData(w,h);for(let i=0;i<p.data.length;i+=4){let a=rand()*190+38;p.data.set([a,a,a,255],i)}c.putImageData(p,0,0)},3,2);
function stitch(u,v){return texture(128,128,(c,w,h)=>{
 c.fillStyle='#333';c.fillRect(0,0,w,h);c.lineCap='round';
 for(let y=-1;y<5;y++)for(let x=0;x<4;x++)for(let s of [-1,1]){
 let g=c.createLinearGradient(x*32+16,y*32,x*32+16+s*15,y*32);g.addColorStop(0,'#777');g.addColorStop(.56,'#fff');g.addColorStop(1,'#686868');c.strokeStyle=g;
 c.lineWidth=11;c.beginPath();c.moveTo(x*32+16+s*11,y*32);c.quadraticCurveTo(x*32+16+s*11,y*32+17,x*32+16+s*3,y*32+28);c.stroke()}
 },u,v)}
const loop=stitch(21,5),wool=material(0xd7102d,{bumpMap:loop,bumpScale:.13,roughness:.98}),white=material(0xfff5d9,{bumpMap:loop,bumpScale:.1});
const mitt=material(0xd7102d,{bumpMap:stitch(8,4),bumpScale:.1}),knit=material(0xdc1531,{bumpMap:stitch(19,2.5),bumpScale:.12}),secondary=material(0xffe1b1,{bumpMap:fleck,bumpScale:.04});
const snow=material(0xfbfaff,{bumpMap:fleck,bumpScale:.024,vertexColors:true});
const coal=material(0x150f21,{roughness:.27}),eye=material(0x100b13,{roughness:.22}),shine=flat(0xffffff),twig=material(0x5a2c21);
function snowBall(p,x,y,z,a,b,d,top,base){
 const geo=new T.SphereGeometry(1,72,56),pos=geo.attributes.position,colors=[];
 for(let i=0;i<pos.count;i++){let h=pos.getY(i),j=1-.31*Math.exp(-Math.pow((h-top)/.235,2))-.16*Math.exp(-Math.pow((h-base)/.19,2));
 let q=(Math.sin(pos.getX(i)*9)*Math.sin(h*11)+Math.sin(pos.getZ(i)*15)*Math.sin(h*9))*.0025;
 colors.push(j*j,j*.98,j);pos.setXYZ(i,pos.getX(i)*(1+q),h*(1+q),pos.getZ(i)*(1+q))}
 geo.setAttribute('color',new T.Float32BufferAttribute(colors,3));return ball(p,snow,x,y,z,a,b,d,geo)}
snowBall(body,0,-1.16,0,1.225,1.235,1.15,.79,-1);
snowBall(head,0,0,0,1.085,1.009,1.04,.536,-.87);
const blush=texture(96,96,c=>{const g=c.createRadialGradient(48,48,0,48,48,48);g.addColorStop(0,'rgba(255,89,91,.89)');g.addColorStop(.48,'rgba(255,111,119,.57)');g.addColorStop(1,'rgba(255,129,140,0)');c.fillStyle=g;c.fillRect(0,0,96,96)});blush.colorSpace=T.SRGBColorSpace;
const eyes=[],arms=[];
for(let s of [-1,1]){
 let e=group(face,s*.397,.055,.952);e.rotation.y=s*.33;eyes.push(e);
 ball(e,eye,0,0,0,.136,.16,.103);
 ball(e,shine,-.035,.061,.091,.037,.038,.012);ball(e,shine,.033,-.046,.095,.016,.016,.01);
 const cheek=new T.MeshBasicMaterial({map:blush,transparent:true,depthWrite:false});
 let cheekObj=mesh(face,new T.PlaneGeometry(.56,.346),cheek,s*.617,-.17,.876);cheekObj.rotation.y=s*.613;cheekObj.rotation.x=.174;
 const arm=group(body,s*.87,-.86,0);arms.push(arm);
 tube(arm,twig,[[0,0,0],[.337*s,.038,.035],[.725*s,.33,.13]],.072);
 tube(arm,twig,[[.401*s,.084,.02],[.466*s,.268,.02]],.036);
 let hand=group(arm,.855*s,.41,.147);hand.rotation.z=-s*.7;
 ball(hand,mitt,0,.148,0,.266,.346,.225);
 ball(hand,mitt,-s*.214,.045,.062,.118,.202,.131).rotation.z=s*.38;
 ball(hand,secondary,0,-.119,0,.266,.126,.216);
}
const carrot=material(0xff6a07,{bumpMap:fleck,bumpScale:.025});
let nose=mesh(face,new T.LatheGeometry([[0,0],[.12,0],[.158,.048],[.153,.132],[.135,.233],[.112,.343],[.078,.464],[.044,.553],[.02,.592],[0,.598]].map(a=>new T.Vector2(...a)),42),carrot,0,-.059,.995);
nose.rotation.x=pi/2+.061;nose.rotation.z=.075;
const mouth=material(0x361928);
let smilePts=[];
for(let i=-5;i<=5;i++){let x=i*.068,y=-.358+.113*(i/5)**2;let z=1.04*Math.sqrt(1-x*x/1.18-y*y/1.018);smilePts.push([x,y,z])}
tube(face,mouth,smilePts,.027);for(let i of [0,10])ball(face,mouth,...smilePts[i],.027);
for(let [i,y] of [-.846,-1.326,-1.775].entries()){
 const z=1.15*Math.sqrt(1-((y+1.16)/1.235)**2);
 let b=ball(body,coal,.01,y,z,.121-i*.008,.125-i*.008,.08);b.rotation.x=(y+1.16)*-.62}
function lathe(p,m,points,y,depth=1){
 let shape=new T.LatheGeometry(points.map(a=>new T.Vector2(...a)),88);let o=mesh(p,shape,m,0,y,0);o.scale.z=depth;return o}
const hat=group(head,0,.388,0);hat.rotation.z=-.12;
lathe(hat,wool,[[.894,0],[1,.15],[.983,.36],[.942,.64],[.852,.885],[.705,1.065],[.526,1.194],[.325,1.265],[0,1.289]],0,.961);
lathe(hat,knit,[[.847,.031],[1.005,.003],[1.056,.013],[1.082,.058],[1.094,.205],[1.083,.334],[1.056,.371],[1.025,.384],[.94,.385]],0,.961);
for(let [h,r] of [[.463,.977],[.761,.915]])lathe(hat,white,[[r,h],[r-.005,h+.029]],0,.965);
// Knitted fair-isle diamonds wrap around the beanie.
const stitches=[];
for(let i=0;i<28;i++){
 let t=i*pi/14;for(let d=-1;d<=1;d++){
 let r=.963-.022*d;
 let geo=new T.BoxGeometry(.075*(2-Math.abs(d)),.069,.025);
 geo.rotateY(t);geo.translate(Math.sin(t)*r,.626+d*.062,Math.cos(t)*r*.962);stitches.push(geo)
 }}
mesh(hat,T.mergeGeometries(stitches),white,0,0,0);
const puff=group(hat,.18,1.37,0);
ball(puff,secondary,0,0,0,.34,.345,.34);
const pom=[];
for(let i=0;i<270;i++){let z=2*rand()-1,t=rand()*pi*2,r=Math.sqrt(1-z*z),g=new T.SphereGeometry(.039+.036*rand(),6,5);g.translate(.32*r*Math.cos(t),.32*z,.32*r*Math.sin(t));pom.push(g)}
mesh(puff,T.mergeGeometries(pom),secondary,0,0,0);
const collar=group(body,0,-.33,.04);collar.rotation.z=.061;
lathe(collar,knit,[[.785,-.235],[.94,-.241],[1.026,-.189],[1.075,-.097],[1.063,.065],[1.01,.175],[.94,.222],[.812,.208],[.701,.14]],0,.974);
const scarf=group(body,.583,-.311,.863);
const scarfGeo=new T.RoundedBoxGeometry(.397,1.19,.173,4,.082);
const endMat=material(0xe01431,{bumpMap:stitch(3,7),bumpScale:.13});
mesh(scarf,scarfGeo,endMat,0,-.541,0);
for(let y of [-.8,-.944])mesh(scarf,new T.RoundedBoxGeometry(.405,.062,.184,2,.028),secondary,0,y,0);
for(let i=-3;i<=3;i++)ball(scarf,endMat,i*.048,-1.15+rand()*.04,0,.024,.111,.036);
ball(body,knit,.55,-.32,.953,.298,.235,.18);
const antlers=group(hat),glasses=group(face),pin=group(hat,-.52,.192,.929);
for(let s of [-1,1]){
 const a=group(antlers,.748*s,.667,0);
 tube(a,twig,[[0,0,0],[.35*s,.168,0],[.519*s,.47,0],[.558*s,.73,0]],.063);
 for(let [x,y,u,v] of [[.38,.24,.32,.49],[.51,.456,.741,.563]]){
 tube(a,twig,[[x*s,y,0],[u*s,v,0]],.053);ball(a,twig,u*s,v,0,.053)}
 ball(a,twig,.558*s,.73,0,.063);
 mesh(glasses,new T.TorusGeometry(.262,.029,10,40),coal,s*.41,.058,1.079).rotation.y=s*.31;
 tube(glasses,coal,[[s*.66,.06,1.006],[s*.923,.129,.594],[s*1.06,.155,.036]],.027)
}
tube(glasses,coal,[[-.16,.086,1.155],[0,.133,1.174],[.16,.086,1.155]],.029);
let holly=material(0x00804f),berry=material(0xba0b31);
for(let s of [-1,1]){
 ball(pin,holly,s*.09,.071,0,.06,.133,.043).rotation.z=-s;
 ball(pin,berry,.047*s,-.035,.055,.062)}
ball(pin,berry,0,.047,.082,.056);
function outfit(main,trim){
 antlers.visible=main==='#008266'||main==='#b10848';glasses.visible=main==='#6d48bd'||main==='#b10848';pin.visible=main==='#1b62c7';
 for(let m of [wool,knit,mitt,endMat])m.color.set(main);
 secondary.color.set(trim);white.color.set(trim)}
return {
 renderer,root,
 restore(){scene.add(root);root.position.set(0,0,0);root.scale.setScalar(1);root.rotation.set(0,0,0)},
 resize(n){let q=Math.min(1250,Math.round(n*Math.min(2,devicePixelRatio)));renderer.setSize(q,q,false)},
 outfit,
 draw(time,dx,dy,lean,stride,hop,twist,day,gazeX=dx,gazeY=dy,riding=false){
 key.intensity=day?2.26:2.08;rim.intensity=day?2:3.17;
 let blink=time%4.09,closed=blink<.15?Math.sin(pi*blink/.15):0;
 let bounce=Math.sin(time*2.6),waddle=Math.sin(time*14.8)*stride;
 root.rotation.y=twist+dx*.205;root.rotation.z=lean*-.127+.033*waddle+.017*bounce;
 body.scale.y=1+bounce*.008+hop*.025;head.rotation.y=dx*.55;
 head.rotation.x=dy*(dy<0?.49:.405)-.03;head.rotation.z=-.041+bounce*.04+.094*lean;
 head.position.y=.58+bounce*.025;hat.rotation.z=-.115+.097*lean+.04*waddle;
 puff.rotation.z=waddle*.15;puff.position.x=.192+lean*.166+waddle*.044;
 scarf.rotation.z=.162-lean*.456+bounce*.045;scarf.rotation.x=-.15-.055*bounce-.18*stride;
 for(let i=0;i<2;i++){let s=i*2-1;eyes[i].scale.y=1-.945*closed;
 // Keep both eyes on the curved surface of the head as they glance around.
 const ex=s*.397+gazeX*.067,ey=.048-gazeY*.057;
 eyes[i].position.set(ex,ey,1.026*Math.sqrt(1-(ex/1.085)**2-(ey/1.009)**2));
 eyes[i].rotation.y=s*.33+gazeX*.1;
 arms[i].rotation.z=s*(.02+.14*Math.sin(time*2.7+i)+hop*.65)+waddle*.54;
 arms[i].rotation.y=-s*.11+.28*waddle}
 if(!riding)renderer.render(scene,camera)
 }
}
}
