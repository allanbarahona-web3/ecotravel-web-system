const film = document.querySelector('#film');
const closing = document.querySelector('#closing');
const brand = document.querySelector('#brand');
const replay = document.querySelector('#replay');
const sound = document.querySelector('#sound');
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
  replay.textContent = initial ? 'Ver el video con sonido' : 'Volver a ver';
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
