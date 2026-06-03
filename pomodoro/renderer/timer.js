/**
 * Pomodoro Timer Core
 * State machine: IDLE → WORKING → BREAK → IDLE
 */

const Timer = {
  // State
  state: 'IDLE',        // 'IDLE' | 'WORKING' | 'BREAK'
  mode: 'WORK',          // 'WORK' | 'SHORT_BREAK' | 'LONG_BREAK'

  // Durations in seconds
  workDuration: 25 * 60,
  shortBreakDuration: 5 * 60,
  longBreakDuration: 15 * 60,
  longBreakInterval: 4,

  // Current timer
  remaining: 25 * 60,
  totalDuration: 25 * 60,
  intervalId: null,

  // Session tracking
  completedPomodoros: 0,
  activeTaskId: null,

  // Callbacks (set by app.js)
  onTick: null,
  onStateChange: null,
  onComplete: null,
};

Timer.init = function(settings) {
  Timer.workDuration = settings.workDuration * 60;
  Timer.shortBreakDuration = settings.shortBreak * 60;
  Timer.longBreakDuration = settings.longBreak * 60;
  Timer.longBreakInterval = settings.longBreakInterval;
  Timer.remaining = Timer.workDuration;
  Timer.totalDuration = Timer.workDuration;
  Timer.state = 'IDLE';
  Timer.mode = 'WORK';
  Timer.stop();
  Timer.updateDisplay();
};

Timer.start = function() {
  if (Timer.state === 'WORKING' || Timer.state === 'BREAK') return;

  if (Timer.state === 'PAUSED') {
    Timer.state = Timer.mode === 'WORK' ? 'WORKING' : 'BREAK';
  } else {
    Timer.state = 'WORKING';
    Timer.mode = 'WORK';
  }

  Timer.tick();
  Timer.intervalId = setInterval(() => Timer.tick(), 1000);
  Timer.emitStateChange();
};

Timer.pause = function() {
  if (Timer.state !== 'WORKING' && Timer.state !== 'BREAK') return;
  Timer.stop();
  Timer.state = 'PAUSED';
  Timer.emitStateChange();
};

Timer.reset = function() {
  Timer.stop();
  Timer.remaining = Timer.workDuration;
  Timer.totalDuration = Timer.workDuration;
  Timer.state = 'IDLE';
  Timer.mode = 'WORK';
  Timer.emitStateChange();
  Timer.updateDisplay();
};

Timer.stop = function() {
  if (Timer.intervalId) {
    clearInterval(Timer.intervalId);
    Timer.intervalId = null;
  }
};

Timer.tick = function() {
  if (Timer.remaining <= 0) {
    Timer.stop();
    Timer.handleComplete();
    return;
  }

  Timer.remaining--;
  Timer.updateDisplay();
  if (Timer.onTick) Timer.onTick(Timer.remaining);
};

Timer.handleComplete = function() {
  if (Timer.mode === 'WORK') {
    // Work session complete
    Timer.completedPomodoros++;

    // Determine next break type
    if (Timer.completedPomodoros % Timer.longBreakInterval === 0) {
      Timer.mode = 'LONG_BREAK';
      Timer.remaining = Timer.longBreakDuration;
      Timer.totalDuration = Timer.longBreakDuration;
    } else {
      Timer.mode = 'SHORT_BREAK';
      Timer.remaining = Timer.shortBreakDuration;
      Timer.totalDuration = Timer.shortBreakDuration;
    }
    Timer.state = 'BREAK';
  } else {
    // Break complete
    Timer.mode = 'WORK';
    Timer.remaining = Timer.workDuration;
    Timer.totalDuration = Timer.workDuration;
    Timer.state = 'WORKING';
  }

  Timer.updateDisplay();
  Timer.emitStateChange();

  // Resume ticking
  Timer.intervalId = setInterval(() => Timer.tick(), 1000);

  // Notify completion
  if (Timer.onComplete) Timer.onComplete(Timer.mode);
};

Timer.updateDisplay = function() {
  const mins = Math.floor(Timer.remaining / 60);
  const secs = Timer.remaining % 60;

  document.getElementById('timer-minutes').textContent = String(mins).padStart(2, '0');
  document.getElementById('timer-seconds').textContent = String(secs).padStart(2, '0');

  // Progress ring
  const progress = 1 - (Timer.remaining / Timer.totalDuration);
  const circumference = 534.07; // 2 * PI * 85
  const offset = circumference * (1 - progress);
  document.getElementById('ring-progress').style.strokeDashoffset = offset;

  // Ring color based on mode
  const ring = document.getElementById('ring-progress');
  ring.style.stroke = Timer.mode === 'WORK' ? 'var(--primary)' : 'var(--accent-green)';

  // Status text
  const statusEl = document.getElementById('timer-status');
  const statusTexts = {
    'IDLE': '准备开始',
    'PAUSED': '已暂停',
    'WORKING': '🍅 专注工作中',
    'BREAK': Timer.mode === 'LONG_BREAK' ? '☕ 长休息中' : '☕ 休息一下'
  };
  statusEl.textContent = statusTexts[Timer.state] || '';

  // Session count
  document.getElementById('session-count').textContent = `🍅 ${Timer.completedPomodoros}`;

  // Buttons
  document.getElementById('btn-start').classList.toggle('hidden', Timer.state === 'WORKING' || Timer.state === 'BREAK');
  document.getElementById('btn-pause').classList.toggle('hidden', Timer.state !== 'WORKING' && Timer.state !== 'BREAK');
};

Timer.emitStateChange = function() {
  Timer.updateDisplay();
  if (Timer.onStateChange) Timer.onStateChange(Timer.state, Timer.mode);
};

Timer.getRemaining = function() {
  return Timer.remaining;
};

Timer.getState = function() {
  return { state: Timer.state, mode: Timer.mode, completedPomodoros: Timer.completedPomodoros };
};
