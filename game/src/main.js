// Tidebound boot and loop: title, play, pause and debrief screens over one
// requestAnimationFrame loop. The day clock and the tide clock run together
// — dawn gulls, noon glare, dusk amber, blue night — and the objective line
// always names the next survival job: salvage, drink, build, sail.
import { DAY_SECONDS } from './config.js';
import { buildWorld, tideLevelAt } from './world.js';
import { cookCrab, eatFood, gatherAt, newSurvivor, tickSurvivor, tryBuild } from './player.js';
import { fightSharks, spawnSharks, tickSharks } from './sharks.js';
import { drawBanner, drawWorld } from './render.js';
import { drawHud } from './hud.js';
import { createInput } from './input.js';
import { ensureAudio, playBite, playBuild, playDawn, playEat, playGather, playSail, toggleMute } from './audio.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || 7);
const shotName = params.get('shot');

function newState() {
  return {
    mode: 'title',
    elapsed: 20,
    day: 1,
    dayFraction: 0,
    isNight: false,
    nightAlpha: 0,
    tideLevel: 0,
    objective: 'Low tide — salvage, lash raft 0/3',
    world: buildWorld(seed),
    survivor: newSurvivor(),
    sharks: spawnSharks(3),
    floaters: [],
    time: 0,
    lastDawnDay: 0,
    result: null,
    shotFrozen: false,
  };
}

let state = newState();
if (shotName) applyShot(state, shotName);

function deriveClock() {
  const cycle = (state.elapsed % DAY_SECONDS) / DAY_SECONDS;
  state.dayFraction = cycle;
  state.day = 1 + Math.floor(state.elapsed / DAY_SECONDS);
  // Day runs 0.05..0.62 of the cycle; night wraps around it.
  state.isNight = cycle > 0.62 || cycle < 0.05;
  const dusk = cycle > 0.55 && cycle <= 0.68;
  const dawn = cycle >= 0.02 && cycle < 0.12;
  state.nightAlpha = state.isNight ? 1 : dusk ? (cycle - 0.55) / 0.13 : dawn ? 1 - (cycle - 0.02) / 0.1 : 0;
  state.tideLevel = tideLevelAt(state.elapsed);
  if (state.day > state.lastDawnDay && !state.isNight) {
    state.lastDawnDay = state.day;
    if (state.mode === 'play') playDawn();
  }
}

function updateObjective() {
  const s = state.survivor;
  if (s.raftStage >= 3) state.objective = 'Raft ready — press L at the raft to sail';
  else if (s.thirst < 30) state.objective = 'Parched — coconut (Q) or rain catcher';
  else if (s.hunger < 30) state.objective = 'Starving — crabs, cook (C), eat (E)';
  else if (state.tideLevel > 0.72) state.objective = 'High tide — sharks own the water';
  else if (state.isNight) state.objective = 'Night — stay by the fire, lash raft ' + s.raftStage + '/3';
  else state.objective = 'Low tide — salvage, lash raft ' + s.raftStage + '/3';
}

function endGame(won, reason) {
  state.mode = 'over';
  state.result = { won, reason };
}

function handlePlay(dt) {
  const s = state.survivor;
  const axis = input.axis();
  s.vx = axis.x;
  s.vy = axis.y;
  if (axis.x !== 0) s.facing = axis.x > 0 ? 1 : -1;

  const wantAction = input.justPressed(' ') || input.justPressed('f') || input.actionClicked();
  if (wantAction) {
    ensureAudio();
    const sharkHit = fightSharks(state.sharks, s, state.floaters);
    if (sharkHit) playGather('pool');
    else {
      const kind = gatherAt(s, state.world, state.tideLevel, state.floaters);
      if (kind && kind !== 'hit') playGather(kind);
    }
  }
  if (input.justPressed('1') && tryBuild(s, 'fire', state.floaters)) playBuild();
  if (input.justPressed('2') && tryBuild(s, 'catcher', state.floaters)) playBuild();
  if (input.justPressed('3') && tryBuild(s, 'hut', state.floaters)) playBuild();
  if (input.justPressed('4') && tryBuild(s, 'raft', state.floaters)) playBuild();
  if (input.justPressed('q') && eatFood(s, 'coconut', state.floaters)) playEat();
  if (input.justPressed('e')) {
    if (eatFood(s, 'cooked', state.floaters) || eatFood(s, 'crab', state.floaters)) playEat();
  }
  if (input.justPressed('c') && cookCrab(s, state.floaters)) playEat();
  if (input.justPressed('l')) {
    const raft = s.structures.find((st) => st.id === 'raft');
    if (s.raftStage >= 3 && raft && Math.hypot(raft.x - s.x, raft.y - s.y) < 90) {
      playSail();
      endGame(true, 'You sailed off the reef on day ' + state.day + ' with health ' + Math.ceil(s.health) + '. The storm broke behind you.');
    } else {
      state.floaters.push({ x: s.x, y: s.y - 30, text: 'Finish the raft (4) and stand by it', life: 1.3, colour: '#f2a541' });
    }
  }

  tickSurvivor(s, dt, state.tideLevel, 0);
  tickSharks(state.sharks, s, dt, state.tideLevel, state.isNight, state.floaters, playBite);
  for (const node of state.world.nodes) node.shake = Math.max(0, node.shake - dt);
  for (const f of state.floaters) { f.life -= dt; f.y -= dt * 18; }
  state.floaters = state.floaters.filter((f) => f.life > 0);

  if (s.health <= 0) endGame(false, 'The reef kept you. Hunger, thirst and sharks share one reef — eat, drink and stay out of high-tide water.');
  if (state.day > 3) endGame(false, 'Dawn on day 4: the storm took the reef and the unfinished raft with it. Lash all 3 stages sooner.');
  updateObjective();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!state.shotFrozen) state.time += dt;

  if (input.justPressed('m')) toggleMute();
  if (input.justPressed('p') && state.mode === 'play') state.mode = 'pause';
  else if (input.justPressed('p') && state.mode === 'pause') state.mode = 'play';
  if (input.justPressed('r')) { state = newState(); if (shotName) applyShot(state, shotName); }
  if (input.justPressed('enter') && state.mode === 'title') { state.mode = 'play'; ensureAudio(); }
  if (input.justPressed('enter') && state.mode === 'over') { state = newState(); state.mode = 'play'; }

  if (state.mode === 'play' && !state.shotFrozen) {
    state.elapsed += dt;
    deriveClock();
    handlePlay(dt);
  } else {
    deriveClock();
    updateObjective();
  }

  drawWorld(ctx, state);
  drawHud(ctx, state);
  if (state.mode === 'title') {
    drawBanner(ctx, 'TIDEBOUND', [
      'Shipwrecked on a tidal reef. Salvage the wreck at low tide,',
      'drink coconuts, cook crabs, lash a raft in 3 stages and sail',
      'before the day-3 storm. Reef sharks own high-tide water.',
      '',
      'WASD move · Space salvage/hook · 1-4 build · Q/E eat · C cook · L sail',
      'Press Enter to wash ashore',
    ]);
  } else if (state.mode === 'pause') {
    drawBanner(ctx, 'PAUSED', ['The tide waits for no one — but this once, it does.', 'Press P to keep surviving']);
  } else if (state.mode === 'over' && state.result) {
    drawBanner(ctx, state.result.won ? 'YOU SAILED FREE' : 'THE REEF KEPT YOU', [
      state.result.reason,
      'Days survived: ' + state.day + ' · Raft stages: ' + state.survivor.raftStage + '/3',
      'Press Enter to wash ashore again',
    ]);
  }
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
