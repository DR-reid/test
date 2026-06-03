/**
 * App Entry — Initializes and connects all modules
 */

// Notification sound (embedded base64 — a simple "ding" tone)
const BELL_SOUND = 'data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACAf39/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f3+Af39/gH9/f4B/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f39/f3//w==';

let audioCtx = null;

function playSound() {
  if (!Settings.soundEnabled) return;

  try {
    // Use Web Audio API for a simple beep
    if (!audioCtx) {
      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    }

    const now = audioCtx.currentTime;

    // Create a pleasant two-tone chime
    [440, 660].forEach((freq, i) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.15);

      gain.gain.setValueAtTime(0, now + i * 0.15);
      gain.gain.linearRampToValueAtTime(0.3, now + i * 0.15 + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.01, now + i * 0.15 + 0.4);

      osc.connect(gain);
      gain.connect(audioCtx.destination);

      osc.start(now + i * 0.15);
      osc.stop(now + i * 0.15 + 0.4);
    });
  } catch (e) {
    // Silently fail — sound is optional
  }
}

function showNotification(title, body) {
  if (window.pomodoroAPI) {
    window.pomodoroAPI.showNotification(title, body);
  }
}

// ===== Init =====

async function init() {
  // Load persisted data
  let settings = null;
  let tasks = [];
  let history = [];

  if (window.pomodoroAPI) {
    settings = await window.pomodoroAPI.getData('settings');
    tasks = await window.pomodoroAPI.getData('tasks');
    history = await window.pomodoroAPI.getData('history');
  }

  // Init modules
  Settings.init(settings);
  Tasks.init(tasks);
  Stats.init(history);

  Timer.init(Settings.get());

  // Timer callbacks
  Timer.onComplete = (mode) => {
    if (mode === 'WORK') {
      // Just finished a work session — starting break
      playSound();
      showNotification('🍅 番茄钟完成！', '太棒了，休息一下吧~');
      Tasks.incrementPomodoro();
      Stats.recordPomodoro(Tasks.activeTaskId);
      saveAll();
    } else {
      // Break finished — back to work
      playSound();
      showNotification('☕ 休息结束', '该开始下一个番茄啦！');
    }
  };

  // Settings change callback
  Settings.onChange = (s) => {
    saveAll();
  };

  // Tasks change callback
  Tasks.onChange = (t) => {
    saveAll();
  };

  // ===== Event Listeners =====

  // Timer controls
  document.getElementById('btn-start').onclick = () => Timer.start();
  document.getElementById('btn-pause').onclick = () => Timer.pause();
  document.getElementById('btn-reset').onclick = () => Timer.reset();

  // Add task
  const taskInput = document.getElementById('task-input');
  document.getElementById('btn-add-task').onclick = () => {
    const title = taskInput.value.trim();
    if (title) {
      Tasks.add(title);
      taskInput.value = '';
    }
  };

  taskInput.onkeydown = (e) => {
    if (e.key === 'Enter') {
      const title = taskInput.value.trim();
      if (title) {
        Tasks.add(title);
        taskInput.value = '';
      }
    }
  };

  // Panels
  document.getElementById('btn-stats').onclick = () => Stats.show();
  document.getElementById('btn-stats-close').onclick = () => Stats.hide();
  document.getElementById('btn-settings').onclick = () => Settings.show();
  document.getElementById('btn-settings-close').onclick = () => Settings.hide();

  // Title bar
  document.getElementById('btn-minimize').onclick = () => {
    if (window.pomodoroAPI) window.pomodoroAPI.minimizeWindow();
  };
  document.getElementById('btn-close').onclick = () => {
    if (window.pomodoroAPI) window.pomodoroAPI.closeWindow();
  };

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT') return; // Don't capture input keystrokes

    if (e.code === 'Space') {
      e.preventDefault();
      if (Timer.state === 'WORKING' || Timer.state === 'BREAK') {
        Timer.pause();
      } else {
        Timer.start();
      }
    } else if (e.code === 'KeyR' && !e.metaKey) {
      Timer.reset();
    }
  });

  // Render initial stats
  Stats.render();
}

// ===== Persist =====

function saveAll() {
  if (window.pomodoroAPI) {
    window.pomodoroAPI.setData('settings', Settings.get());
    window.pomodoroAPI.setData('tasks', Tasks.getTasks());
    window.pomodoroAPI.setData('history', Stats.getHistory());
  }
}

// Startup
init().catch(console.error);
