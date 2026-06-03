/**
 * Settings Management
 */

const Settings = {
  workDuration: 25,
  shortBreak: 5,
  longBreak: 15,
  longBreakInterval: 4,
  alwaysOnTop: true,
  soundEnabled: true,
  onChange: null,
};

Settings.init = function(settings) {
  if (settings) {
    Settings.workDuration = settings.workDuration || 25;
    Settings.shortBreak = settings.shortBreak || 5;
    Settings.longBreak = settings.longBreak || 15;
    Settings.longBreakInterval = settings.longBreakInterval || 4;
    Settings.alwaysOnTop = settings.alwaysOnTop !== undefined ? settings.alwaysOnTop : true;
    Settings.soundEnabled = settings.soundEnabled !== undefined ? settings.soundEnabled : true;
  }

  // Populate form
  document.getElementById('setting-work').value = Settings.workDuration;
  document.getElementById('setting-short-break').value = Settings.shortBreak;
  document.getElementById('setting-long-break').value = Settings.longBreak;
  document.getElementById('setting-interval').value = Settings.longBreakInterval;
  document.getElementById('setting-ontop').checked = Settings.alwaysOnTop;
  document.getElementById('setting-sound').checked = Settings.soundEnabled;

  // Apply always-on-top immediately
  if (window.pomodoroAPI) {
    window.pomodoroAPI.setAlwaysOnTop(Settings.alwaysOnTop);
  }

  document.getElementById('btn-save-settings').onclick = () => Settings.save();

  // Toggle listeners
  document.getElementById('setting-ontop').onchange = (e) => {
    Settings.alwaysOnTop = e.target.checked;
  };

  document.getElementById('setting-sound').onchange = (e) => {
    Settings.soundEnabled = e.target.checked;
  };
};

Settings.save = function() {
  Settings.workDuration = parseInt(document.getElementById('setting-work').value) || 25;
  Settings.shortBreak = parseInt(document.getElementById('setting-short-break').value) || 5;
  Settings.longBreak = parseInt(document.getElementById('setting-long-break').value) || 15;
  Settings.longBreakInterval = parseInt(document.getElementById('setting-interval').value) || 4;
  Settings.alwaysOnTop = document.getElementById('setting-ontop').checked;
  Settings.soundEnabled = document.getElementById('setting-sound').checked;

  // Apply always-on-top
  if (window.pomodoroAPI) {
    window.pomodoroAPI.setAlwaysOnTop(Settings.alwaysOnTop);
  }

  // Update timer durations
  Timer.init({
    workDuration: Settings.workDuration,
    shortBreak: Settings.shortBreak,
    longBreak: Settings.longBreak,
    longBreakInterval: Settings.longBreakInterval
  });

  Settings.hide();

  if (Settings.onChange) Settings.onChange(Settings.get());
};

Settings.show = function() {
  document.getElementById('setting-work').value = Settings.workDuration;
  document.getElementById('setting-short-break').value = Settings.shortBreak;
  document.getElementById('setting-long-break').value = Settings.longBreak;
  document.getElementById('setting-interval').value = Settings.longBreakInterval;
  document.getElementById('setting-ontop').checked = Settings.alwaysOnTop;
  document.getElementById('setting-sound').checked = Settings.soundEnabled;

  document.getElementById('settings-panel').classList.remove('hidden');
  document.getElementById('stats-panel').classList.add('hidden');
};

Settings.hide = function() {
  document.getElementById('settings-panel').classList.add('hidden');
};

Settings.get = function() {
  return {
    workDuration: Settings.workDuration,
    shortBreak: Settings.shortBreak,
    longBreak: Settings.longBreak,
    longBreakInterval: Settings.longBreakInterval,
    alwaysOnTop: Settings.alwaysOnTop,
    soundEnabled: Settings.soundEnabled
  };
};
