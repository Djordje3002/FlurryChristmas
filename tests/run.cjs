const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const source = fs.readFileSync(require.resolve('../run.js'),'utf8');
const createRun = vm.runInNewContext(source + '\ncreateRun');
let seed = 1;
const random = () => (seed = seed * 16807 % 2147483647) / 2147483647;

function advance(run, seconds) {
  for(let i=0; i<seconds*120; i++) run.step(1/120);
}

// Missing three obstacles ends the run. No more points accumulate.
const stopped = createRun(()=>{},random);
advance(stopped,30);
assert.equal(stopped.hearts,0);
const finish = stopped.distance;
advance(stopped,1);
assert.equal(stopped.distance,finish);

// Follow marked routes over many bends at all speeds. Reaction delay
// after the jumping/ducking prompt varies from 0.12 to 0.52 seconds.
for(let attempt=0; attempt<12; attempt++) {
  const events = {};
  const game = createRun(name=>{events[name]=(events[name]||0)+1},random);
  let last = -1;
  let reaction = .12+random()*.40;
  for(let i=0; i<120*105; i++){
    const ahead = game.objects.find(o=>o.kind!=='star' && o.at>game.distance);
    assert.ok(ahead);
    const time = (ahead.at-game.distance)/game.speed;
    const cueTime = ahead.kind==='gift' ? 1.04 : .82;
    if (ahead.at!==last && time<cueTime-reaction) {
      if(ahead.kind==='log') game.jump();
      if(ahead.kind==='gate') game.duck();
      if(ahead.kind==='gift'){
        const safe = game.objects.find(o=>o.kind==='star'&&o.at===ahead.at);
        assert.ok(safe);
        game.steer(safe.lane);
      }
      last=ahead.at;
      reaction=.12+random()*.40;
    }
    game.step(1/120);
    assert.equal(game.hearts,3,'Collision at '+game.distance+'m with '+ahead.kind);
  }
  assert.ok(game.distance>1750);
  assert.ok(events.rush && events.star && events.smash && events.jump && events.duck);
}
console.log('Passed 12 high-speed courses, Star rush and game over.');
