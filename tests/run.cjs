const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../run.js'),'utf8');
const createRun = vm.runInNewContext(source + '\ncreateRun');
let seed = 1;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;
const dt = 1/120;
function advance(game,seconds) {
  for(let i=0;i<seconds*120;i++)game.step(dt);
}

// Left alone, Pip flies through the first ring, takes three hits and stops.
const stopped = createRun(()=>{},random);
advance(stopped,30);
assert.equal(stopped.hearts,0);
assert.equal(stopped.rings,1);
const finish=stopped.distance;
advance(stopped,1);
assert.equal(stopped.distance,finish);

// An aerial tap must only score once, on landing. Missing a hoop is safe.
const trick=createRun(()=>{},random);
advance(trick,3.5);
assert.ok(trick.flight);
trick.jump();
trick.jump();
trick.steer(1);
assert.equal(trick.tricks,0);
advance(trick,1.6);
assert.equal(trick.tricks,1);
assert.equal(trick.rings,0);
assert.equal(trick.hearts,3);

// At the power fork the player must actually enter the chosen lane.
for(const lane of [-1,0,1]) {
  const game=createRun(()=>{},random);
  while(game.distance<41)game.step(dt);
  game.jump();
  while(game.distance<51)game.step(dt);
  game.steer(lane);
  while(game.distance<66)game.step(dt);
  assert.equal(game.shield,lane===-1);
  assert.equal(game.magnet>0,lane===1);
  game.steer(0);
  while(game.distance<103)game.step(dt);
  assert.equal(game.shield,false);
  assert.equal(game.hearts,lane===-1?3:2);
  if(lane===0)assert.equal(game.streak,0);
}

// Drive marked routes at increasing speeds with varied reaction times.
// Move a single lane per input, with a delay before the second swipe.
for(let attempt=0;attempt<12;attempt++) {
  const events={};
  const game=createRun(name=>{events[name]=(events[name]||0)+1},random);
  let acted=-1, reaction=.12+random()*.4, steerAfter=0;
  let lastPoints=0;
  for(let i=0;i<120*120;i++) {
    const ahead=game.rows[0];
    assert.ok(ahead);
    const time=(ahead.at-game.distance)/game.speed;
    const cue=['gate','log'].includes(ahead.kind) ? .82 : ahead.kind==='ball' ? .9 : 1.04;
    if (game.flight) {
      game.steer(game.flight.end);
      if(!game.spin && game.distance-game.flight.at>2)game.jump();
    } else if (time>0 && time<cue-reaction && game.time>=steerAfter && ahead.at!==acted) {
      if(ahead.kind==='log')game.jump();
      else if(ahead.kind==='gate')game.duck();
      else if(ahead.kind!=='fork' && game.lane!==ahead.lane){
        game.steer(game.lane+Math.sign(ahead.lane-game.lane));
        steerAfter=game.time+.15;
        if(game.lane!==ahead.lane)continue;
      }
      acted=ahead.at;
      reaction=.12+random()*.4;
    }
    game.step(dt);
    assert.equal(game.hearts,3,'Hit at '+game.distance+' m near '+ahead.kind);
    assert.ok(game.points>=lastPoints);
    lastPoints=game.points;
  }
  assert.ok(game.distance>2000);
  assert.equal(game.multiplier,5);
  assert.equal(events.unlock,1);
  assert.ok(game.gold && game.rings>=3 && events.zone>=8 && game.tricks>=3);
  assert.ok(events.rush && events.star && events.smash && events.jump && events.duck);
}
const replay=createRun(()=>{},random,true);
assert.ok(replay.gold && !replay.points && !replay.magnet && !replay.shield);
console.log('Passed 12 high-speed courses, flight, trick, power, scoring and replay checks.');
