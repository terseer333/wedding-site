const BASE_URL = 'http://localhost:3000';

const API = {
  getMessage: async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/message`);
      return await res.json();
    } catch {
      return { text: document.querySelector('#message-text')?.innerText || '' };
    }
  },

  getGallery: async () => {
    try {
      const res = await fetch(`${BASE_URL}/api/gallery`);
      return await res.json();
    } catch {
      return [];
    }
  },

  logVisit: async (page_reached) => {
    try {
      const session_id = sessionStorage.getItem('wedding_session')
        || crypto.randomUUID();
      sessionStorage.setItem('wedding_session', session_id);
      await fetch(`${BASE_URL}/api/visits`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          session_id,
          page_reached,
          timestamp: new Date().toISOString()
        })
      });
    } catch { /* silently fail */ }
  }
};
