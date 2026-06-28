let extinguishedCount = 0;

function extinguish(el) {
  if (el.dataset.extinguished === "true") return;

  el.dataset.extinguished = "true";
  const flameSvg = el.querySelector('.flame-svg');
  flameSvg.innerHTML = `<div class="smoke w-8 h-12 flex justify-center items-center">
    <span class="material-symbols-outlined text-outline">air</span>
  </div>`;

  extinguishedCount++;
  if (extinguishedCount === 2) {
    document.getElementById('cake-message').style.opacity = '0';
    setTimeout(() => {
      document.getElementById('cake-message').style.display = 'none';
      document.getElementById('final-message').classList.remove('hidden');
    }, 1000);
    API.logVisit(1);
    setTimeout(() => transitionToPage('page-puzzle'), 2000);
  }
}
