(() => {
  const $ = (id) => document.getElementById(id);
  const MAX_ALLOWED = 99; // unsigned, at most 2 digits
  let memes = [];

  // GitHub Pages is static and cannot list a folder, so the images are listed in memes/memes.json
  // (regenerate it with ./update-memes.sh after adding pictures).
  fetch('memes/memes.json')
    .then((r) => r.json())
    .then((list) => { memes = list; })
    .catch(() => { memes = []; });

  const randInt = (min, max) => min + Math.floor(Math.random() * (max - min + 1));

  function parse(value) {
    return /^\d{1,2}$/.test(value.trim()) ? Number(value) : NaN;
  }

  function showError(msg) {
    const el = $('error');
    el.textContent = msg;
    el.hidden = !msg;
  }

  $('form').addEventListener('submit', (e) => {
    e.preventDefault();
    const min = parse($('min').value);
    const max = parse($('max').value);
    if (Number.isNaN(min) || Number.isNaN(max)) {
      return showError(`Podaj liczby całkowite od 0 do ${MAX_ALLOWED}.`);
    }
    if (min > max) return showError('"Od" nie może być większe niż "Do".');
    showError('');

    $('number').textContent = randInt(min, max);

    const img = $('meme');
    if (memes.length) {
      img.src = 'memes/' + encodeURIComponent(memes[randInt(0, memes.length - 1)]);
      img.hidden = false;
    } else {
      img.hidden = true;
    }
  });
})();
