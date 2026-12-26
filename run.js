// Distances use metres. Lanes run from -1 to 1. Flight arcs are measured
// along the course so a speed boost never moves a hoop out of reach.
function createRun(emit = () => {}, random = Math.random, gold = false) {
  const run = {
    distance: 0, speed: 13, hearts: 3, stars: 0, energy: 0, capacity: 15,
    rush: 0, rushTime: 5, immune: 0, intro: 2.1, time: 0,
    lane: 0, x: 0, lean: 0, height: 0, crouch: 0, objects: [], rows: [],
    points: 0, streak: 0, multiplier: 1, tricks: 0, rings: 0, gold,
    magnet: 0, shield: false, flight: null, spin: 0, zone: 0,
    volleys: 0, presents: 0, flip: 0, skyway: null, level: 0, santaGap: 10, caught: 0,
    steer, jump, duck, step
  };
  let bufferedJump = 0, jumpTime = 0, duckTime = 0, next = 46, row = 0, route = 0;
  let trick = false, rotation = 0, turnDuration = 0;
  const lanes = [-1, 0, 1];
  const add = (kind, lane, at, y = 0) => run.objects.push({kind, lane, at, y});
  const pick = list => list[Math.floor(random() * list.length)];
  const award = value => { run.points += value * run.multiplier };
  function flightHeight(u) {
    return (1-u)*(.65+12.4*u);
  }
  const smooth = x => { x=Math.min(1,Math.max(0,x)); return x*x*(3-2*x) };
  function ramp(at, start, end, length) {
    run.rows.push({kind:'ramp',at,lane:start,end,length});
    add('ramp',start,at);
    add('ring',end,at+length*.52,flightHeight(.52)+1.04);
    for (const u of [.13,.29,.72,.88]) {
      add('star',u<.25?start:end,at+length*u,flightHeight(u)+.8);
    }
  }
  function fork(at) {
    run.rows.push({kind:'fork',at});
    add('shield',-1,at,1);
    add('magnet',1,at,1);
  }

  // The impact lane is fixed from the first warning. A falling snowball
  // and its target always share a collision point, even during Star rush.
  function volley(at,lane,upper=false) {
    run.rows.push({kind:'volley',at,lane,upper});
    for(const side of lanes)if(side!==lane)
      run.objects.push({kind:'drop',lane:side,at,upper});
  }
  // Each slalom step moves the safe lane by exactly one. Ramps always
  // have a landing stretch before the next mandatory action.
  function generate() {
    while (next < run.distance + 124) {
      let gap = Math.max(25,34-row*.51) + Math.floor(random()*3);
      const phase = (row-4)%10;
      const kind = row<4 ? ['log','gate','gift','plow'][row]
        : phase<2 ? 'ball'
        : phase===2 || phase===7 ? 'plow'
        : phase===3 ? 'log' : phase===4 ? 'gate'
        : phase===5 || phase===6 ? 'volley'
        : phase===8 ? pick(['log','gate']) : pick(['mixed','gate','log','gift']);
      const previous = route;
      if(kind==='volley'){
        route=previous===0?pick([-1,1]):0;
        volley(next,route);
        gap=phase===5?Math.max(22,27-Math.floor(row/10)):26;
      }else if (['gift','mixed','ball','plow'].includes(kind)) {
        route = row===2 ? -1 : row===3 ? 0
          : kind==='ball'||kind==='plow' ? (previous===0?pick([-1,1]):0)
          : pick(lanes.filter(l=>l!==previous));
        const blocked = lanes.filter(l=>l!==route);
        const solid = kind==='ball'?'ball':kind==='plow'?'plow':'crate';
        add(solid,blocked[0],next);
        add(kind==='mixed'?pick(['gate','log']):solid,blocked[1],next);
        if (kind==='ball')gap=23;
      } else {
        lanes.forEach(lane=>add(kind,lane,next));
      }
      if(kind!=='volley') run.rows.push({kind,at:next,lane:route});
      const count = row===0 || kind==='ball' ? 3 : 4;
      for (let i=count; i>=0; i--) {
        const back=i*4;
        const y=kind==='log' ? .82+1.55*Math.max(0,1-(back/7)**2)
          : kind==='gate' && back<6 ? .46 : .86;
        add('star',route,next-back,y);
      }
      if (row>0 && !['ball','volley','plow'].includes(kind)) add('present',route,next-20,.92);
      if (row===0 || (row>=4 && (phase===3 || phase===8))) {
        // A short detour. The centre stays clear for anyone who skips it.
        fork(next+17);
        gap=row===0?50:52;
      }
      if (row===3 || (row>=4 && (phase===2 || phase===7))) {
        const end=route===0?pick([-1,1]):0;
        add('present',route,next+11,.92);
        ramp(next+24,route,end,32);
        route=end;
        // 23 m from the landing to the next obstacle. The high route
        // covers the first two slalom rows and rejoins before the plows.
        gap=79;
      }
      next+=gap;
      row++;
    }
  }

  // A trick during a ramp flight opens a second track over the same
  // stretch of ground. The ice descends before the next ground-only row.
  function openSkyway() {
    const f=run.flight;
    const start=f.at+f.length;
    const end=start+(f.length===18?80:60);
    run.skyway={start,end,rise:Math.max(run.distance,f.at+f.length*.50)};
    const side=f.end===0?(run.zone===1?1:-1):f.end;
    const path=f.end===0?[0,side,0,-side]:[side,0,-side,0];
    // Only the active route gets prompts, collision rows and combo credit.
    run.rows=run.rows.filter(row=>row.at<start || row.at>=end);
    path.forEach((lane,i)=>{
      const at=start+4+i*(end-start-16)/4;
      if(i%2)volley(at+2.5,lane,true);
      for(const extra of [0,5]) run.objects.push({kind:'present',lane,at:at+extra,y:.94,upper:true});
    });
    run.rows.sort((a,b)=>a.at-b.at);
    emit('skyway');
  }
  function steer(lane) {
    if(run.intro>.4 || !run.hearts)return;
    run.lane=Math.max(-1,Math.min(1,lane));
  }
  function jump() {
    if (!run.hearts || run.intro>.15) return;
    const air=run.flight ? (run.flight.at+run.flight.length-run.distance)/run.speed : jumpTime;
    if (air>0) {
      if (air<.21 && !run.flight) bufferedJump=.23;
      else if (!trick && air>.21) {
        trick=true;
        turnDuration=Math.min(.56,air*.88);
        rotation=turnDuration;
        if (run.flight && !run.skyway) openSkyway();
        emit('spin');
      }
      return;
    }
    jumpTime=.92;
    duckTime=0;
    emit('jump');
  }
  function duck() {
    if (!run.hearts || run.intro>.15 || run.flight) return;
    bufferedJump=jumpTime=rotation=run.spin=0;
    trick=false;
    duckTime=.87;
    emit('duck');
  }
  function land() {
    if (trick) {
      run.tricks++;
      award(150);
      emit('trick');
    }
    trick=false;
    run.spin=rotation=0;
    emit('land');
  }
  function moveSled(dt) {
    const oldHeight=run.height;
    run.flip=0;
    jumpTime=Math.max(0,jumpTime-dt);
    duckTime=Math.max(0,duckTime-dt);
    run.crouch+=((duckTime>0?1:0)-run.crouch)*(1-Math.exp(-dt*24));
    if (rotation>0) {
      rotation=Math.max(0,rotation-dt);
      const turn=1-rotation/turnDuration;
      run.spin=turn*turn*(3-2*turn);
    }
    const ramp=run.rows.find(o=>o.kind==='ramp' && o.at-run.distance<=3.2 && o.at>=run.distance-.45);
    if (ramp && !run.flight && Math.abs(run.x-ramp.lane)<.52) {
      const climb=Math.min(1,1-(ramp.at-run.distance)/3.2);
      run.height=climb*.65;
      if (climb>=1) {
        run.flight=ramp;
        bufferedJump=jumpTime=duckTime=0;
        emit('launch');
      }
      return;
    }
    if (run.flight) {
      const u=Math.min(1,(run.distance-run.flight.at)/run.flight.length);
      run.height=flightHeight(u);
      run.flip=smooth((u-.04)/.92);
      if (u===1) run.flight=null;
    } else {
      const u=jumpTime/.92;
      run.height=7.6*u*(1-u);
      run.flip=jumpTime>0?smooth((1-u-.05)/.9):0;
    }
    if (oldHeight>0 && run.height===0) land();
    if (bufferedJump>0 && !jumpTime) { bufferedJump=0; jump() }
    bufferedJump=Math.max(0,bufferedJump-dt);
  }

  function collect(item) {
    item.gone=true;
    run.stars++;
    award(10);
    emit('star',item);
    if (run.rush<=0 && ++run.energy===run.capacity) {
      run.rushTime=Math.min(5,78/run.speed);
      run.rush=run.rushTime;
      run.energy=0;
      emit('rush');
    }
  }
  function collectPresent(item) {
    item.gone=true;
    run.presents++;
    run.santaGap=Math.min(13,run.santaGap+1.15);
    award(100);
    if(run.presents%5===0 && run.hearts<3) {
      run.hearts++;
      emit('heal');
    }else emit('present');
  }
  function check(item) {
    const ahead=item.at-run.distance;
    if (item.gone || ahead>1.15 || ahead< -1.15) return;
    const upper=run.skyway && item.at>=run.skyway.start && item.at<run.skyway.end;
    if (!!upper!==!!item.upper) return;
    const side=Math.abs(run.x-item.lane);
    switch (item.kind) {
      case 'present':
        if (side<.51 && run.height<1.52 && Math.abs(ahead)<.8) collectPresent(item);
        return;
      case 'star':
        if (run.rush>0 || run.magnet>0 || (side<.51 && Math.abs(item.y-(.78+run.height))<1.12)) collect(item);
        return;
      case 'ramp': return;
      case 'ring':
        if (run.flight && side<.5 && Math.abs(ahead)<.55) {
          item.gone=true;
          run.rings++;
          award(250);
          emit('ring');
          if (!run.gold && run.rings===3) {run.gold=true;emit('unlock')}
        }
        return;
      case 'shield':
      case 'magnet':
        if (side<.47 && Math.abs(ahead)<.58) {
          item.gone=true;
          if (item.kind==='shield') run.shield=true;
          else run.magnet=7;
          award(50);
          emit(item.kind);
        }
        return;
    }
    if (Math.abs(ahead)>.52 || side>=.52) return;
    if (run.rush>0) {
      item.gone=true;
      award(30);
      emit('smash',item);
      return;
    }
    if (run.immune>0 || (item.kind==='log' && run.height>=.66)
      || (item.kind==='gate' && duckTime>0)) return;
    item.gone=true;
    if (run.shield) {
      run.shield=false;
      run.immune=.86;
      emit('block');
      return;
    }
    run.hearts--;
    run.santaGap=Math.max(5.5,run.santaGap-3.35);
    run.immune=Math.max(1.1,1.8-run.distance/1450);
    run.multiplier=1;
    run.streak=0;
    emit('hit',item);
  }
  function step(dt) {
    if (!run.hearts) {
      run.caught=Math.min(2.45,run.caught+dt);
      run.santaGap=Math.max(0,run.santaGap-dt*13);
      return;
    }
    run.time+=dt;
    run.intro=Math.max(0,run.intro-dt);
    const dx=run.lane-run.x;
    run.x+=Math.sign(dx)*Math.min(Math.abs(dx),6.5*dt);
    run.lean+=(Math.max(-1,Math.min(1,dx*3))-run.lean)*(1-Math.exp(-dt*14));
    if (run.intro>0) return;
    run.immune=Math.max(0,run.immune-dt);
    run.magnet=Math.max(0,run.magnet-dt);
    if (run.rush>0 && run.rush<=dt) run.immune=.86;
    run.rush=Math.max(0,run.rush-dt);
    const cruise=Math.min(28,13+run.distance*.015);
    run.speed+=((run.rush>0?cruise*1.38:cruise)-run.speed)*(1-Math.exp(-dt*4));
    run.distance+=run.speed*dt;
    const zone=Math.floor(run.distance/240)%3;
    if (run.zone!==zone) {run.zone=zone;emit('zone')}
    moveSled(dt);
    const bridge=run.skyway;
    if(bridge) {
      const up=smooth((run.distance-bridge.rise)/(bridge.start-bridge.rise));
      run.level=3.65*up*smooth((bridge.end-run.distance)/12);
      if (run.distance>=bridge.end) {run.skyway=null;run.level=0}
    }
    run.santaGap=Math.min(13,Math.max(5.5,run.santaGap+dt*(run.rush>0?1.4:-.31)));
    for (const item of run.objects) check(item);
    while (run.rows.length && run.rows[0].at<run.distance-.55) {
      const cleared=run.rows.shift();
      if (cleared.kind==='ramp'||cleared.kind==='fork'||run.immune>0) continue;
      if(cleared.kind==='volley'){
        run.volleys++;
        award(125);
        emit('evade');
      }
      run.streak++;
      const before=run.multiplier;
      run.multiplier=Math.min(5,1+Math.floor(run.streak/3));
      award(50);
      if (before!==run.multiplier) emit('combo');
    }
    run.objects=run.objects.filter(o=>o.at>run.distance-3.5 && !o.gone);
    generate();
  }
  add('present',0,5,.94);
  add('present',0,10,.94);
  ramp(14,0,0,18);
  generate();
  return run;
}
