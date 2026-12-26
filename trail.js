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
  function place(name,x,y,z,scale=1,rot=0,roll=0) {
    const mesh = batches[name];
    temp.position.set(x,y,z);
    temp.rotation.set(0,rot,roll);
    temp.scale.setScalar(scale);
    temp.updateMatrix();
    mesh.setMatrixAt(mesh.count++,temp.matrix);
  }
  batch('fir', 125, model((box, ball, put) => {
    box(bark,0,.62,0,.42,1.3,.42);
    for (let i=0;i<4;i++) {
      const r=1.68-i*.297, y=1.48+i*1.09, h=2.35-i*.12;
      put(new T.ConeGeometry(r,h,10),pine,0,y,0);
      put(new T.ConeGeometry(r*.99,h*.95,10),i%2 ? snow : 0xdceeff,0,y+.29,0);
    }
  }));
  batch('lights', 35, model((box, ball) => {
    for(let i=0;i<22;i++){
      const a=i*1.89, r=1.59-i*.048;
      ball([0xffbc2b,0xff5260,0xffed97,0x54fff3][i%4], Math.sin(a)*r,.7+i*.19,Math.cos(a)*r,.095);
    }
  }),bright);
  batch('house', 16, model((box,ball) => {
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
  batch('post', 70, model((box,ball) => {
    box(snow,0,.53,0,.19,1.26,.19);
    for(let i=0;i<3;i++)box(red,0,i*.36+.18,0,.20,.19,.20);
    ball(gold,0,1.24,0,.156);
  }));
  batch('lamp', 28, model((box,ball,put) => {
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
  batch('gift', 16, model((box, ball,put) => {
    for(const [w,y,h,c] of [[2.15,.56,1.12,red],[1.72,1.71,1.18,0x007a7d]]){
      box(c,0,y,0,w,h,1.58);
      box(c,0,y+h*.36,0,w+.12,.245,1.68);
      box(gold,0,y,0,.32,h+.035,1.71);
      box(gold,0,y-.072,0,w+.035,.22,1.65);
    }
    for(const s of [-1,1])put(new T.TorusGeometry(.27,.085,6,12),gold,.245*s,2.51,0,0,s*.35);
    ball(gold,0,2.39,0,.195);
  }));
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
  const road=new T.PlaneGeometry(lane*3,116,1,116);
  road.rotateX(-Math.PI/2);
  const piste=new T.Mesh(road,new T.MeshBasicMaterial({map:ice}));
  piste.position.z=-42;
  piste.frustumCulled=false;
  scene.add(piste);
  const ground=new T.Mesh(new T.PlaneGeometry(215,120), new T.MeshBasicMaterial({color:0xb8d6f3}));
  ground.rotation.x=-Math.PI/2;ground.position.set(0,-.036,-42);scene.add(ground);

  const blur=texture(128,128,c=>{
    const g=c.createRadialGradient(64,64,0,64,64,64);
    g.addColorStop(0,'#fff');g.addColorStop(.35,'#ffffff9f');g.addColorStop(1,'#ffffff00');
    c.fillStyle=g;c.fillRect(0,0,128,128);
  });
  const translucent = (color,opacity) => new T.MeshBasicMaterial({map:blur,color,opacity,transparent:true,depthWrite:false});
  const blob=new T.PlaneGeometry(1,1);blob.rotateX(-Math.PI/2);
  batch('shade',165,blob,translucent(0x476aa7,.49));
  batch('light',80,new T.PlaneGeometry(1,1),translucent(0xffc756,.52));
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
  sled.add(new T.Mesh(wood,lit));scene.add(sled);
  const halo = new T.Mesh(new T.SphereGeometry(1.48,28,20),translucent(0xffcd28,.23));
  halo.material.map=null;
  halo.position.y=1.16;
  const ring=new T.Mesh(new T.TorusGeometry(1.39,.026,8,42),new T.MeshBasicMaterial({color:0xffde43}));
  ring.position.y=1.17;ring.rotation.x=.25;
  sled.add(halo,ring);
  const flakes=new T.SphereGeometry(.041,5,4);
  batch('dust',100,flakes,new T.MeshBasicMaterial({color:0xffffff}));
  const sparks=model((box,ball,put)=>put(new T.ExtrudeGeometry(starShape,{depth:.08,bevelEnabled:false}),0xffcf27,0,0,0));
  batch('sparks',160,sparks,bright);

  let width,height,day,camScale,camX=0,ratio,fx=[],introScale=1;
  function resize(w,h,light){
    width=w;height=h;day=light;
    const dpr=Math.min(1.65,devicePixelRatio,Math.sqrt(2350000/(w*h)));
    renderer.setSize(Math.round(w*dpr),Math.round(h*dpr),false);
    canvas.style.transform='none';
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
    fx=[];camX=0;
    sled.add(root);
    root.position.set(0,1.245,0);
  }
  function leave(){
    pip.restore();
    fx=[];
  }
  function burst(run,event){
    const count=event==='rush'?34:event==='star'?7:18;
    for(let i=0;i<count;i++) {
      const a=Math.random()*TAU, speed=2+Math.random()*4;
      fx.push({x:run.x*lane,y:run.height+.64,z:.18,vx:speed*Math.cos(a),
        vy:Math.random()*6+1,vz:speed*Math.sin(a),life:.33+Math.random()*.42});
    }
  }

  function draw(run,dt,reduced){
    for(const mesh of Object.values(batches))mesh.count=0;
    const d=run.distance, t=run.time, rush=run.rush>0;
    const curve=z=>reduced ? 0 : (Math.sin(z/31)*4.5 + Math.sin(z/57)*4.9);
    const bend=z=>curve(z+d)-curve(d);
    const pos=road.attributes.position,uv=road.attributes.uv;
    for(let j=0;j<pos.count;j++){
      const z=42-pos.getZ(j);
      pos.setX(j,bend(z)+(j%2?1:-1)*lane*1.5);
      uv.setY(j,(d+z)/9);
    }
    pos.needsUpdate=true;uv.needsUpdate=true;
    // Rows wrap behind the camera. Every obstacle uses the same bend as its lane.
    for(let j=-3;j<22;j++){
      const k=Math.floor(d/4)+j,z=k*4-d,b=bend(z);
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
        if(n%5===0){
          place('house',b+s*9.1,0,-z,1.15,-s*.63);
        }else if((n+1)%5!==0){
          tree(b+s*(6.75+.85*a),z,.97+a*.36,n%2===0);
        }
        tree(b+s*(14+3*a),z+1.3,1.56+.45*a,false);
        if(k%2===0)tree(b+s*(21.5+2*a),z,2.2+.66*a,false);
      }
    }

    for(const item of run.objects){
      const z=item.at-d;
      if(z > 84 || z < -.73)continue;
      const x=bend(z)+lane*item.lane;
      if(item.kind==='star'){
        const y=item.y+.09*Math.sin(t*4+item.at);
        place('star',x,y,-z,1,Math.sin(t*3+item.at*.28)*.92,.11*Math.sin(t*4));
        place('light',x,y,-z-.15,1.85);
        place('shade',x,.012,-z,1.08);
      }else {
        place(item.kind,x,0,-z);
        place('shade',x,.012,-z,2.9);
      }
    }

    const startTurn=Math.min(1,Math.max(0,(run.intro-.16)/1.25));
    const face=startTurn*startTurn*(3-2*startTurn);
    const sway=reduced?0:run.lean;
    const riderX=run.x*lane;
    const height=run.height;
    const bump=reduced ? 0 : .021*Math.sin(d*2);
    const duck=run.crouch;
    const tilt=run.immune>1.28&&!reduced ? Math.sin((run.immune-1.28)*31)*.18 : 0;
    sled.position.set(riderX,height+bump,0);
    sled.rotation.set(height*.057,-sway*.20,-sway*.15+tilt);
    sledShadow.position.set(riderX,.035,0);
    sledShadow.scale.set(2.36+height*.35,1,3.21);
    sledShadow.material.opacity=.84-height*.28;
    root.position.y=.365+.875*(1-duck*.66);
    root.scale.set(.365,.365*(1-duck*.66),.365);
    pip.draw(t,-sway*.9,.06,-sway,.34,Math.min(1,height)+face*.65, Math.PI*(1-face),day,0,0,true);
    ring.visible=halo.visible=rush;
    ring.rotation.y=t*3;
    ring.rotation.z=t;
    if(!reduced && run.intro<=0){
      for(let j=0;j<64;j++){
        const u=(j*.127+t*1.9)%1, s=j%2?1:-1;
        const x=riderX+s*(.44+u*(.54+.33*Math.sin(j*24.6)));
        if(height<.1 || rush)place(rush?'sparks':'dust',x,height+.1+Math.sin(u*Math.PI)*(.27+.16*Math.sin(j)),.58+u*2,
          rush?.21*(1-u):1.58*(1-u),j+t);
      }
      for(const p of fx){
        p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vy-=12*dt;p.life-=dt;
        if(p.life>0)place('sparks',p.x,p.y,p.z,p.life*.5,t*4,p.vy);
      }
      fx=fx.filter(p=>p.life>0);
    }
    for(const mesh of Object.values(batches))mesh.instanceMatrix.needsUpdate=true;

    const follow=ratio<.8?.64:.28;
    camX+=(riderX*follow-camX)*(1-Math.exp(-dt*9));
    introScale=1-face*.21;
    const dist=camScale*introScale;
    cam.position.set(camX,(3.95+.21*height)*dist,6.4*dist);
    cam.rotation.set(-.218-.032*face,0,0);
    const fov=55+(rush&&!reduced?6:0);
    cam.fov+=(fov-cam.fov)*(1-Math.exp(-dt*5));
    cam.updateProjectionMatrix();
    renderer.render(scene,cam);
  }
  return {enter,leave,resize,draw,burst};
}
