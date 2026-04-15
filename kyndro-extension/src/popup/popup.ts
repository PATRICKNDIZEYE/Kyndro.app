const API_URL = 'http://localhost:8000/api';

async function loadDashboard() {
  const { kyndro_token } = await chrome.storage.local.get('kyndro_token');

  if (!kyndro_token) {
    document.getElementById('status')!.textContent = 'Not logged in';
    document.getElementById('status')!.className = 'status disconnected';
    return;
  }

  try {
    const response = await fetch(`${API_URL}/dashboard`, {
      headers: { Authorization: `Bearer ${kyndro_token}` },
    });

    if (!response.ok) throw new Error('API error');

    const data = await response.json();

    document.getElementById('today-count')!.textContent = data.today_applications || '0';
    document.getElementById('total-count')!.textContent = data.total_applications || '0';
    document.getElementById('interviews')!.textContent = data.interviews || '0';
    document.getElementById('response-rate')!.textContent = data.response_rate || '0%';
    document.getElementById('status')!.textContent = 'Active';
    document.getElementById('status')!.className = 'status active';
  } catch {
    document.getElementById('status')!.textContent = 'Error';
    document.getElementById('status')!.className = 'status disconnected';
  }
}

document.getElementById('toggle-btn')?.addEventListener('click', () => {
  // TODO: Toggle autopilot on/off
  const btn = document.getElementById('toggle-btn')!;
  const status = document.getElementById('status')!;

  if (status.textContent === 'Active') {
    status.textContent = 'Paused';
    status.className = 'status paused';
    btn.textContent = 'Resume Autopilot';
  } else {
    status.textContent = 'Active';
    status.className = 'status active';
    btn.textContent = 'Pause Autopilot';
  }
});

document.getElementById('dashboard-btn')?.addEventListener('click', () => {
  chrome.tabs.create({ url: 'https://kyndro.app/dashboard' });
});

// Load on popup open
loadDashboard();
