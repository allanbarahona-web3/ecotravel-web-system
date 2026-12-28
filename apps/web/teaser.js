const film = document.querySelector('#film');
const closing = document.querySelector('#closing');
const brand = document.querySelector('#brand');
const replay = document.querySelector('#replay');
const sound = document.querySelector('#sound');
const languageSelector = document.querySelector('#language');
const translations = {
  es: {
    languageLabel: 'Idioma / Language',
    videoFallback: 'Tu navegador no puede reproducir el video.',
    videoLabel: 'Presentación de Eco Travel R&J: una mariposa recorre un bosque, un río y la costa de Costa Rica',
    sound: 'Activar sonido',
    headline: 'Estamos preparando algo especial para vos.',
    prompt: '¿Querés reservar o recibir más información?',
    contact: 'Contáctanos',
    quoteButton: 'Solicitar cotización',
    quoteQr: 'Escaneá para cotizar',
    quoteQrLabel: 'Abrir el formulario para solicitar una cotización',
    quoteQrAlt: 'Código QR para solicitar una cotización de viaje con Eco Travel',
    contactLabel: 'Contáctanos por WhatsApp',
    socialLabel: 'Redes sociales',
    unavailable: 'no disponible',
    replay: 'Volver a ver',
    playSound: 'Ver el video con sonido',
    credit: 'Diseñado por',
    title: 'Eco Travel R&J | Próximamente',
    description: 'Eco Travel R&J. Pronto, una nueva manera de descubrir Costa Rica.',
    whatsapp: 'Hola, Eco Travel. Vengo de su página web. Me gustaría recibir información para reservar un viaje. ¡Gracias!'
  },
  en: {
    languageLabel: 'Idioma / Language',
    videoFallback: 'Your browser cannot play this video.',
    videoLabel: 'Eco Travel R&J presentation: a butterfly travels through a forest, a river and the coast of Costa Rica',
    sound: 'Turn on sound',
    headline: 'We are preparing something special for you.',
    prompt: 'Would you like to book a trip or learn more?',
    contact: 'Contact us',
    quoteButton: 'Request a quote',
    quoteQr: 'Scan for a quote',
    quoteQrLabel: 'Open the travel quote form',
    quoteQrAlt: 'QR code to request a travel quote from Eco Travel',
    contactLabel: 'Contact us on WhatsApp',
    socialLabel: 'Social media',
    unavailable: 'unavailable',
    replay: 'Watch again',
    playSound: 'Watch the video with sound',
    credit: 'Designed by',
    title: 'Eco Travel R&J | Coming soon',
    description: 'Eco Travel R&J. A new way to discover Costa Rica is coming soon.',
    whatsapp: 'Hello, Eco Travel. I found you on your website and would like information about booking a trip. Thank you!'
  }
};
let language = 'es';
let initialReplay = false;

function updateLanguage() {
  const text = translations[language];
  document.documentElement.lang = language === 'es' ? 'es-CR' : 'en';
  document.querySelectorAll('[data-i18n]').forEach(element => {
    element.textContent = text[element.dataset.i18n];
  });
  document.title = text.title;
  document.querySelector('meta[name="description"]').content = text.description;
  film.setAttribute('aria-label', text.videoLabel);
  document.querySelector('.quote-qr').setAttribute('aria-label', text.quoteQrLabel);
  document.querySelector('.quote-qr img').alt = text.quoteQrAlt;
  document.querySelector('.social').setAttribute('aria-label', text.socialLabel);
  document.querySelectorAll('a[href^="https://wa.me/"]').forEach(link => {
    link.href = `https://wa.me/50685052345?text=${encodeURIComponent(text.whatsapp)}`;
    link.setAttribute('aria-label', text.contactLabel);
  });
  document.querySelectorAll('.social button:disabled').forEach(button => {
    const name = button.dataset.network;
    button.setAttribute('aria-label', `${name} (${text.unavailable})`);
  });
  replay.textContent = initialReplay ? text.playSound : text.replay;
}

languageSelector.addEventListener('change', () => {
  language = languageSelector.value;
  updateLanguage();
});
const motion = matchMedia('(prefers-reduced-motion: reduce)');
const saveData = navigator.connection?.saveData === true;
const MARK_REVEAL_SECONDS = 8.85;
const portrait = matchMedia('(orientation: portrait) and (max-width:900px)');
const phone = matchMedia('(orientation: portrait) and (max-width:640px)');
const useMobileVideo = phone.matches;
const posterFile = useMobileVideo ? './inicio-mobile.webp' : './inicio.webp';
film.poster = posterFile;
if (useMobileVideo) {
  film.dataset.rendition = 'phone';
  film.src = 'https://eco-travel.sfo3.cdn.digitaloceanspaces.com/web-fisrt-landing/eco-travel-mobile.mp4';
}
const cropStops = [[0,32],[2.2,47],[4.5,57],[6.6,62],[8.85,50]];

function syncSound() {
  sound.hidden = !closing.hidden || (!film.muted && film.volume !== 0);
}
function syncVideoBrand() {
  const time = film.currentTime;
  brand.hidden = !closing.hidden || time >= MARK_REVEAL_SECONDS;
  if (useMobileVideo || !portrait.matches || time >= MARK_REVEAL_SECONDS) {
    film.style.removeProperty('--shot-x');
    return;
  }
  for (let i=1;i<cropStops.length;i++) {
    const [end,xEnd]=cropStops[i];
    const [start,xStart]=cropStops[i-1];
    if(time<=end){
      film.style.setProperty('--shot-x', xStart+(xEnd-xStart)*(time-start)/(end-start)+'%');
      break;
    }
  }
}
function showClosing(initial = false) {
  const transferFocus = [film,sound].includes(document.activeElement);
  closing.hidden = false;
  film.inert = true;
  film.controls = false;
  syncVideoBrand();
  syncSound();
  initialReplay = initial;
  replay.textContent = initial ? translations[language].playSound : translations[language].replay;
  if (transferFocus) replay.focus({preventScroll:true});
}
film.addEventListener('timeupdate',syncVideoBrand);
film.addEventListener('seeking',syncVideoBrand);
film.addEventListener('volumechange',syncSound);
portrait.addEventListener('change',syncVideoBrand);
film.addEventListener('ended', () => showClosing());
film.addEventListener('error', () => showClosing(true));
sound.addEventListener('click', () => {
  film.volume = 1;
  film.muted = false;
  film.focus({preventScroll:true});
  film.play().catch(() => {});
  syncSound();
});
replay.addEventListener('click', () => {
  closing.hidden = true;
  film.inert = false;
  film.controls = true;
  film.currentTime = 0;
  film.volume = 1;
  film.muted = false;
  syncVideoBrand();
  syncSound();
  film.focus({preventScroll:true});
  film.play().catch(() => showClosing(true));
});

async function start() {
  if (motion.matches || saveData) return showClosing(true);
  try {
    await film.play();
  } catch {
    film.muted = true;
    try {
      await film.play();
      syncSound();
    } catch {
      showClosing(true);
    }
  }
}
syncVideoBrand();
start();
