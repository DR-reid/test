/**
 * Statistics Management
 */

const Stats = {
  history: [],
};

Stats.init = function(history) {
  Stats.history = history || [];
};

Stats.recordPomodoro = function(taskId) {
  const today = new Date().toISOString().split('T')[0];

  let entry = Stats.history.find(e => e.date === today);
  if (entry) {
    entry.count++;
  } else {
    Stats.history.push({ date: today, count: 1, taskId: taskId || null });
  }

  Stats.render();
  return Stats.history;
};

Stats.render = function() {
  const today = new Date().toISOString().split('T')[0];

  // Calculate stats
  const todayEntry = Stats.history.find(e => e.date === today);
  const todayCount = todayEntry ? todayEntry.count : 0;

  // This week (Monday to Sunday)
  const now = new Date();
  const dayOfWeek = now.getDay();
  const monday = new Date(now);
  monday.setDate(now.getDate() - (dayOfWeek === 0 ? 6 : dayOfWeek - 1));
  const mondayStr = monday.toISOString().split('T')[0];

  const weekCount = Stats.history
    .filter(e => e.date >= mondayStr && e.date <= today)
    .reduce((sum, e) => sum + e.count, 0);

  const totalCount = Stats.history.reduce((sum, e) => sum + e.count, 0);

  // Update DOM
  document.getElementById('stat-today').textContent = todayCount;
  document.getElementById('stat-week').textContent = weekCount;
  document.getElementById('stat-total').textContent = totalCount;

  // Render chart
  Stats.renderChart();
};

Stats.renderChart = function() {
  const container = document.getElementById('chart-bars');
  const bars = [];

  // Last 7 days
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const dateStr = d.toISOString().split('T')[0];
    const entry = Stats.history.find(e => e.date === dateStr);
    const count = entry ? entry.count : 0;

    const dayLabels = ['日', '一', '二', '三', '四', '五', '六'];
    const label = i === 0 ? '今天' : dayLabels[d.getDay()];

    bars.push({ label, count });
  }

  const max = Math.max(...bars.map(b => b.count), 1);

  container.innerHTML = bars.map(b => {
    const height = (b.count / max) * 100;
    return `
      <div class="chart-bar-wrapper">
        <div class="chart-bar-count">${b.count}</div>
        <div class="chart-bar" style="height: ${height}%"></div>
        <div class="chart-bar-label">${b.label}</div>
      </div>
    `;
  }).join('');
};

Stats.show = function() {
  Stats.render();
  document.getElementById('stats-panel').classList.remove('hidden');
  document.getElementById('settings-panel').classList.add('hidden');
};

Stats.hide = function() {
  document.getElementById('stats-panel').classList.add('hidden');
};

Stats.getHistory = function() {
  return Stats.history;
};
