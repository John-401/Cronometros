
const N = 3;
 
const state = Array.from({ length: N }, (_, i) => ({
  id: i,
  totalSeconds: 0,
  remaining: 0,
  status: 'idle',
  interval: null
}));
 
function pad(n) {
  return String(n).padStart(2, '0');
}
 
function formatTime(seconds) {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  return `${pad(h)}:${pad(m)}:${pad(s)}`;
}
 
function getInputSeconds(i) {
  const h = parseInt(document.getElementById(`h${i}`).value) || 0;
  const m = parseInt(document.getElementById(`m${i}`).value) || 0;
  const s = parseInt(document.getElementById(`s${i}`).value) || 0;
  return h * 3600 + m * 60 + s;
}
 
function setInputsDisabled(i, disabled) {
  ['h', 'm', 's'].forEach(p => {
    document.getElementById(`${p}${i}`).disabled = disabled;
  });
}
 
function setStatus(i, status) {
  state[i].status = status;
  const badge = document.getElementById(`badge${i}`);
  const card  = document.getElementById(`card${i}`);
 
  badge.className = `badge ${status}`;
  card.className  = `timer-card ${status === 'running' ? 'running' : status === 'done' ? 'done' : status === 'queued' ? 'queued' : ''}`;
 
  const labels = { idle: 'En espera', running: 'Ejecutándose', queued: 'Siguiente', done: 'En pausa' };
  badge.textContent = labels[status] || 'En espera';
}

function clearQueuedState() {
  for (let i = 0; i < N; i++) {
    if (state[i].status === 'queued') {
      setStatus(i, 'idle');
    }
  }
}

function setQueuedState(index) {
  if (index >= 0 && index < N && state[index].status === 'idle') {
    setStatus(index, 'queued');
  }
}
 
function updateDisplay(i) {
  document.getElementById(`disp${i}`).textContent = formatTime(state[i].remaining);
 
  const total = state[i].totalSeconds;
  const elapsed = total - state[i].remaining;
  const pct = total > 0 ? (elapsed / total) * 100 : 0;
  document.getElementById(`prog${i}`).style.width = pct + '%';
}
 
function startTimer(i, onFinish) {
  const secs = getInputSeconds(i);
  if (secs <= 0) {
    alert(`Cronómetro ${i + 1}: ingresa un tiempo mayor a cero.`);
    return false;
  }
 
  if (state[i].interval) {
    clearInterval(state[i].interval);
  }
 
  state[i].totalSeconds = secs;
  state[i].remaining    = secs;
 
  updateDisplay(i);
  setStatus(i, 'running');
  setInputsDisabled(i, true);
 
  state[i].interval = setInterval(() => {
    state[i].remaining--;
    updateDisplay(i);
 
    if (state[i].remaining <= 0) {
      clearInterval(state[i].interval);
      state[i].interval = null;
      state[i].remaining = 0;
      updateDisplay(i);
      setStatus(i, 'done');
      setInputsDisabled(i, false);
      if (typeof onFinish === 'function') {
        onFinish();
      }
    }
  }, 1000);

  return true;
}
 
function startAll() {
  clearQueuedState();
  let current = 0;
  let activeIndex = -1;

  const startNext = () => {
    if (activeIndex !== -1 && state[activeIndex].status === 'done') {
      setStatus(activeIndex, 'done');
    }

    while (current < N) {
      const index = current;
      current++;

      const started = startTimer(index, startNext);
      if (started) {
        activeIndex = index;
        setQueuedState(current);
        return;
      }
    }

    activeIndex = -1;
  };

  startNext();
}
 
function resetAll() {
  for (let i = 0; i < N; i++) {
    if (state[i].interval) clearInterval(state[i].interval);
    state[i].interval     = null;
    state[i].remaining    = 0;
    state[i].totalSeconds = 0;
 
    document.getElementById(`disp${i}`).textContent = '00:00:00';
    document.getElementById(`prog${i}`).style.width = '0%';
    setStatus(i, 'idle');
    setInputsDisabled(i, false);
  }
}