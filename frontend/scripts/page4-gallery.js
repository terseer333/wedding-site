let slideIndex = 0;
const totalSlides = 20;
let slideshowTimer;

const galleryAlts = [
  "Couple holding hands in a field of flowers",
  "Romantic sunset kiss by the ocean",
  "Elegant wedding ceremony setup",
  "The bride walking down the aisle",
  "Groom waiting at the altar",
  "Close up of wedding rings",
  "The couple's first dance",
  "Cutting the wedding cake",
  "Bride laughing with bridesmaids",
  "Groom with his groomsmen",
  "Tossing the bouquet",
  "Sparkler exit at night",
  "Vintage getaway car with just married sign",
  "Table settings with blush roses",
  "Detail of the bride's veil",
  "Black and white portrait of the couple",
  "Laughter during the speeches",
  "Dancing guests at the reception",
  "Champagne toast silhouette",
  "The happy couple looking at each other"
];

async function initGallery() {
  const container = document.getElementById('slideshow-container');
  const dots = document.getElementById('dot-indicators');
  const apiImages = await API.getGallery();
  const images = apiImages.length
    ? apiImages
    : Array.from({ length: totalSlides }, (_, i) => ({
      src: `https://picsum.photos/seed/${i + 100}/1200/1800`,
      alt: galleryAlts[i]
    }));

  container.innerHTML = '';
  dots.innerHTML = '';

  images.slice(0, totalSlides).forEach((image, i) => {
    const src = typeof image === 'string' ? image : image.src;
    const alt = typeof image === 'string' ? galleryAlts[i] : image.alt || galleryAlts[i];
    const slide = document.createElement('div');
    slide.className = `absolute inset-0 transition-opacity duration-2000 ease-in-out ${i === 0 ? 'opacity-100' : 'opacity-0'}`;
    slide.innerHTML = `<img src="${src}" alt="${alt}" class="w-full h-full object-cover ken-burns">`;
    container.appendChild(slide);

    const dot = document.createElement('div');
    dot.className = `w-2 h-2 rounded-full transition-all duration-300 ${i === 0 ? 'bg-primary-container w-4' : 'bg-white/40'}`;
    dots.appendChild(dot);
  });
}

function startSlideshow() {
  API.logVisit(4);
  stopSlideshow();
  resetProgressBar();
  slideshowTimer = setInterval(nextSlide, 6000);
}

function stopSlideshow() {
  clearInterval(slideshowTimer);
}

function resetProgressBar() {
  const bar = document.getElementById('progress-bar');
  bar.style.transition = 'none';
  bar.style.width = '0%';
  setTimeout(() => {
    bar.style.transition = 'width 6000ms linear';
    bar.style.width = '100%';
  }, 50);
}

function updateSlide(newIndex) {
  const slides = document.getElementById('slideshow-container').children;
  const dots = document.getElementById('dot-indicators').children;
  if (!slides.length) return;

  slides[slideIndex].classList.replace('opacity-100', 'opacity-0');
  dots[slideIndex].className = "w-2 h-2 rounded-full bg-white/40";

  slideIndex = (newIndex + slides.length) % slides.length;

  slides[slideIndex].classList.replace('opacity-0', 'opacity-100');
  dots[slideIndex].className = "w-2 h-2 rounded-full bg-primary-container w-4 animate-pulse";

  resetProgressBar();
}

function nextSlide() {
  updateSlide(slideIndex + 1);
}

function prevSlide() {
  updateSlide(slideIndex - 1);
}
