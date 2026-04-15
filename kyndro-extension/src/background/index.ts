const API_URL = 'http://localhost:8000/api';
let ws: WebSocket | null = null;
let token: string | null = null;

// Connect to Kyndro API WebSocket
function connectWebSocket() {
  if (!token) return;

  ws = new WebSocket(`${API_URL.replace('http', 'ws')}/ws`);

  ws.onopen = () => {
    console.log('[Kyndro] WebSocket connected');
    ws?.send(JSON.stringify({ type: 'auth', token }));
  };

  ws.onmessage = (event) => {
    const data = JSON.parse(event.data);
    handleServerMessage(data);
  };

  ws.onclose = () => {
    console.log('[Kyndro] WebSocket disconnected, reconnecting in 5s...');
    setTimeout(connectWebSocket, 5000);
  };

  ws.onerror = (error) => {
    console.error('[Kyndro] WebSocket error:', error);
  };
}

// Handle messages from the API server
async function handleServerMessage(data: any) {
  switch (data.type) {
    case 'submit_application':
      // Send job data to the appropriate content script
      const tab = await findOrOpenTab(data.apply_url);
      if (tab?.id) {
        chrome.tabs.sendMessage(tab.id, {
          type: 'fill_and_submit',
          job: data.job,
          application: data.application,
        });
      }
      break;

    case 'connected':
      console.log('[Kyndro] Server acknowledged connection');
      break;

    default:
      console.log('[Kyndro] Unknown message type:', data.type);
  }
}

// Find existing tab or open new one for job application
async function findOrOpenTab(url: string): Promise<chrome.tabs.Tab | undefined> {
  const tabs = await chrome.tabs.query({ url: `${new URL(url).origin}/*` });
  if (tabs.length > 0) {
    await chrome.tabs.update(tabs[0].id!, { url, active: false });
    return tabs[0];
  }
  return chrome.tabs.create({ url, active: false });
}

// Listen for messages from content scripts
chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  switch (message.type) {
    case 'submission_complete':
      ws?.send(JSON.stringify({
        type: 'submission_complete',
        application_id: message.application_id,
        confirmation: message.confirmation,
      }));
      break;

    case 'captcha_detected':
      ws?.send(JSON.stringify({
        type: 'captcha_detected',
        application_id: message.application_id,
        url: sender.tab?.url,
      }));
      // Notify user
      chrome.notifications.create({
        type: 'basic',
        iconUrl: 'icon-128.png',
        title: 'Kyndro — Action Needed',
        message: 'CAPTCHA detected. Please solve it to continue.',
      });
      break;

    case 'form_error':
      ws?.send(JSON.stringify({
        type: 'form_error',
        application_id: message.application_id,
        error: message.error,
      }));
      break;
  }
});

// Load token from storage and connect
chrome.storage.local.get(['kyndro_token'], (result) => {
  if (result.kyndro_token) {
    token = result.kyndro_token;
    connectWebSocket();
  }
});

// Listen for token updates (after login in web app)
chrome.storage.onChanged.addListener((changes) => {
  if (changes.kyndro_token) {
    token = changes.kyndro_token.newValue;
    ws?.close();
    connectWebSocket();
  }
});
