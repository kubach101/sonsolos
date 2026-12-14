(() => {
  const $ = (id) => document.getElementById(id);
  const BANNED = 3; // number blocked by the toggle
  const MAX_ALLOWED = 99; // unsigned, at most 2 digits
  const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let memes = [];
  let busy = false;

  // GitHub Pages is static and cannot list a folder, so the images are listed in memes/memes.json
  // (regenerate it with ./update-memes.sh after adding pictures).
  fetch('memes/memes.json')
    .then((r) => r.json())
    .then((list) => { memes = list; })
    .catch(() => { memes = []; });

  const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));
  const parse = (v) => (/^\d{1,2}$/.test(v.trim()) ? Number(v) : NaN);

  function showError(msg) {
    $('error').textContent = msg;
    $('error').hidden = !msg;
  }

  // Each drum cycles through a fixed list of faces. Tens shows blank for numbers below 10.
  const UNITS = ['0', '1', '2', '3', '4', '5', '6', '7', '8', '9'];
  const TENS = ['', '1', '2', '3', '4', '5', '6', '7', '8', '9'];

  const drums = [
    { el: $('tens'), faces: TENS, current: '?', duration: 1800, extraSpins: 2 },
    { el: $('units'), faces: UNITS, current: '?', duration: 2800, extraSpins: 4 },
  ];

  function spin(drum, target) {
    const { el, faces } = drum;
    const targetIdx = faces.indexOf(target);
    const startIdx = faces.indexOf(drum.current); // -1 for the initial "?"
    // Strip: previous face on top, then full cycles, ending on the target.
    const seq = [drum.current];
    let i = startIdx;
    const steps = drum.extraSpins * faces.length + ((targetIdx - startIdx + faces.length) % faces.length || faces.length);
    for (let s = 0; s < steps; s++) { i = (i + 1) % faces.length; seq.push(faces[i]); }
    el.innerHTML = seq.map((f) => `<div class="cell">${f || '&nbsp;'}</div>`).join('');
    drum.current = target;

    const finalShift = `translateY(calc(var(--cell-h) * -${seq.length - 1}))`;
    el.style.transition = 'none';
    el.style.transform = 'translateY(0)';
    if (reduceMotion) { el.style.transform = finalShift; return Promise.resolve(); }
    el.getBoundingClientRect(); // commit the reset before animating
    el.style.transition = `transform ${drum.duration}ms cubic-bezier(.15,.6,.15,1)`;
    el.style.transform = finalShift;
    return new Promise((res) => setTimeout(res, drum.duration));
  }

  function showMeme() {
    if (!memes.length) return;
    const img = $('meme');
    const frame = $('polaroid');
    img.src = 'memes/' + encodeURIComponent(memes[randInt(0, memes.length - 1)]);
    frame.hidden = false;
    frame.classList.remove('pop');
    void frame.offsetWidth; // restart the animation
    frame.classList.add('pop');
  }

  $('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    if (busy) return;
    const min = parse($('min').value);
    const max = parse($('max').value);
    if (Number.isNaN(min) || Number.isNaN(max)) {
      return showError(`Podaj liczby całkowite od 0 do ${MAX_ALLOWED}.`);
    }
    if (min > max) return showError('"Od" nie może być większe niż "Do".');
    const pool = [];
    for (let k = min; k <= max; k++) if (!($('ban').checked && k === BANNED)) pool.push(k);
    if (!pool.length) return showError('W tym zakresie nie ma żadnej liczby do wylosowania.');
    showError('');

    busy = true;
    $('draw').disabled = true;
    $('polaroid').hidden = true;

    const n = pool[randInt(0, pool.length - 1)];
    await Promise.all([
      spin(drums[0], n >= 10 ? String(Math.floor(n / 10)) : ''),
      spin(drums[1], String(n % 10)),
    ]);
    $('result').textContent = `Wylosowano: ${n}`;
    showMeme();
    busy = false;
    $('draw').disabled = false;
  });
})();
