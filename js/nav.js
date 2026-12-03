'use strict';
// ================= one Back button for every screen =================
// Always in the same place (top-left). What it does depends on what's showing:
//   route picker -> where you came from · leaderboard -> where you came from · finish -> home
// Hidden on the home screen, the loading screen, the photo viewer (which has its own close button) and during a run,
// so the run's numbers can sit in the top-left corner.
const backBtn = $('backBtn');
const showing = id => !$(id).hidden;
function backTarget() {
  if (!$('loader').hidden || !$('viewer').hidden) return null;
  if (showing('boardScreen')) return 'board';
  if (showing('routeScreen')) return 'route';
  if (showing('finishScreen')) return 'finish';
  return null;
}
backBtn.addEventListener('click', () => {
  const t = backTarget();
  if (t === 'board') closeBoard();
  else if (t === 'route') {
    $('routeScreen').hidden = true;
    $(routeFrom || 'startScreen').hidden = false;
  } else if (t === 'finish') {
    $('finishScreen').hidden = true;
    $('startScreen').hidden = false;
  }
});

// ================= Pause =================
// A small button next to Sound, shown during the countdown and the run. It stops the clock (the game loop skips
// the race update while state is 'paused') and offers Resume or Quit. Leaving the app mid-run pauses it too.
const pauseBtn = $('pauseBtn');
let pausedFrom = null;
function pauseRun() {
  if (state !== 'run' && state !== 'count') return;
  pausedFrom = state;
  state = 'paused';
  music.stop();
  $('pauseScreen').hidden = false;
  $('resumeBtn').focus();
}
function resumeRun() {
  if (state !== 'paused') return;
  state = pausedFrom;
  pausedFrom = null;
  $('pauseScreen').hidden = true;
  if (AU.on) music.start();
  pauseBtn.focus();
}
function quitRun() {
  if (state !== 'paused') return;
  markQuit();
  state = 'idle';
  pausedFrom = null;
  music.stop();
  $('pauseScreen').hidden = true;
  $('hud').hidden = $('paceBox').hidden = $('countdown').hidden = true;
  toastEl.classList.remove('show');
  openRoutes('startScreen');
}
pauseBtn.addEventListener('click', pauseRun);
$('resumeBtn').addEventListener('click', resumeRun);
$('quitBtn').addEventListener('click', quitRun);
addEventListener('keydown', e => {
  if (e.key === 'Escape' || e.key === 'p' || e.key === 'P') {
    if (state === 'paused') resumeRun();
    else pauseRun();
  }
});
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'hidden') pauseRun();
});

// called every frame from the game loop: show or hide the buttons
function navTick() {
  backBtn.hidden = !backTarget();
  const running = state === 'run' || state === 'count';
  pauseBtn.hidden = !running;
  document.body.classList.toggle('running', running || state === 'paused');
}
