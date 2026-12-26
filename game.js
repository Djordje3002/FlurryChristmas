'use strict';
function installGame({pip, stage, canvas, fx, motion, coarse, day, onReturn}) {
  const $ = id => document.getElementById(id);
  const world = $('world'), ui = $('race'), menu = $('break');
  const bestKey = 'flurry.starfall.best';
  const scoreKey='flurry.starfall.points', goldKey='flurry.starfall.gold';
  const zones=['Snowbell Village','Crystal Pass','Peppermint Woods'];
  let high=0,gold=false,noticeUntil=0,noticePriority=0;
  let run, trail, best = 0, paused = false, pointer = null, previousCue = '';
  try { best = Math.max(0, Number(localStorage.getItem(bestKey)) || 0) } catch {}
  try {
    high=Math.max(0,Number(localStorage.getItem(scoreKey))||0);
    gold=localStorage.getItem(goldKey)==='yes';
  } catch {}
  const prompts = {
    jump: ['↑  Jump!', 'Swipe up or tap'],
    duck: ['↓  Duck!', 'Swipe down']
  };
  function showMenu() {
    if (!run || paused) return;
    pointer = null;
    paused = true;
    const over = run.hearts === 0, score = Math.floor(run.distance);
    const record = score > best;
    const highScore = run.points > high;
    if (highScore) {
      high=run.points;
      try {localStorage.setItem(scoreKey,String(high))} catch {}
    }
    if (record) {
      best = score;
      try { localStorage.setItem(bestKey, String(best)) } catch {}
    }
    $('resultTitle').textContent = over ? 'Run complete!' : 'Paused';
    $('again').textContent = over ? 'Play again' : 'Resume';
    $('score').textContent = score + ' m';
    $('haul').textContent = run.stars;
    $('best').textContent = best + ' m';
    $('record').textContent=highScore?'New high score!':record?'New distance record!':zones[run.zone];
    $('pointsResult').textContent=run.points.toLocaleString('en-US')+' pts';
    $('topResult').textContent='Best '+high.toLocaleString('en-US')+' pts';
    $('mission').textContent=(run.gold?'Golden sled unlocked':run.rings+'/3 rings for the golden sled')+
      ' · '+run.tricks+(run.tricks===1?' spin':' spins');
    $('controls').textContent = coarse.matches
      ? 'Swipe to steer, jump or duck. Tap in the air to spin. Keep a clean streak for up to 5× points.'
      : 'Steer with ← →, jump with ↑ and duck with ↓. Press Space in the air to spin. A clean streak earns up to 5× points.';
    menu.showModal();
    $('again').focus();
  }
  function resume() {
    menu.close();
    paused = false;
    ui.focus({preventScroll:true});
  }
  function goHome() {
    menu.close(); trail.leave();
    run = null; paused = false; pointer = null;
    ui.hidden = true;
    world.classList.remove('racing');
    onReturn();
    $('start').focus({preventScroll:true});
  }
  function resize() {
    trail.resize(world.clientWidth,world.clientHeight,day());
    if (paused) trail.draw(run,0,motion.matches);
  }
  function reward(message,duration=1.18,priority=1) {
    if (noticeUntil>run.time && priority<noticePriority) return;
    noticeUntil=run.time+duration;
    noticePriority=priority;
    $('reward').textContent=message;
  }
  function event(name) {
    switch(name) {
      case 'zone': reward(zones[run.zone],1.48,2); break;
      case 'shield': reward('Shield ready',1.1,2); break;
      case 'magnet': reward('Star magnet · 7 s',1.1,2); break;
      case 'block': reward('Shield saved you!',1.15,3); break;
      case 'ring': reward('Hoop! +'+250*run.multiplier,.82); break;
      case 'trick': reward('360° spin! +'+150*run.multiplier,1); break;
      case 'combo': reward(run.streak+' clean · '+run.multiplier+'× points',1.18); break;
      case 'unlock':
        gold=true;
        try{localStorage.setItem(goldKey,'yes')}catch{}
        reward('Golden sled unlocked!',2.4,4);
        break;
    }
    if (name==='hit') {
      $('hit').classList.remove('flash');
      void $('hit').offsetWidth;
      $('hit').classList.add('flash');
    }
    if (['hit','star','rush','smash','launch','shield','magnet','block','unlock','ring','trick'].includes(name) && !motion.matches) trail.burst(run,name);
    if (['star','jump','rush','ring','magnet','shield','trick','unlock'].includes(name)) fx('pop');
    else if (['duck','hit','land','launch','smash','block'].includes(name)) fx('snow');
  }
  function start() {
    if (!trail) trail = makeTrail(pip,stage,canvas);
    world.classList.add('racing');
    ui.hidden=false;
    run=createRun(event,Math.random,gold);
    noticeUntil=noticePriority=0;
    $('reward').textContent='';
    previousCue='';
    pointer=null;
    trail.enter(); resize();
    resume();
    syncSound();
    updateHud();
    trail.draw(run,0,motion.matches);
  }
  function syncSound(){
    const label=$('sound').getAttribute('aria-label');
    $('runSound').setAttribute('aria-label',label);
    $('runSound').title=label;
  }
  $('runSound').onclick=async()=>{await $('sound').onclick();syncSound();ui.focus()};
  $('start').hidden=false;
  $('start').onclick=start;
  $('pause').onclick=showMenu;
  $('home').onclick=goHome;
  $('again').onclick=()=>run.hearts?resume():start();
  menu.addEventListener('cancel',e=>{
    e.preventDefault();
    if (run.hearts) resume(); else goHome();
  });
  document.addEventListener('visibilitychange',()=>{if(document.hidden)showMenu()});
  window.addEventListener('blur',showMenu);

  function cue(text, help, large=false) {
    if (text===previousCue && help===$('help').textContent) return;
    previousCue=text;
    const title=$('callout');
    title.classList.remove('pop');
    title.classList.toggle('cue',!large);
    title.textContent=text;
    $('help').textContent=help;
    if (text) {
      void title.offsetWidth;
      title.classList.add('pop');
    }
  }
  function updateHud() {
    const r=run, touch=coarse.matches;
    const set=(id,value)=>{if($(id).textContent!==String(value))$(id).textContent=value};
    set('distance',Math.floor(r.distance));
    set('stars',r.stars);
    set('points',r.points.toLocaleString('en-US'));
    set('combo',r.multiplier+'×');
    set('ringCount',r.gold?'Gold':r.rings+'/3');
    set('power',[r.shield?'Shield':'',r.magnet>0?'Magnet '+Math.ceil(r.magnet)+'s':'',r.rush>0?'Rush '+Math.ceil(r.rush)+'s':''].filter(Boolean).join(' · '));
    if(r.time>=noticeUntil) set('reward','');
    ui.classList.toggle('rush',r.rush>0);
    const lives=$('lives');
    if (lives.dataset.left!==String(r.hearts)) {
      lives.dataset.left=r.hearts;
      lives.setAttribute('aria-label', r.hearts===1?'1 heart':r.hearts+' hearts');
      [...lives.children].forEach((e,i)=>e.classList.toggle('empty',i>=r.hearts));
    }
    const power=r.rush>0?r.rush/r.rushTime:r.energy/r.capacity;
    $('energy').style.transform='scaleX('+power+')';
    if(r.intro>0) {
      cue('Starfall Run',touch?'Swipe to steer, jump and duck':'← →  Steer　 ↑  Jump　 ↓  Duck',true);
      return;
    }
    const spinTip=touch?'Tap in the air to spin':'Press Space in the air to spin';
    const next=r.rows[0];
    if (r.flight) {
      const flight=r.flight;
      const beforeHoop=r.distance<flight.at+flight.length*.52;
      const direction=flight.end-r.lane;
      const prompt=!beforeHoop || !direction ? '' : direction<0?'← Ring left':'Ring right →';
      cue(prompt,r.spin>0?'':spinTip);
      return;
    }
    if(r.immune>1.2) {cue('Ouch!', '');return}
    if(next && next.at>=r.distance) {
      const seconds=(next.at-r.distance)/r.speed;
      const {kind,lane}=next;
      if(kind==='fork' && seconds<1.36) {
        cue('Pick a power', '← Shield　　Magnet →');
        return;
      }
      if(kind==='ramp' && seconds<1.32) {
        const move=lane-r.lane;
        cue(move===0?'Take off!':move<0?'← Ramp left':'Ramp right →',
          r.distance<25?'Fly through 3 rings for a golden sled':'Aim for the gold ring');
        return;
      }
      const dodge=['ball','gift','mixed'].includes(kind);
      if ((kind==='log'||kind==='gate'||dodge) && seconds<(kind==='ball'?.90:dodge?1.04:.82)
        && r.rush<seconds) {
        if(dodge) {
          const left=lane<r.lane;
          const tip=touch?(left?'Swipe left':'Swipe right'):(left?'Press ←':'Press →');
          if (lane===r.lane) cue(r.distance<180?'Stay here!':'','');
          else cue(left?'← Go left!':'Go right! →',r.distance<180?tip:'');
        } else {
          const jump=kind==='log';
          const [title,tip]=prompts[jump?'jump':'duck'];
          cue(title,r.distance<125?(touch?tip:jump?'Space or ↑':'Press ↓'):'');
        }
        return;
      }
    }
    if(r.rush>0) cue('Star rush!', 'Smash through anything');
    else cue('', '');
  }
  document.addEventListener('keydown',e=>{
    if (!run || e.metaKey || e.ctrlKey || e.altKey) return;
    if (paused) {
      if (run.hearts && !e.repeat && e.key.toLowerCase()==='p') resume();
      return;
    }
    const key=e.key.toLowerCase();
    if (key===' ' && e.target.closest('button')) return;
    if (!['arrowleft','arrowright','arrowdown','arrowup',' ','w','a','s','d','p','escape'].includes(key)) return;
    e.preventDefault();
    if (e.repeat) return;
    if(key==='escape' || key==='p') showMenu();
    else if (key==='arrowleft' || key==='a') run.steer(run.lane-1);
    else if (key==='arrowright' || key==='d') run.steer(run.lane+1);
    else if (key==='arrowdown' || key==='s') run.duck();
    else run.jump();
  });
  ui.addEventListener('pointerdown',e=>{
    if (!run || paused || !e.isPrimary || e.target.closest('button')) return;
    if (e.button===2) {run.duck();return}
    if (e.button!==0) return;
    ui.setPointerCapture(e.pointerId);
    pointer={x:e.clientX,y:e.clientY,id:e.pointerId};
  });
  ui.addEventListener('pointermove',e=>{
    if (!run || paused || !e.isPrimary || e.target.closest('button')) return;
    if (!pointer) {
      if (e.pointerType==='mouse' && !e.buttons && e.clientY>world.clientHeight*.14) {
        const x=e.clientX/world.clientWidth;
        run.steer(x<.36?-1:x>.64?1:0);
      }
      return;
    }
    if (pointer.id!==e.pointerId) return;
    const x=e.clientX-pointer.x,y=e.clientY-pointer.y;
    if (Math.max(Math.abs(x),Math.abs(y))<22) return;
    if (Math.abs(x)>Math.abs(y)) run.steer(run.lane+Math.sign(x));
    else if (y<0) run.jump(); else run.duck();
    pointer=null;
  });
  ui.addEventListener('pointerup',e=>{
    if (run && !paused && pointer?.id===e.pointerId) run.jump();
    pointer=null;
  });
  ui.addEventListener('pointercancel',()=>{pointer=null});
  ui.addEventListener('contextmenu',e=>e.preventDefault());

  function frame(dt) {
    if(paused)return;
    // Bound the physics step so even a fast sled cannot tunnel through a gate.
    const steps=Math.ceil(dt*90);
    for(let i=0;i<steps;i++)run.step(dt/steps);
    updateHud();
    trail.draw(run,dt,motion.matches);
    if(run.hearts===0)showMenu();
  }
  return {get active(){return !!run},get paused(){return paused},frame,resize};
}
