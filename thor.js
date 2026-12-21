const teaser = document.querySelector('#teaser');
const toggle = document.querySelector('#toggle');
const film = document.querySelector('#film');
const chapters = [...document.querySelectorAll('[data-time]')];

function updateToggle() {
  toggle.textContent = teaser.paused ? '▶' : 'Ⅱ';
  toggle.setAttribute('aria-label', teaser.paused ? 'Play towing video' : 'Pause towing video');
}
teaser.controls = false;
toggle.hidden = false;
toggle.addEventListener('click', () => {
  if (teaser.paused) teaser.play().catch(updateToggle);
  else teaser.pause();
});
teaser.addEventListener('play', updateToggle);
teaser.addEventListener('pause', updateToggle);
updateToggle();

// Wait for the reader to reach the film before starting its timeline.
film.autoplay = false;
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(([entry]) => {
    if (!entry.isIntersecting || document.hidden) return;
    film.play().catch(() => {});
  }, { threshold: 0.3 });
  film.addEventListener('playing', () => observer.disconnect(), { once: true });
  observer.observe(film);
} else {
  film.autoplay = true;
}
for (const chapter of chapters) {
  chapter.addEventListener('click', () => {
    film.currentTime = Number(chapter.dataset.time);
    film.play().catch(() => {});
    const rect = film.getBoundingClientRect();
    if (rect.top < 0 || rect.bottom > window.innerHeight) {
      film.scrollIntoView({ block: 'center' });
    }
  });
}
function markChapter() {
  const current = chapters.filter(button => Number(button.dataset.time) <= film.currentTime).pop();
  for (const button of chapters) {
    if (button === current) button.setAttribute('aria-current', 'true');
    else button.removeAttribute('aria-current');
  }
}
film.addEventListener('timeupdate', markChapter);
markChapter();

const groups = [
  ['Highlights', '', [['quick-flash', 'Selected real-world trials']]],
  ['Car towing', 'Two successful pulls and two failed attempts, including a baseline trial.', [
    ['thor-exp2', 'Thor · Trial 1'], ['thor-exp0', 'Thor · Trial 2'],
    ['thor-exp1', 'Thor · Trial 3, failed pull'], ['baseline', 'Baseline · Failed pull']
  ]],
  ['Opening a fire door', 'The robot pulls with one hand while stepping backward. The door requires approximately 60 N of force.', [
    ['openfiredoor', 'Thor · One-handed opening']
  ]],
  ['Pulling a loaded rack', 'The rack carries a 70 kg load and requires approximately 130 N of pulling force.', [
    ['thor-forward', 'Thor · Forward'], ['baseline-forward', 'Baseline · Forward'],
    ['thor-backward', 'Thor · Backward'], ['baseline-backward', 'Baseline · Backward']
  ]],
  ['Wheelchair control', 'The wheelchair carries a 60 kg robot.', [
    ['make-a-turn', 'Thor · Turning'], ['backward', 'Thor · Moving backward']
  ]],
  ['Wiping a whiteboard', 'The robot keeps one hand in contact with the board while moving its arm across the surface.', [
    ['wipeblackboard-thor', 'Thor · Wiping'], ['wipeblackboard-baseline', 'Baseline · Wiping']
  ]]
];
const trials = document.querySelector('#trials');
for (const [title, description, clips] of groups) {
  const group = document.createElement('details');
  const summary = document.createElement('summary');
  summary.textContent = title;
  group.append(summary);
  const grid = document.createElement('div');
  grid.className = 'clips';
  if (description) {
    const note = document.createElement('p');
    note.textContent = description;
    group.append(note);
  }
  group.append(grid);
  trials.append(group);
  group.addEventListener('toggle', () => {
    const players = grid.querySelectorAll('video');
    if (!group.open) {
      for (const player of players) player.pause();
      return;
    }
    if (players.length) return;
    for (const [file, label] of clips) {
      const figure = document.createElement('figure');
      const player = document.createElement('video');
      player.src = 'static/videos/' + file + '-web.mp4';
      player.controls = true;
      player.playsInline = true;
      player.muted = true;
      player.loop = true;
      player.preload = 'metadata';
      player.setAttribute('aria-label', title + ' · ' + label);
      const caption = document.createElement('figcaption');
      caption.textContent = label;
      figure.append(player, caption);
      grid.append(figure);
      player.play().catch(() => {});
    }
  });
}

const copy = document.querySelector('#copy');
copy.addEventListener('click', async () => {
  const code = document.querySelector('#BibTeX code');
  try {
    await navigator.clipboard.writeText(code.textContent);
    copy.textContent = 'Copied';
  } catch {
    const range = document.createRange();
    range.selectNodeContents(code);
    const selection = window.getSelection();
    selection.removeAllRanges();
    selection.addRange(range);
    copy.textContent = 'Text selected';
  }
  setTimeout(() => { copy.textContent = 'Copy citation'; }, 2000);
});
