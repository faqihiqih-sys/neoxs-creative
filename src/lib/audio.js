/* Musik latar + proteksi gambar. Status musik dilanjutkan antar halaman. */
export function initAudio() {
  if (initAudio._d) return; initAudio._d = 1;
  var btn = document.getElementById('music-btn'), audio = document.getElementById('bg-music');
  var KEY = 'nx-audio', st = {};
  try { st = JSON.parse(sessionStorage.getItem(KEY) || '{}'); } catch (e) { }
  if (btn && audio) {
    audio.volume = 0.3;
    var label = btn.querySelector('.bar__music-t');
    var set = function (on) {
      btn.classList.toggle('is-on', on); btn.setAttribute('aria-pressed', on);
      btn.setAttribute('aria-label', on ? 'Hentikan musik latar' : 'Putar musik latar');
      if (label) label.textContent = on ? 'SOUND ON' : 'SOUND OFF';
    };
    var save = function () { try { sessionStorage.setItem(KEY, JSON.stringify({ on: !audio.paused, t: audio.currentTime })); } catch (e) { } };
    var play = function () { return audio.play().then(function () { set(true); save(); }, function () { set(false); }); };
    btn.addEventListener('click', function () { if (audio.paused) play(); else { audio.pause(); set(false); save(); } });
    var last = 0;
    audio.addEventListener('timeupdate', function () { var n = Date.now(); if (n - last > 1000) { last = n; save(); } });
    addEventListener('pagehide', save);
    if (st.on) {
      audio.preload = 'auto';
      audio.addEventListener('loadedmetadata', function () { try { audio.currentTime = st.t || 0; } catch (e) { } }, { once: true });
      audio.play().then(function () { set(true); }, function () {
        var resume = function (e) {
          if (btn.contains(e.target)) return;
          removeEventListener('pointerdown', resume); removeEventListener('keydown', resume);
          play();
        };
        addEventListener('pointerdown', resume); addEventListener('keydown', resume);
      });
    }
  }
  // proteksi gambar (dari versi lama), dengan toast ringan menggantikan alert
  var toast;
  function say(m) {
    if (!toast) { toast = document.createElement('div'); toast.className = 'toast mono'; document.body.appendChild(toast); }
    toast.textContent = m; toast.classList.add('on'); clearTimeout(toast._t); toast._t = setTimeout(function () { toast.classList.remove('on'); }, 1800);
  }
  document.addEventListener('contextmenu', function (e) { if (e.target.tagName === 'IMG') { e.preventDefault(); say('Download gambar tidak diizinkan!'); } });
  document.addEventListener('dragstart', function (e) { if (e.target.tagName === 'IMG') e.preventDefault(); });
}
