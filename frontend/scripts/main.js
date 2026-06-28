let currentScene = 'page-cake';

const pageOrder = ['page-cake', 'page-puzzle', 'page-message', 'page-gallery'];
const pageNumbers = {
  'page-cake': 1,
  'page-puzzle': 2,
  'page-message': 3,
  'page-gallery': 4
};

window.addEventListener('load', () => {
  createPetals();
  initPuzzle();
  initGallery();
  API.logVisit(0);

  document.addEventListener('mousemove', (e) => {
    if (currentScene === 'page-cake') {
      const cake = document.getElementById('cake-container');
      const xAxis = (window.innerWidth / 2 - e.pageX) / 45;
      const yAxis = (window.innerHeight / 2 - e.pageY) / 45;
      cake.style.transform = `rotateY(${xAxis}deg) rotateX(${yAxis}deg)`;
    }
  });
});

function transitionToPage(targetId) {
  if (typeof targetId === 'number') {
    targetId = pageOrder[targetId - 1];
  }

  const current = document.querySelector('.page.active');
  const target = document.getElementById(targetId);
  if (!target || current === target) return;

  const body = document.body;
  body.classList.add('curtain-active');
  current.classList.add('page-exit');

  setTimeout(() => {
    current.classList.remove('active', 'page-exit');
    current.classList.add('hidden');
    target.classList.remove('hidden');
    target.classList.add('active', 'page-enter');
    currentScene = targetId;

    updateNav(targetId);
    handlePageLifecycle(targetId);

    setTimeout(() => target.classList.remove('page-enter'), 600);
    setTimeout(() => body.classList.remove('curtain-active'), 500);
  }, 400);
}

function updateNav(targetId) {
  const navMap = {
    'page-cake': 'nav-cake',
    'page-puzzle': 'nav-game',
    'page-message': 'nav-message',
    'page-gallery': 'nav-gallery'
  };

  Object.entries(navMap).forEach(([pageId, navId]) => {
    const el = document.getElementById(navId);
    if (pageId === targetId) {
      el.className = "flex flex-col items-center justify-center bg-primary-container text-on-primary-container rounded-full p-3 transition-all duration-200";
    } else {
      el.className = "flex flex-col items-center justify-center text-outline p-3 hover:scale-110 transition-transform duration-300";
    }
  });
}

function handlePageLifecycle(targetId) {
  if (targetId === 'page-puzzle') startPuzzleTimer();
  else stopPuzzleTimer();

  if (targetId === 'page-message') startTypewriter();

  if (targetId === 'page-gallery') startSlideshow();
  else stopSlideshow();

  const nav = document.getElementById('mobile-nav');
  nav.style.transform = targetId === 'page-gallery' ? 'translateY(100%)' : 'translateY(0)';
}

function createPetals() {
  const container = document.getElementById('petal-container');
  const petalCount = 20;
  for (let i = 0; i < petalCount; i++) {
    const petal = document.createElement('div');
    petal.className = 'petal';
    petal.innerHTML = `<span class="material-symbols-outlined text-primary-container/20 text-xl" style="font-variation-settings: 'FILL' 1;">favorite</span>`;
    petal.style.left = Math.random() * 100 + 'vw';
    petal.style.animationDuration = (Math.random() * 5 + 7) + 's';
    petal.style.animationDelay = (Math.random() * 5) + 's';
    petal.style.fontSize = (Math.random() * 12 + 8) + 'px';
    container.appendChild(petal);
  }
}
