// Distance is in metres. Lane coordinates run from -1 to 1.
// The simulation is independent of WebGL and the DOM.
function createRun(emit = () => {}, random = Math.random) {
  const run = {
    distance: 0, speed: 12, hearts: 3, stars: 0, energy: 0, capacity: 15,
    rush: 0, rushTime: 5, immune: 0, intro: 2.35, time: 0,
    lane: 0, x: 0, lean: 0, height: 0, crouch: 0, objects: [],
    steer, jump, duck, step
  };
  let bufferedJump = 0, jumpTime = 0, duckTime = 0, next = 46, row = 0, route = 0;
  const lanes = [-1, 0, 1];
  const add = (kind, lane, at, y = 0) => run.objects.push({kind, lane, at, y});
  const pick = list => list[Math.floor(random() * list.length)];

  // The opening teaches each action. Every later row has a clear lane
  // or one shared move, with a trail of stars marking the route.
  function generate() {
    while (next < run.distance + 102) {
      const gap = Math.max(31, 35 - row * .27) + Math.floor(random() * 3);
      const kind = row < 4 ? ['log', 'gate', 'gift', 'gift'][row]
        : pick(['log', 'gift', 'gate', 'gift', 'mixed']);
      const previous = route;
      if (kind === 'gift' || kind === 'mixed') {
        route = row === 2 ? -1 : row === 3 ? 0 : pick(lanes.filter(x => x !== previous));
        const blocked = lanes.filter(x => x !== route);
        add('gift', blocked[0], next);
        add(kind === 'mixed' ? pick(['gate','log']) : 'gift', blocked[1], next);
      } else {
        lanes.forEach(lane => add(kind, lane, next));
      }
      const count = row === 0 ? 7 : 4;
      for (let i = count; i >= 0; i--) {
        const back = i * 4.6;
        const y = kind === 'log' ? .82 + 1.55 * Math.max(0, 1 - (back / 7) ** 2)
                                 : kind === 'gate' && back < 6 ? .46 : .86;
        add('star', route, next - back, y);
      }
      next += gap;
      row++;
    }
  }

  function steer(lane) {
    run.lane = Math.max(-1, Math.min(1, lane));
  }
  function jump() {
    if (jumpTime > 0 || run.intro > .15) {
      if (jumpTime < .24) bufferedJump = .25;
      return;
    }
    jumpTime = .92;
    duckTime = 0;
    emit('jump');
  }
  function duck() {
    if (run.intro > .15) return;
    bufferedJump = 0;
    jumpTime = 0;
    duckTime = .87;
    emit('duck');
  }

  function collect(item) {
    item.gone = true;
    run.stars++;
    emit('star', item);
    if (run.rush <= 0 && ++run.energy === run.capacity) {
      run.rush = run.rushTime;
      run.energy = 0;
      emit('rush');
    }
  }
  function check(item) {
    const ahead = item.at - run.distance;
    if (item.gone || ahead > 1.15 || ahead < -1.15) return;
    const side = Math.abs(run.x - item.lane);
    if (item.kind === 'star') {
      if (run.rush > 0 || (side < .51 && Math.abs(item.y - (.78 + run.height)) < 1.12)) collect(item);
      return;
    }
    if (ahead > .52 || ahead < -.52 || side >= .52) return;
    if (run.rush > 0) {
      item.gone = true;
      emit('smash', item);
      return;
    }
    if (run.immune > 0 || (item.kind === 'log' && run.height >= .66)
      || (item.kind === 'gate' && duckTime > 0)) return;
    run.hearts--;
    run.immune = 1.8;
    item.gone = true;
    emit('hit', item);
  }

  function step(dt) {
    if (!run.hearts) return;
    run.time += dt;
    run.intro = Math.max(0, run.intro - dt);
    const dx = run.lane - run.x;
    run.x += Math.sign(dx) * Math.min(Math.abs(dx), 6.5 * dt);
    run.lean += (Math.max(-1, Math.min(1, dx * 3)) - run.lean) * (1 - Math.exp(-dt * 14));
    if (run.intro > 0) return;
    run.immune = Math.max(0, run.immune - dt);
    if (run.rush > 0 && run.rush <= dt) run.immune = .86;
    run.rush = Math.max(0, run.rush - dt);
    const cruise = Math.min(24, 12 + run.distance * .011);
    run.speed += ((run.rush > 0 ? cruise * 1.38 : cruise) - run.speed) * (1 - Math.exp(-dt * 4));
    run.distance += run.speed * dt;
    jumpTime = Math.max(0, jumpTime - dt);
    if (bufferedJump > 0 && !jumpTime) {
      bufferedJump = 0;
      jump();
    }
    bufferedJump = Math.max(0, bufferedJump - dt);
    duckTime = Math.max(0, duckTime - dt);
    const u = jumpTime / .92;
    const oldHeight = run.height;
    run.height = 7.6 * u * (1 - u);
    if (oldHeight > 0 && !jumpTime) emit('land');
    run.crouch += ((duckTime > 0 ? 1 : 0) - run.crouch) * (1 - Math.exp(-dt * 24));
    for (const item of run.objects) check(item);
    run.objects = run.objects.filter(o => o.at > run.distance - 9 && !o.gone);
    generate();
  }
  generate();
  return run;
}
