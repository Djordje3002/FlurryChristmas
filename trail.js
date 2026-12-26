// Reuse Pip's WebGL canvas and his chosen outfit. The track scrolls past
// a stationary sled, keeping the camera and collision coordinates local.
function makeTrail(pip, sky, canvas) {
  const {renderer, root} = pip;
  const scene = new T.Scene();
  const cam = new T.PerspectiveCamera(55, 1, .1, 115);
  const TAU = Math.PI * 2, lane = 2.67;
  const lit = new T.MeshLambertMaterial({vertexColors: true});
  const bright = new T.MeshBasicMaterial({vertexColors: true});
  const ambient = new T.HemisphereLight(0xfff8ff, 0x889dee, 1.93);
  const sun = new T.DirectionalLight(0xffe3bb, 2.15);
  sun.position.set(-6, 10, 4);
  const rim = new T.DirectionalLight(0x99dfff, 2.2);
  rim.position.set(3, 4, -6);
  scene.add(ambient, sun, rim);

  // Bake small details together once, then instance repeated scenery.
  function model(build) {
    const parts = [];
    function put(geo, color, x, y, z, rx = 0, ry = 0, rz = 0) {
      const g = geo.index ? geo.toNonIndexed() : geo;
      g.rotateX(rx); g.rotateY(ry); g.rotateZ(rz); g.translate(x,y,z);
      const c = new T.Color(color), rgb = new Float32Array(g.attributes.position.count * 3);
      for (let i = 0; i < rgb.length; i += 3) c.toArray(rgb,i);
      g.setAttribute('color', new T.Float32BufferAttribute(rgb,3));
      parts.push(g);
    }
    const box = (c,x,y,z,w,h,d,rz=0,rx=0,ry=0) => put(new T.BoxGeometry(w,h,d),c,x,y,z,rx,ry,rz);
    const ball = (c,x,y,z,r) => put(new T.SphereGeometry(r,8,6),c,x,y,z);
    build(box,ball,put);
    return T.mergeGeometries(parts);
  }

  const snow=0xf3fbff, red=0xdc1537, gold=0xffb52d, bark=0x763f39, pine=0x104b59;
  const batches = {};
  const temp = new T.Object3D();
  function batch(name, count, geo, mat=lit) {
    const mesh = new T.InstancedMesh(geo,mat,count);
    mesh.instanceMatrix.setUsage(T.DynamicDrawUsage);
    mesh.frustumCulled = false;
    scene.add(mesh);
    batches[name] = mesh;
  }
  function place(name,x,y,z,scale=1,rot=0,roll=0,pitch=0) {
    const mesh = batches[name];
    temp.position.set(x,y,z);
    temp.rotation.set(pitch,rot,roll);
    temp.scale.setScalar(scale);
    temp.updateMatrix();
    mesh.setMatrixAt(mesh.count++,temp.matrix);
  }
  batch('fir', 238, model((box, ball, put) => {
    box(bark,0,.62,0,.42,1.3,.42);
    for (let i=0;i<4;i++) {
      const r=1.68-i*.297, y=1.48+i*1.09, h=2.35-i*.12;
      put(new T.ConeGeometry(r,h,10),pine,0,y,0);
      put(new T.ConeGeometry(r*.99,h*.95,10),i%2 ? snow : 0xdceeff,0,y+.29,0);
    }
  }));
  batch('lights', 46, model((box, ball) => {
    for(let i=0;i<22;i++){
      const a=i*1.89, r=1.59-i*.048;
      ball([0xffbc2b,0xff5260,0xffed97,0x54fff3][i%4], Math.sin(a)*r,.7+i*.19,Math.cos(a)*r,.095);
    }
  }),bright);
  batch('house', 22, model((box,ball) => {
    box(0x91413c,0,1.45,0,5,3.1,3.8);
    for(let i=0;i<7;i++) box(bark,0,.38*i+.24,0,5.04,.055,3.84);
    box(0xab5641,0,3.04,0,3.48,3.48,3.77,Math.PI/4);
    for(const side of [-1,1]) {
      box(0x492844,side*1.46,3.96,0,4.08,.3,4.9,-side*.72);
      box(snow,side*1.46,4.15,0,4.13,.28,4.98,-side*.72);
      for(const z of [-1,1]){
        box(0xffca47,2.53*side,1.68,z,.06,1.17,.97);
        box(bark,2.58*side,1.68,z,.08,1.25,.08);
        box(bark,2.58*side,1.68,z,.08,.08,1.05);
      }
      box(0xffda61,1.39*side,1.64,1.96,.99,1.14,.10);
      box(bark,1.39*side,1.64,2.02,.075,1.15,.1);
      box(bark,1.39*side,1.64,2.02,1.05,.075,.1);
      for(let j=0;j<8;j++)ball(0xffdf75,(.19+j*.37)*side,5.08-j*.327,2.47,.094);
    }
    box(0x37253d,0,.97,1.96,1,1.95,.16);
    ball(0xffc44c,0,3.66,1.91,.405);
    box(0x9a5050,1.68,4.63,-.9,.55,1.93,.59);
    box(snow,1.68,5.6,-.9,.72,.21,.72);
  }));
  batch('post', 88, model((box,ball) => {
    box(snow,0,.53,0,.19,1.26,.19);
    for(let i=0;i<3;i++)box(red,0,i*.36+.18,0,.20,.19,.20);
    ball(gold,0,1.24,0,.156);
  }));
  batch('lamp', 32, model((box,ball,put) => {
    box(0x372e52,0,1.69,0,.14,3.45,.14);
    box(0x263152,0,3.25,0,.58,.15,.58);
    box(0xffdc70,0,3.62,0,.42,.68,.42);
    put(new T.ConeGeometry(.6,.54,4),0x243353,0,4.17,0,0,Math.PI/4);
    put(new T.ConeGeometry(.55,.48,4),snow,0,4.29,0,0,Math.PI/4);
    ball(gold,0,4.55,0,.09);
  }));

  function arrow(box, y, z, up) {
    for (const s of [-1,1]) box(0xfffbea,s*.18,y,z,.57,.135,.07,-s*.61*up);
  }
  batch('log', 18, model((box, ball,put) => {
    for (let j=0;j<2;j++) {
      put(new T.CylinderGeometry(.225,.225,2.62,12),j?0x99502e:0x6d3029,0,.2+j*.39,0,0,0,Math.PI/2);
    }
    box(snow,0,.8,0,2.58,.12,.34);
    for(const s of [-1,1])box(0xe9443e,s*.99,.408,0,.14,.84,.49);
    box(0xf04433,0,.5,.28,1.1,.77,.10);
    arrow(box,.51,.35,1);
  }));
  batch('gate', 18, model((box,ball) => {
    for (const s of [-1,1]) {
      box(pine,s*1.234,1.39,0,.13,2.78,.2);
      box(snow,s*1.234,.156,0,.19,.32,.26);
      ball(gold,s*1.234,2.8,0,.107);
    }
    box(0xa2163e,0,2,0,2.64,1.19,.28);
    for(let k=-2;k<=2;k++)box(snow,k*.49,2,.158,.21,1.18,.04,-.31);
    box(snow,0,2.62,0,2.68,.12,.36);
    box(0x18375e,0,1.99,.208,1.06,.97,.08);
    arrow(box,2.16,.27,-1); arrow(box,1.85,.27,-1);
  }));
  // Tall timber barricades are hazards. Small ribboned parcels are loot.
  batch('crate',16,model((box,ball,put)=>{
    for(let j=0;j<2;j++){
      const y=.59+j*1.20;
      box(0x824226,0,y,0,2.18,1.18,1.62);
      for(let k=-2;k<3;k++)box(0xac6743,k*.402,y,.825,.379,1,.075);
      for(const s of [-1,1]){
        box(0x552a25,s*1.032,y,.897,.138,1.2,.105);
        box(0x683925,0,y+s*.532,.89,2.1,.12,.125);
        box(0xe59c62,0,y,.965,2.11,.151,.12,s*.438);
        for(const v of [-1,1])ball(0xf3b574,s*.926,y+.436*v,1.005,.048);
      }
    }
    box(snow,0,2.407,0,2.31,.16,1.81);
    put(new T.CylinderGeometry(.481,.481,.10,8),red,0,1.19,1.07,Math.PI/2);
    box(snow,0,1.19,1.137,.63,.143,.061);
  }));
  function parcel(box,ball,put,paint) {
    box(paint,0,-.06,0,.91,.8,.91);
    box(paint,0,.244,0,1.01,.228,1.01);
    box(gold,0,-.05,0,.157,.85,1.025);
    box(gold,0,-.05,0,1.025,.85,.157);
    for(const s of [-1,1]){
      put(new T.TorusGeometry(.167,.056,6,14),0xffdc50,.156*s,.493,0,0,.39*s);
      box(0xffde5e,0,-.126,.47*s,.91,.101,.03);
    }
    ball(0xffda43,0,.40,0,.113);
  }
  for(const [name,color] of [['parcel',0xff1548],['skyParcel',0xbe2bff]]) {
    batch(name,20,model((...p)=>parcel(...p,color)));
  }
  // Front blade at local z=0 is the point of contact with the sled.
  batch('plow',12,model((box,ball,put)=>{
    const navy=0x162942, orange=0xff7117;
    box(navy,0,.61,-1.35,2.03,.48,2.38);
    box(orange,0,1.04,-1.17,2.06,.67,1.97);
    box(0x9b1729,0,1.74,-1.76,1.84,1.05,1.27);
    box(0x2c648a,0,1.81,-1.74,1.89,.75,1.36);
    box(orange,0,2.28,-1.78,2.08,.19,1.59);
    box(snow,0,2.395,-1.78,2.01,.125,1.5);
    box(navy,0,1.83,-1.03,.097,.85,.08);
    box(navy,0,1.109,-.146,.9,.41,.092);
    for(let j=0;j<4;j++)box(0x8ea0a9,0,.983+.083*j,-.082,.78,.032,.04);
    for(const side of [-1,1]){
      box(orange,.885*side,1.82,-1.069,.12,.78,.12);
      box(0xfff3a2,.753*side,1.169,-.11,.36,.259,.156);
      for(const z of [-.73,-1.994]){
        put(new T.CylinderGeometry(.471,.471,.368,12),navy,.909*side,.471,z,0,0,Math.PI/2);
        put(new T.CylinderGeometry(.215,.215,.38,10),0xffad16,.913*side,.471,z,0,0,Math.PI/2);
      }
    }
    box(red,0,.441,.01,2.46,.768,.113,0,.14);
    for(let j=-2;j<=2;j++)box(snow,j*.46,.45,.081,.193,.626,.051,-.45,.14);
    box(navy,0,.112,.126,2.487,.144,.173);
    box(0xffbe2c,0,.832,.087,2.47,.075,.155);
    box(navy,0,2.49,-1.712,.66,.107,.391);
    ball(0xff8e00,0,2.62,-1.711,.205);
  }));
  batch('target',14,model((box,ball,put)=>{
    put(new T.TorusGeometry(1.062,.094,5,36),0xff1641,0,0,0,Math.PI/2);
    for(const k of [-1,1])box(0xff1641,0,.034,0,1.48,.061,.18,0,0,k*.7854);
  }),bright);
  batch('iceRail', 64, model((box,ball)=>{
    box(0x2087b6,0,-.15,0,.152,.57,.17);
    ball(0xffeb93,0,.268,0,.162);
    box(0xf8f2be,0,.056,0,.10,.095,3.21);
  }),bright);
  const starShape = new T.Shape();
  for(let i=0;i<10;i++){
    const r=i%2 ? .235 : .475, a=i*Math.PI/5;
    starShape[i?'lineTo':'moveTo'](r*Math.sin(a),r*Math.cos(a));
  }
  starShape.closePath();
  batch('star', 34, model((box,ball,put) => {
    put(new T.ExtrudeGeometry(starShape,{depth:.13,bevelThickness:.052,bevelSize:.042,bevelSegments:2}),0xff9a00,0,0,-.065);
    for(const s of [-1,1])put(new T.ExtrudeGeometry(starShape,{depth:.006,bevelEnabled:false}),0xffe52f,0,0,s*.122);
  }));

  // Santa is rigged separately so he can trail the player during the run,
  // wave at the start and pull alongside Pip when the last heart is lost.
  const santa = new T.Group();
  const coat=0xce1433, boot=0x341629, cream=0xfff6dd, skin=0xffb083;
  const ovals=put=>(c,x,y,z,a,b,d)=>{
    const geo=new T.SphereGeometry(1,20,14);
    geo.scale(a,b,d);put(geo,c,x,y,z);
  };
  const sleigh = model((box,ball,put)=>{
    const oval=ovals(put);
    // Curled brass runners, painted wood tub and headlamps.
    box(0x8c172a,0,.56,0,2.22,.46,2.74);
    box(coat,0,.886,1.264,2.18,.57,.235);
    box(gold,0,1.174,1.28,2.34,.096,.282);
    box(0xc17d3c,0,1.15,-1.16,1.97,.85,.14);
    for(const s of [-1,1]){
      box(gold,.91*s,.158,0,.12,.13,3.13);
      put(new T.TorusGeometry(.29,.069,7,20,Math.PI*1.6),gold,.91*s,.45,1.54,0,Math.PI/2,0);
      for(const z of [-.92,.92])box(gold,.91*s,.29,z,.112,.283,.1);
      box(coat,1.063*s,.916,-.07,.19,.716,2.632,0,.08);
      box(gold,1.063*s,1.278,-.07,.22,.097,2.66,0,.08);
      ball(0xffd563,.91*s,1.176,1.346,.19);
      ball(0xffffda,.91*s,1.176,1.436,.14);
      oval(boot,s*.36,1.023,.742,.29,.26,.365);
    }
    const badge=new T.ExtrudeGeometry(starShape,{depth:.08,bevelEnabled:false});
    badge.scale(.851,.851,.851);
    put(badge,0xffce44,0,.87,1.411);
    oval(0x8f3929,-.736,1.55,-.917,.686,.851,.56);
    oval(0x963622,-.816,2.39,-.929,.32,.203,.295);
    oval(gold,-.82,2.22,-.92,.236,.11,.197);
    box(0x00846c,.767,1.56,-.884,.825,.84,.804);
    box(gold,.767,1.56,-.884,.125,.88,.837);
    box(red,.815,2.222,-.842,.648,.479,.6,0,.06,-.134);
    box(gold,.82,2.222,-.842,.129,.513,.62,0,.06,-.134);
  });
  santa.add(new T.Mesh(sleigh,lit));
  // Keep Santa's joints local to the seat, collar and shoulders. The
  // sleigh can bank without forcing his head to point at the ground.
  const suit=new T.Group(),head=new T.Group(),eyes=new T.Group();
  function joint(parent,child,x,y,z){
    parent.add(child);
    child.position.set(x,y,z);
  }
  joint(santa,suit,0,1.21,0);
  joint(suit,head,0,.875,.11);
  joint(head,eyes,0,.44,.55);
  const torso=model((box,ball,put)=>{
    const oval=ovals(put);
    oval(coat,0,1.506,0,.815,.887,.668);
    oval(boot,0,1.317,.026,.826,.153,.688);
    box(gold,0,1.313,.719,.308,.253,.079);
    box(boot,0,1.313,.773,.189,.122,.042);
  });
  joint(suit,new T.Mesh(torso,lit),0,-1.21,0);
  const faceGeo=model((box,ball,put)=>{
    const oval=ovals(put);
    oval(skin,0,2.424,.124,.65,.631,.565);
    oval(cream,0,2.075,.367,.647,.566,.42);
    for(let j=-3;j<=3;j++){
      const x=j*.159;
      oval(cream,x,1.757+.034*j*j,.617-.019*j*j,.174,.239,.138);
    }
    for(const s of [-1,1]){
      oval(cream,s*.54,2.34,.157,.207,.386,.326);
      ball(0xff846a,s*.358,2.304,.593,.122);
      oval(cream,s*.229,2.687,.607,.165,.045,.062);
      put(new T.TorusGeometry(.156,.018,6,20),0xf1ad35,s*.22,2.494,.709);
      oval(cream,s*.162,2.193,.773,.22,.118,.107);
    }
    box(gold,0,2.493,.71,.13,.027,.021);
    oval(0xff9274,0,2.316,.744,.152,.127,.147);
    put(new T.TorusGeometry(.125,.024,7,18,2.10),boot,0,2.13,.801,0,0,Math.PI+ .52);
    oval(coat,0,2.917,.111,.635,.512,.571);
    oval(coat,.297,3.184,.098,.487,.231,.334);
    oval(coat,.66,2.993,.11,.171,.292,.181);
    for(let j=0;j<23;j++){
      const a=TAU*j/23;
      ball(cream,.61*Math.sin(a),2.804+.025*Math.sin(a),.12+.549*Math.cos(a),.123);
    }
  });
  joint(head,new T.Mesh(faceGeo,lit),0,-2.085,-.11);
  const pom=new T.Mesh(model((box,ball)=>ball(cream,0,0,0,.195)),lit);
  joint(head,pom,.76,.738,.063);
  eyes.add(new T.Mesh(model((box,ball,put)=>{
    for(const s of [-1,1]){
      ovals(put)(boot,s*.225,0,-.006,.069,.089,.051);
      ball(snow,s*.22-.012,.033,.043,.023);
    }
  }),lit));
  const arms=[];
  for(const s of [-1,1]){
    const arm=new T.Mesh(model((box,ball,put)=>{
      put(new T.CylinderGeometry(.212,.237,.66,12),red,0,.27,0);
      ball(0xfff6dd,0,.599,0,.236);
      ball(0x035453,0,.837,0,.232);
      ball(0x087665,-s*.179,.79,.102,.11);
    }),lit);
    joint(suit,arm,.576*s,.655,.105);
    arms.push(arm);
  }
  const ammo=new T.Mesh(new T.SphereGeometry(.37,14,12),new T.MeshLambertMaterial({color:0xe2fcff}));
  joint(arms[1],ammo,0,1.23,.04);
  const rear = new T.PerspectiveCamera(34,1,.1,70);
  const rearSky = new T.Color(0x204377);
  const mirror=document.getElementById('mirror');
  let port;
  function measureMirror(){
    const rect=mirror.getBoundingClientRect();
    const px=canvas.width/width,py=canvas.height/height;
    port=[rect.left*px,(height-rect.bottom)*py,rect.width*px,rect.height*py].map(Math.round);
    rear.aspect=rect.width/rect.height;
    rear.updateProjectionMatrix();
  }
  const ease=(v,lo=0,hi=1)=>{
    const x=Math.max(0,Math.min(1,(v-lo)/(hi-lo)));
    return x*x*(3-2*x);
  };
  const mix=(a,b,k)=>a+(b-a)*k;
  let chaseX=0,chaseZ=10;
  function chase(run,dt,reduced){
    const caught=!run.hearts, c=run.caught;
    const t=run.time+c;
    const start=run.intro>0;
    const front=caught?ease(c,.04,1.22):ease(run.intro,.07,1.35);
    const face=reduced?(front>.5?1:0):front;
    const lean=reduced?0:Math.sin(t*5);
    const a=1-Math.exp(-dt*3);
    if(!caught){
      chaseX+=(run.x*lane-chaseX)*a;
      chaseZ+=(run.santaGap-chaseZ)*a;
    }
    const brake=caught?ease(c,.14,1.48):ease(t,0,.67);
    const arrival=caught?ease(c,0,1.24):1;
    const glide=caught?arrival:ease(run.intro,.48,1.23);
    const bob=reduced?0:Math.sin(brake*Math.PI);
    const rock=reduced?0:caught?Math.sin(ease(c,.93,1.86)*TAU):Math.sin(brake*TAU);
    const reach=caught?ease(c,1.08,1.75):0;
    const wave=start?ease(t,0,.34)*(1-ease(t,.95,1.44)):0;
    const look=caught?ease(c,.63,1.56):wave;
    const gap=caught?mix(Math.max(5.5,chaseZ),.83,brake):mix(6.1,1.58,brake);
    const swerve=reduced?0:Math.sin(t*2);
    santa.position.set(mix(chaseX+.64*swerve,-2.05-.45*bob,glide),
      .092+.09*(1-glide)+lean*.042+.19*bob,mix(Math.max(5.5,chaseZ),gap,caught?1:glide));
    santa.rotation.set(.065*rock,Math.PI+mix(swerve*.148,-.13-.29*bob,glide),
      mix(swerve*.057,-.078*bob,glide));
    suit.rotation.set(.034+.14*rock+.14*reach,-.22*look,.12*reach-.09*bob);
    head.rotation.set(.029*lean-.14*rock+.16*look,-.39*look-.08*lean,.094*look+.036*lean);
    eyes.scale.y=reduced?1:1-.95*Math.pow(Math.max(0,Math.cos((t-.58)*2.7)),110);
    pom.position.x=.76+.044*lean;
    pom.position.y=.746+.075*rock-.042*lean;
    // His inside mitten comes off the reins and reaches Pip's hat.
    const lift=wave+reach;
    arms[0].rotation.set(mix(1.64,.27,lift)+.61*reach,0,
      .53+wave*(.23+(reduced?0:.42*Math.sin(t*11)))+1.08*reach);
    const next=run.rows[0];
    const windup=!start&&!caught&&next?.kind==='volley'?(next.at-run.distance)/run.speed:Infinity;
    const throwPose=ease(1.55-windup,0,.56)*(1-ease(.81-windup,0,.44));
    arms[1].rotation.set(1.55+.04*lean-(reduced?0:2.13*throwPose),0,-.64);
    ammo.visible=windup<1.49 && windup>.77;
    ammo.scale.setScalar(throwPose);
    return face;
  }
  // Orbit inside the course boundaries. Both endpoints match the normal
  // chase camera, including the current lane offset and a mid-air hit.
  function aim(face,rise,height,reduced){
    const back=1-face,arc=Math.sin(face*Math.PI);
    const x=mix(camX,-.93,face);
    const z=Math.cos(face*Math.PI)*camScale*mix(6.4,5.54,face)+.16*height*back;
    const y=mix(3.95*camScale+.59*height,2.24+.41*(camScale-1),face)+rise;
    const pitch=.218+.042*rise/3.65;
    const targetY=mix(y-(6.4*camScale+.16*height)*Math.tan(pitch),1.79+rise,Math.min(1,face+arc*.66));
    cam.position.set(x+(3.62-x)*arc,y+arc*(reduced?0:.88),z);
    cam.lookAt(x,targetY,0);
  }
  // The rear camera only needs scenery already passed. Instances are
  // filled from back to front and rebuilt from scratch on every frame.
  const rearCounts = new Map();
  function drawMirror(run){
    if(!port || port[2]<1 || port[3]<1)return;
    const x=run.x*lane;
    rear.position.set(x*.45,1.92,Math.min(1.8,santa.position.z-6.55));
    rear.lookAt(.88*santa.position.x,1.82,santa.position.z);
    renderer.setScissorTest(true);
    renderer.setScissor(...port);
    renderer.setViewport(...port);
    scene.background=rearSky;
    santa.visible=true;
    sled.visible=sledShadow.visible=false;
    for(const [mesh,count] of rearCounts)mesh.count=count;
    try {renderer.render(scene,rear)}
    finally{
      sled.visible=sledShadow.visible=true;
      scene.background=null;
      renderer.setScissorTest(false);
      renderer.setViewport(0,0,canvas.width,canvas.height);
    }
  }

  scene.add(santa);

  // Gold hoops and blue take-off ramps are optional bonus routes.
  batch('ramp', 4, model((box,ball,put)=>{
    box(0x064e79,0,.22,1.12,2.38,.45,2.23);
    box(0x10b8d6,0,.31,1.6,2.46,.12,3.26,0,.20);
    for(const s of [-1,1]){
      box(gold,s*1.16,.41,1.6,.11,.13,3.28,0,.20);
      for(let i=0;i<3;i++){
        box(snow,s*.345,.595-i*.154,.94+i*.77,.88,.064,.25,0,.20,-s*.54);
      }
    }

  }));
  batch('ring', 4, model((box,ball,put)=>{
    put(new T.TorusGeometry(1.54,.144,8,48),0xff9427,0,0,0);
    put(new T.TorusGeometry(1.54,.082,8,48),0xffed65,0,0,.106);
    put(new T.TorusGeometry(1.76,.029,6,48),0xffd457,0,0,0);
    for(let i=0;i<12;i++){
      const a=i*TAU/12;
      ball(0xfff8c5,1.54*Math.sin(a),1.54*Math.cos(a),.17,.102);
    }
    const jewel = new T.ExtrudeGeometry(starShape,{depth:.08,bevelEnabled:false});
    jewel.scale(.86,.86,.86);
    put(jewel,0xffe547,0,1.65,.21);
  }),bright);
  batch('ball', 16, model((box,ball,put)=>{
    put(new T.SphereGeometry(1.085,26,20),0xdbf1ff,0,0,0);
    for(let i=0;i<23;i++){
      const a=i*2.4,h=i/12-.91,r=Math.sqrt(1-h*h);
      ball(i%3?snow:0x9dcef4,r*Math.cos(a),h,r*Math.sin(a),.115+.085*(i%2));
    }
    for(let i=-1;i<=1;i++)
      put(new T.TorusGeometry(1.087,.059,6,28),i?0x88b8f0:0x5483d9,0,0,0,0,Math.PI/2+i*.28,.35);
  }));
  for(const kind of ['shield','magnet']){
    batch(kind, 4, model((box,ball,put)=>{
      const shield=kind==='shield',c=shield?0x008be0:0xb41663;
      put(new T.CylinderGeometry(.78,.78,.22,28),c,0,0,0,Math.PI/2);
      put(new T.TorusGeometry(.76,.062,8,36),shield?0x75faff:0xff95c9,0,0,.12);
      if(shield){
        const crest = new T.Shape();
        for(const [i,p] of [[0,.5],[-.44,.33],[-.38,-.2],[0,-.52],[.38,-.2],[.44,.33]].entries()){
          crest[i?'lineTo':'moveTo'](...p);
        }
        crest.closePath();
        put(new T.ExtrudeGeometry(crest,{depth:.04,bevelEnabled:false}),snow,0,0,.14);
        box(c,0,.04,.195,.115,.54,.04);
        box(c,0,.04,.195,.49,.115,.04);
      } else {
        put(new T.TorusGeometry(.318,.117,8,18,Math.PI),snow,0,-.066,.19,0,0,Math.PI);
        for(const s of [-1,1]){
          box(snow,s*.318,.112,.19,.23,.37,.19);
          box(0xffd24e,s*.318,.408,.19,.23,.167,.19);
        }
      }
    }),bright);
  }
  batch('crystal', 44, model((box,ball,put)=>{
    for(let i=-1;i<=1;i++){
      const c=[0x45aae7,0x8787ff,0x4ee4ec][i+1],h=i?2.5:4.2;
      put(new T.CylinderGeometry(.47,.77,h,5),c,i*.75,h/2,0,0,.12*i,-i*.36);
      put(new T.ConeGeometry(.47,1.38,5),0xbffaff,i*1.42,h+.5,0,0,.12*i,-i*.36);
    }
  }));
  batch('iceArch', 10, model((box,ball,put)=>{
    for(const s of [-1,1]){
      put(new T.CylinderGeometry(.44,.72,5.28,6),0x658fde,s*5.08,2.4,0);
      box(0x81e2ff,s*2.65,5.96,0,6.3,.74,.94,s*-.45);
      box(0xc6fbff,s*2.65,6.36,0,6.3,.19,.99,s*-.45);
      for(let i=1;i<=9;i++){
        const x=i*.49;
        put(new T.ConeGeometry(.21,.68+(i%3)*.3,5),0xd0faff,s*x,6.52-x*.49,0,0,0,Math.PI);
      }
    }
  }));
  batch('cane', 44, model((box,ball,put)=>{
    for(let i=0;i<12;i++)put(new T.CylinderGeometry(.245,.245,.31,10),i%2?snow:red,0,.16+i*.31,0);
    for(let i=0;i<10;i++){
      put(new T.TorusGeometry(.85,.244,8,5,Math.PI/10),i%2?snow:red,-.85,3.71,0,0,0,i*Math.PI/10);
    }
    ball(gold,-1.7,3.62,0,.275);
    for(const s of [-1,1])put(new T.TorusGeometry(.345,.135,6,16),0x00886d,.33*s,2.66,.26,0,s*.14);
    ball(gold,0,2.66,.43,.235);
  }));
  batch('garland', 9, model((box,ball)=>{
    for(let i=-11;i<=11;i++){
      const x=i*.447,y=4.78+.047*x*x;
      box(0x134558,x,y,0,.51,.064,.08,x*.09);
      ball([0xff4664,0xffef91,0x6ffee4][(i+12)%3],x,y-.14,0,.123);
    }
    for(const s of [-1,1])box(0x183d50,s*5.08,3,0,.14,6,.14);
  }),bright);

  // Snow lane markings and fine packed powder share one repeating texture.
  function texture(width,height,paint){
    const c=document.createElement('canvas');
    c.width=width; c.height=height; paint(c.getContext('2d'),width,height);
    const map=new T.CanvasTexture(c);
    map.colorSpace=T.SRGBColorSpace;
    return map;
  }
  const ice=texture(1024,1024,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    ['#a1c5ed','#d9efff','#f4faff','#d9efff','#a1c5ed'].forEach((col,i)=>g.addColorStop(i/4,col));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(let i=0;i<2100;i++){
      c.fillStyle=i%2?'#629fdf32':'#ffffffd0';
      c.fillRect(Math.random()*w,Math.random()*h,Math.random()*4+1,Math.random()*12+1);
    }
    for(let i=0;i<3;i++){
      const x=(i+.5)*w/3;
      for(const s of [-1,1]){
        c.fillStyle='#90b7dc55';c.fillRect(x+s*64,0,6,h);
        c.fillStyle='white';c.fillRect(x+s*64+6,0,4,h);
      }
    }
    for(const x of [w/3,2*w/3]){
      c.fillStyle='#8fbde4';c.fillRect(x-3,0,6,h);
      c.fillStyle='#ffffff';
      for(let i=0;i<h;i+=256)c.fillRect(x-9,i,18,141);
    }
    for(const x of [0,w-25]){
      c.fillStyle='#ffffff';c.fillRect(x,0,25,h);
      c.fillStyle='#ec5361';for(let i=0;i<h;i+=256)c.fillRect(x,i,25,128);
    }
  });
  ice.wrapT=T.RepeatWrapping;
  ice.anisotropy=4;
  const road=new T.PlaneGeometry(lane*3,200,1,200);
  road.rotateX(-Math.PI/2);
  const piste=new T.Mesh(road,new T.MeshBasicMaterial({map:ice}));
  piste.frustumCulled=false;
  scene.add(piste);
  const ground=new T.Mesh(new T.PlaneGeometry(215,215), new T.MeshBasicMaterial({color:0xb8d6f3}));
  ground.rotation.x=-Math.PI/2;ground.position.y=-.036;scene.add(ground);

  const iceMap=texture(512,512,(c,w,h)=>{
    const g=c.createLinearGradient(0,0,w,0);
    ['#2092bd','#aff6ff','#54cddd','#9df5ff','#2092bd'].forEach((v,i)=>g.addColorStop(i/4,v));
    c.fillStyle=g;c.fillRect(0,0,w,h);
    for(const x of [0,w/3,2*w/3,w-6]){
      c.fillStyle='#e7ffff';c.fillRect(x,0,6,h);
    }
    for(let j=0;j<3;j++){
      const x=(j+.5)*w/3;
      c.strokeStyle='#edffff97';c.lineWidth=10;
      for(let k=0;k<4;k++){
        c.beginPath();c.moveTo(x-51,k*128+85);c.lineTo(x,k*128+33);c.lineTo(x+51,k*128+85);c.stroke();
      }
    }
  });
  iceMap.wrapT=T.RepeatWrapping;
  iceMap.anisotropy=4;
  const upper=new T.PlaneGeometry(lane*3,1,1,88);
  const bridge=new T.Mesh(upper,new T.MeshBasicMaterial({map:iceMap,side:T.DoubleSide}));
  bridge.frustumCulled=false;scene.add(bridge);
  function deckHeight(way,at) {
    const u=Math.min(1,Math.max(0,(way.end-at)/12));
    return .018+3.65*u*u*(3-2*u);
  }
  function drawBridge(way,d,bend){
    bridge.visible=!!way;
    if(!way)return;
    const pos=upper.attributes.position,uv=upper.attributes.uv;
    const len=way.end-way.start;
    for(let i=0;i<=88;i++){
      const at=way.start+len*i/88,z=at-d;
      for(let k=0;k<2;k++){
        pos.setXYZ(i*2+k,bend(z)+(k-.5)*lane*3,deckHeight(way,at),-z);
        uv.setY(i*2+k,at/8);
      }
    }
    pos.needsUpdate=uv.needsUpdate=true;
    for(let at=way.start;at<way.end-2;at+=3.2){
      const z=at-d;
      for(const s of [-1,1])place('iceRail',bend(z)+s*3.96,deckHeight(way,at)+.34,-z);
    }
  }

  const blur=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff9f');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const translucent = (color,opacity) => new T.MeshBasicMaterial({map:blur,color,opacity,transparent:true,depthWrite:false});
  const blob=new T.PlaneGeometry(1,1);blob.rotateX(-Math.PI/2);
  batch('shade',256,blob,translucent(0x476aa7,.49));
  batch('light',120,new T.PlaneGeometry(1,1),translucent(0xffc756,.52));
  const sleighShade=new T.Mesh(blob,translucent(0x263968,.7));
  sleighShade.scale.set(3.7,1,4.7);
  santa.add(sleighShade);
  const sledShadow=new T.Mesh(blob,translucent(0x31508c,.8));
  scene.add(sledShadow);
  const sled=new T.Group();
  const wood = model((box,ball,put)=>{
    for(const s of [-1,1]){
      box(red,s*.42,.08,0,.103,.14,1.87);
      box(gold,s*.42,.2,0,.079,.25,1.33);
      box(0xffbf53,s*.42,.187,-1.02,.13,.152,.48,0,.61);
      ball(red,s*.42,.34,-1.23,.103);
    }
    for(let j=-2;j<=2;j++)box(0xc53823,j*.24,.335,0,.217,.142,1.84);
    box(0xffbd4d,0,.34,.91,1.22,.158,.096);
  });
  const deck=new T.Mesh(wood,lit);
  const golden = new T.MeshStandardMaterial({color:0xffbc28,metalness:.29,roughness:.27,emissive:0x823a01});
  const finishes=[lit,...[0x00bc91,0x459dff,0xad51d9].map(color=>
    new T.MeshStandardMaterial({color,metalness:.18,roughness:.31})),golden];
  const trim = new T.Mesh(model((box,ball,put)=>{
    for(const s of [-1,1]){
      box(0xfff294,s*.601,.416,0,.07,.079,1.94);
      box(0x8a4718,s*.483,.431,0,.042,.035,1.78);
      ball(0xfff1aa,s*.536,.46,.91,.078);
    }
    box(0xffde5a,0,.425,.9,1.26,.074,.096);
    const pin = new T.ExtrudeGeometry(starShape,{depth:.08,bevelEnabled:false});
    pin.scale(.44,.44,.44);
    put(pin,0xffed9b,0,.43,.97);
  }),bright);
  sled.add(deck,trim);scene.add(sled);
  const halo = new T.Mesh(new T.SphereGeometry(1.48,28,20),translucent(0xffcd28,.23));
  halo.material.map=null;
  halo.position.y=1.16;
  const ring=new T.Mesh(new T.TorusGeometry(1.39,.026,8,42),new T.MeshBasicMaterial({color:0xffde43}));
  ring.position.y=1.17;ring.rotation.x=.25;
  const bubble = new T.Mesh(new T.SphereGeometry(1.48,28,20),
    new T.MeshBasicMaterial({color:0x44dbff,transparent:true,depthWrite:false,opacity:.14}));
  bubble.position.y=1.16;
  const band=new T.Mesh(new T.TorusGeometry(1.44,.022,6,40),new T.MeshBasicMaterial({color:0xa4faff}));
  band.position.y=1.16;
  sled.add(halo,ring,bubble,band);
  const flakes=new T.SphereGeometry(.041,5,4);
  batch('dust',100,flakes,new T.MeshBasicMaterial({color:0xffffff}));
  const sparks=model((box,ball,put)=>put(new T.ExtrudeGeometry(starShape,{depth:.08,bevelEnabled:false}),0xffcf27,0,0,0));
  batch('sparks',300,sparks,bright);

  const batchList=Object.values(batches);
  let width,height,day,camScale,camX=0,ratio,fx=[];
  let resolution=1,slowFrames=0,fastFrames=0;
  function sizeBuffer(){
    const dpr=resolution*Math.min(1.65,devicePixelRatio,Math.sqrt(2350000/(width*height)));
    renderer.setSize(Math.round(width*dpr),Math.round(height*dpr),false);
    measureMirror();
  }
  // Leave text and controls at native resolution. Ignore isolated stalls
  // and allow a longer recovery window so the picture stays steady.
  function adaptResolution(dt){
    if(!dt)return;
    slowFrames=dt>.037?slowFrames+1:Math.max(0,slowFrames-2);
    fastFrames=dt<.020?fastFrames+1:Math.max(0,fastFrames-4);
    if(slowFrames>=24 && resolution>.65)resolution=Math.max(.65,resolution-.2);
    else if(fastFrames>=420 && resolution<1)resolution=Math.min(1,resolution+.2);
    else return;
    slowFrames=fastFrames=0;
    sizeBuffer();
  }
  function resize(w,h,light){
    width=w;height=h;day=light;
    canvas.style.transform='none';
    sizeBuffer();
    canvas.style.width='100%';canvas.style.height='100%';
    ratio=w/h;
    cam.aspect=ratio;
    camScale=Math.max(1, .91/ratio);
    cam.updateProjectionMatrix();
    scene.fog=new T.Fog(day?0xb7e3ff:0x96a7dc,23,88);
    ambient.intensity=day?2.1:1.68;
    ground.material.color.set(day?0xc6e0fa:0xa4bee4);
    paintSky();
  }
  function paintSky(){
    const c=sky.getContext('2d'), w=width,h=height;
    function gradient(x,y,u,v,stops){
      const g=c.createLinearGradient(x,y,u,v);
      stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
      return g;
    }
    c.fillStyle=gradient(0,0,0,h*.325,day?['#308aca','#74cff9','#fff2d6']:['#081339','#16417a','#7387d0','#ffc8bd']);
    c.fillRect(0,0,w,h);
    if(!day){
      for(let i=0;i<260;i++){
        c.fillStyle=i%3?'#ffffffa0':'#fff9ce';
        c.beginPath();c.arc(Math.random()*w,Math.random()*h*.28,Math.random()*1.3,0,TAU);c.fill();
      }
      for(let j=0;j<2;j++){
        const g=gradient(0,h*.04,0,h*.24,['#45f3d900','#74f9cc41','#a0fff300']);
        c.fillStyle=g;
        for(let i=0;i<w;i+=2){
          const y=h*(.124+.045*Math.sin(i/w*8+j*.64)+.02*Math.cos(i/w*17));
          c.fillRect(i,y-h*.15,2,h*.155);
        }
      }
    }
    const mx=w*.645,my=h*.154,r=Math.min(h*.044,w*.075);
    c.shadowBlur=36;c.shadowColor='#ffe699';c.fillStyle='#fff1c5';
    c.beginPath();c.arc(mx,my,r,0,TAU);c.fill();c.shadowBlur=0;
    for(let layer=0;layer<2;layer++){
      const base=h*.324;
      for(let i=-1;i<12;i++){
        const x=(i+layer*.36)*w*.105, spread=Math.max(.132*w,.18*h);
        const y=base-h*(.078+.085*(.5+.5*Math.sin(13.73*i+layer))-.037*layer);
        const tri=(col,p)=>{
          c.fillStyle=col;c.beginPath();
          for(let j=0;j<p.length;j+=2)c.lineTo(p[j],p[j+1]);
          c.closePath();c.fill();
        };
        tri(layer?'#5677ad':'#8193c8',[x-spread,base,x,y,x+spread,base]);
        tri(layer?'#accfed':'#e7edff',[x-spread*.45,y+(base-y)*.45,x,y,x+spread*.43,y+(base-y)*.43,x+.11*spread,y+(base-y)*.25,x-.07*spread,y+(base-y)*.4,x-.155*spread,y+(base-y)*.29]);
      }
    }
  }

  function enter(){
    fx=[];camX=chaseX=0;chaseZ=10;cam.fov=55;cam.updateProjectionMatrix();
    sled.add(root);
    root.position.set(0,1.245,0);
  }
  function leave(){
    pip.restore();
    fx=[];
  }
  function burst(run,event){
    if(fx.length>175)fx.splice(0,fx.length-175);
    const count=event==='rush'?34:event==='star'?7:18;
    for(let i=0;i<count;i++) {
      const a=Math.random()*TAU, speed=2+Math.random()*4;
      fx.push({x:run.x*lane,y:run.level+run.height+.64,z:.18,vx:speed*Math.cos(a),
        vy:Math.random()*6+1,vz:speed*Math.sin(a),life:.33+Math.random()*.42});
    }
  }

  function draw(run,dt,reduced){
    adaptResolution(dt);
    for(const mesh of batchList)mesh.count=0;
    const d=run.distance,t=run.time+run.caught,rush=run.rush>0;
    const flight=run.flight;
    const face=chase(run,dt,reduced);
    const close=!run.hearts || run.intro>.07;
    const brake=ease(run.caught,0,.52);
    sleighShade.position.set(0,.036-santa.position.y,0);
    const way=run.skyway;
    if(!run.hearts && way){
      santa.position.y+=run.level*ease(run.caught,.04,.96);
      sleighShade.visible=false;
    }else sleighShade.visible=true;
    const curve=z=>reduced ? 0 : (Math.sin(z/31)*4.5 + Math.sin(z/57)*4.9);
    const bend=z=>curve(z+d)-curve(d);
    const pos=road.attributes.position,uv=road.attributes.uv;
    for(let j=0;j<pos.count;j++){
      const z=-pos.getZ(j);
      pos.setX(j,bend(z)+(j%2?1:-1)*lane*1.5);
      uv.setY(j,(d+z)/9);
    }
    pos.needsUpdate=true;uv.needsUpdate=true;
    drawBridge(way,d,bend);
    // Extend the village into the part of the road the orbit reveals,
    // then retire the rows behind the chase camera as the run begins.
    const first=-3-Math.round(18*ease(face,.03,.60));
    const last=22-Math.round(18*ease(face,.40,.97));
    if(face>.2)for(let i=-19;i<=19;i++){
      const tall=2.2+.96*Math.cos(i*1.37)+.73*Math.sin(i*3.41);
      place('fir',i*3.1,0,54+6*Math.sin(i*2.23),tall);
    }
    for(let j=first;j<last;j++){
      if(j===1 && !close)for(const mesh of batchList)rearCounts.set(mesh,mesh.count);
      const k=Math.floor(d/4)+j,z=k*4-d,b=bend(z);
      const zone=Math.floor(Math.max(0,k*4)/240)%3;
      if(k%4===0 && zone && z> -4 && (!way || k*4>way.end+5))place(zone===1?'iceArch':'garland',b,0,-z);
      for(const s of [-1,1]){
        place('post',b+s*4.18,0,-z);
        if(k%3===0){
          place('lamp',b+s*4.9,0,-z);
          place('light',b+s*4.9,3.63,.27-z,2.18);
        }
        const n=k+s, a=Math.sin(k*5.1+s*3.4);
        const tree=(x,depth,scale,lit)=>{
          place('fir',x,0,-depth,scale);
          place('shade',x,.02,-depth,scale*4.7);
          if(lit)place('lights',x,0,-depth,scale);
        };
        if(zone===1 && k%2===0){
          place('crystal',b+s*7.65,0,-z,1.23+.31*a,a);
          place('light',b+s*7,1.75,-z+.6,3.41);
        }else if(zone===2 && k%2===0){
          place('cane',b+s*6.72,0,-z,1+a*.19,s>0?0:Math.PI);
        }else if(n%5===0 && zone!==1){
          place('house',b+s*9.1,0,-z,1.15,z<-5?s*.63+Math.PI:-s*.63);
        }else if((n+1)%5!==0){
          tree(b+s*(6.75+.85*a),z,.97+a*.36,n%2===0);
        }
        tree(b+s*(14+3*a),z+1.3,1.56+.45*a,false);
        if(k%2===0)tree(b+s*(21.5+2*a),z,2.2+.66*a,false);
      }
    }

    if(face<.67)for(const item of run.objects){
      if(way && !item.upper && item.at>=way.start && item.at<way.end)continue;
      if(item.upper&&!way)continue;
      if(item.gone)continue;
      const z=(item.at-d)*(item.kind==='ball'?1.34:item.kind==='plow'?1.29:1);
      if(z > 84 || z < (!run.hearts?3:item.kind==='ramp'?-3.45:-.73))continue;
      let x=bend(z)+lane*item.lane;
      if(item.kind==='present'){
        const base=item.upper?deckHeight(way,item.at):0;
        const y=base+item.y+.103*Math.sin(t*3+item.at);
        place(item.upper?'skyParcel':'parcel',x,y,-z,1,.39+.33*Math.sin(2*t+item.at),.08*Math.sin(3*t));
        place('light',x,y,-z-.24,2.65);
        place('shade',x,base+.02,-z,1.48);
      }else if(item.kind==='ramp'){
        place('ramp',x,0,-z);
      }else if(item.kind==='ring'){
        place('ring',x,item.y,-z,1,0,reduced?0:t*.68);
      }else if(item.kind==='shield' || item.kind==='magnet'){
        place(item.kind,x,item.y+.1*Math.sin(t*4),-z,1,.26*Math.sin(t*2));
        place('shade',x,.012,-z,1.55);
      }else if(item.kind==='drop'){
        const eta=Math.max(0,z/run.speed);
        if(eta>1.78)continue;
        const base=item.upper?deckHeight(way,item.at):0;
        place('target',x,base+.085,-z,reduced?1:1+.063*Math.cos(eta*15));
        if(eta<.88){
          const arc=Math.min(1,eta/.88);
          const fall=1.12+12*arc*arc;
          place('ball',x,base+fall,-z,1,0,arc*2,arc*3);
          place('shade',x,base+.028,-z,2.4-arc);
        }
      }else if(item.kind==='plow'){
        place('plow',x,0,-z);
        place('shade',x,.023,-z-1,3.32);
        place('light',x,2.68,-z-1.61,reduced?1.4:1.49+.59*Math.sin(t*9));
        for(const s of [-1,1])place('light',x+s*.756,1.17,-z+.08,1.21);
      }else if(item.kind==='ball'){
        place('ball',x,1.12+.035*Math.sin(z),-z,1,0,.08,z*-.79);
        place('shade',x,.02,-z,2.7);
      }else if(item.kind==='star'){
        let y=item.y+.09*Math.sin(t*4+item.at);
        if (run.magnet>0 || rush) {
          const pull=Math.max(0,Math.min(1,(8-z)/7));
          x+=(run.x*lane-x)*pull*pull;
          y+=(run.height+.82-y)*pull*pull;
        }
        place('star',x,y,-z,1,Math.sin(t*3+item.at*.28)*.92,.11*Math.sin(t*4));
        place('light',x,y,-z-.15,1.85);
        place('shade',x,.012,-z,1.08);
      }else {
        place(item.kind,x,0,-z);
        place('shade',x,.012,-z,2.9);
      }
    }

    const sway=reduced?0:run.lean*(1-brake);
    const riderX=run.x*lane*(1-ease(run.caught,0,.59));
    const hop=reduced?0:Math.sin(ease(run.caught,1.46,2.04)*Math.PI);
    const height=run.height*(1-brake)+.27*hop;
    const bump=reduced?0:.021*Math.sin(d*2)*(1-brake);
    const duck=run.crouch*(1-brake);
    const tilt=!close&&run.immune>1.28&&!reduced ? Math.sin((run.immune-1.28)*31)*.18 : 0;
    const u=flight?(d-flight.at)/flight.length:0;
    const twist=reduced?0:TAU*mix(run.spin,Math.round(run.spin),brake);
    // Rotate around the rider's centre of mass, keeping the runners clear.
    const flip=reduced?0:TAU*mix(run.flip,Math.round(run.flip),brake);
    const rise=run.level;
    sled.position.set(riderX,rise+height+bump+.97*(1-Math.cos(flip)),-.97*Math.sin(flip));
    sled.rotation.set(flip+(flight ? .19*(1-2*u):height*.057),-sway*.20+twist,-sway*.15+tilt);
    const paint=run.paint??(run.gold?4:0);
    trim.visible=paint!==0;
    deck.material=finishes[paint]||lit;
    bubble.visible=band.visible=run.shield&&!rush;
    band.rotation.x=.32*Math.sin(t*3);
    band.rotation.y=.18*Math.sin(t*2);
    sledShadow.position.set(riderX,.04+(way&&d>=way.start?rise:0),0);
    sledShadow.scale.set(2.36+height*.35,1,3.21);
    sledShadow.material.opacity=Math.max(.12,.84-height*.21);
    root.position.y=.365+.875*(1-duck*.66);
    root.scale.set(.365,.365*(1-duck*.66),.365);
    const glance=run.hearts?face*ease(t,.17,.63):ease(run.caught,.84,1.59);
    pip.draw(t,-sway*.9+glance,.06-.64*glance,-sway-.38*glance,.34,
      Math.min(1,height)+face*.65+hop,Math.PI+.28*glance,day,glance,-glance,true);
    ring.visible=halo.visible=rush;
    ring.rotation.y=t*3;
    ring.rotation.z=t;
    if(!reduced && !close && run.intro<=0){
      for(let j=0;j<64;j++){
        const u=(j*.127+t*1.9)%1, s=j%2?1:-1;
        const x=riderX+s*(.44+u*(.54+.33*Math.sin(j*24.6)));
        if(height<.1 || rush || flight || run.gold)place(rush||paint===4||flight?'sparks':'dust',x,rise+height+.1+Math.sin(u*Math.PI)*(.27+.16*Math.sin(j)),.58+u*2,
          rush||paint===4||flight ? .19*(1-u):1.58*(1-u),j+t);
      }
      for(const p of fx){
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=12*dt;p.life-=dt;
        if(p.life>0)place('sparks',p.x,p.y,p.z,p.life*.5,t*4,p.vy);
      }
      fx=fx.filter(p=>p.life>0);
    }
    if(close && !reduced){
      // Powder sprays away from both brass runners as the sleigh skids.
      const spray=run.hearts?ease(t,.06,.99):ease(run.caught,.69,1.96);
      for(let j=0;j<76 && spray>0 && spray<1;j++){
        const u=spray*1.68-(j*.357%1)*.68;
        if(u<0 || u>1)continue;
        place('dust',santa.position.x+(j%2?1:-1)*(.8+u*(.64+.74*Math.sin(j)**2)),
          rise+.095+4*u*(1-u)*(.2+.66*(j*.247%1)),santa.position.z-(j*.61%1)*2+u*1.3,
          2.8*(1-u));
      }
    }
    for(const mesh of batchList)mesh.instanceMatrix.needsUpdate=true;

    const follow=ratio<.8?.64:.28;
    camX+=(riderX*follow-camX)*(1-Math.exp(-dt*9));
    aim(face,rise,height,reduced);
    const fov=55+(!reduced?(rush?6:flight?4:0):0);
    cam.fov+=(fov-cam.fov)*(1-Math.exp(-dt*5));
    cam.updateProjectionMatrix();
    santa.visible=face>.24;
    renderer.render(scene,cam);
    if(!close)drawMirror(run);
  }
  return {enter,leave,resize,draw,burst};
}
