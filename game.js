'use strict';
function installGame({pip, stage, canvas, fx, motion, coarse, day, onReturn}) {
  const $ = id => document.getElementById(id);
  const world = $('world'), ui = $('race'), menu = $('break');
  const bestKey = 'flurry.starfall.best';
  let run, trail, best = 0, paused = false, pointer = null, previousCue = '';
  try { best = Math.max(0, Number(localStorage.getItem(bestKey)) || 0) } catch {}
  const prompts = {
    jump: ['↑  Jump!', 'Swipe up or tap'],
    duck: ['↓  Duck!', 'Swipe down'],
    dodge: ['Switch lanes!', 'Swipe left or right']
  };
  function showMenu() {
    if (!run || paused) return;
    pointer = null;
    paused = true;
    const over = run.hearts === 0, score = Math.floor(run.distance);
    const record = score > best;
    if (record) {
      best = score;
      try { localStorage.setItem(bestKey, String(best)) } catch {}
    }
    $('resultTitle').textContent = over ? 'Run complete!' : 'Paused';
    $('again').textContent = over ? 'Play again' : 'Resume';
    $('score').textContent = score + ' m';
    $('haul').textContent = run.stars;
    $('best').textContent = best + ' m';
    $('record').textContent = record ? 'New distance record!' : 'Collect 15 stars to power through obstacles.';
    $('controls').textContent = coarse.matches
      ? 'Swipe sideways to steer, up to jump and down to duck. Dodge the gift stacks.'
      : 'Use ← → to steer, ↑ or Space to jump and ↓ to duck. Dodge the gift stacks.';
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
  function event(name) {
    if (name==='hit') {
      $('hit').classList.remove('flash');
      void $('hit').offsetWidth;
      $('hit').classList.add('flash');
    }
    if (['hit','star','rush','smash'].includes(name) && !motion.matches) trail.burst(run,name);
    fx(['star','jump','rush'].includes(name) ? 'pop' : 'snow');
  }
  function start() {
    if (!trail) trail = makeTrail(pip,stage,canvas);
    world.classList.add('racing');
    ui.hidden=false;
    run=createRun(event);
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
    if (text===previousCue) return;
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
    } else if(r.rush>0) {
      cue('Star rush!', 'Smash through anything');
    } else if(r.immune>1.2) {
      cue('Ouch!', '');
    } else {
      const obstacle=r.objects.find(o=>o.kind!=='star' && o.at>r.distance && o.at-r.distance<r.speed*(o.kind==='gift'?1.04:.82));
      if (obstacle) {
        const key={log:'jump',gate:'duck',gift:'dodge'}[obstacle.kind];
        let [title,help]=prompts[key];
        const keyboard={jump:'Space or ↑',duck:'Press ↓',dodge:'Use ← or →'};
        if (key==='dodge') {
          const safe=[-1,0,1].find(lane=>!r.objects.some(o=>
            o.at===obstacle.at && o.lane===lane && o.kind!=='star'));
          if (safe===r.lane) {
            cue('Stay here!', '');
            return;
          }
          if (safe!==undefined) {
            const left=safe<r.lane;
            title=left?'← Go left!':'Go right! →';
            help=left?'Swipe left':'Swipe right';
            keyboard.dodge=left?'Press ←':'Press →';
          }
        }
        cue(title,r.distance<125?(touch?help:keyboard[key]):'');
      } else if (r.distance<26) {
        cue('Go!', 'Collect 15 stars for Star rush');
      } else cue('','');
    }
  }
  document.addEventListener('keydown',e=>{
    if (!run || paused || e.metaKey || e.ctrlKey || e.altKey) return;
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
