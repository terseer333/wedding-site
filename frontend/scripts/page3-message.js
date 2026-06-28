let typewriterActive = false;
let weddingMessage = "";

window.addEventListener('DOMContentLoaded', async () => {
  const data = await API.getMessage();
  const messageEl = document.querySelector('#message-text');
  if (messageEl && data.text) {
    weddingMessage = data.text;
    messageEl.innerText = data.text;
  }
});

function startTypewriter() {
  if (typewriterActive) return;
  typewriterActive = true;
  const container = document.getElementById('message-text');
  const text = weddingMessage || container.innerText;
  container.innerText = "";
  container.classList.add('typewriter-cursor');
  let i = 0;

  function type() {
    if (i < text.length) {
      container.innerHTML += text.charAt(i);
      i++;
      setTimeout(type, 30 + Math.random() * 40);
    } else {
      container.classList.remove('typewriter-cursor');
      document.getElementById('cta-container').style.opacity = '1';
      API.logVisit(3);
    }
  }

  type();
}
