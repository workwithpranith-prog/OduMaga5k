'use strict';
// ================= loading screen =================
// Plain text over black while a route builds: its name, a percentage and a tip. It goes the moment the route is
// ready (there used to be a shoe-lacing animation here, but it could only draw between build steps and it held the
// screen for about 2 seconds after the route was ready, so it made loading slower).
const LD = { el: $('loader'), shown: false };
const LD_TIPS = [
  'Tap fast to run fast. Slow taps, slow pace.',
  'Swipe left or right to change lanes.',
  'Uphill drains energy faster. Downhill is free speed.',
  'On NICE Road, keep left at the aid stations.',
  'Water and gels refill your energy.',
  'Share your finish and dare a friend to beat it.'
];
let ldTip = (Math.random() * LD_TIPS.length) | 0;
function loaderShow(title) {
  $('loaderTitle').textContent = title;
  $('loaderPct').textContent = '0%';
  ldTip = (ldTip + 1) % LD_TIPS.length;
  $('loaderTip').textContent = LD_TIPS[ldTip];
  LD.el.hidden = false;
  LD.shown = true;
}
const loaderProgress = t => ($('loaderPct').textContent = `${Math.round(Math.min(1, t) * 100)}%`);
function loaderHide() {
  LD.el.hidden = true;
  LD.shown = false;
}
