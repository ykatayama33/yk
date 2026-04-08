/* ─────────────────────────────────────────────────
   Basketball Card Creator — App Logic
   ───────────────────────────────────────────────── */

// ── Placeholder SVG (player silhouette, no external deps) ──
const PLACEHOLDER_SVG = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 320 340'%3E%3Crect width='320' height='340' fill='%230a1628'/%3E%3C!-- court line --%3E%3Cellipse cx='160' cy='320' rx='90' ry='16' fill='%23152240'/%3E%3C!-- legs --%3E%3Cellipse cx='135' cy='260' rx='28' ry='70' fill='%23203a70' transform='rotate(-8 135 260)'/%3E%3Cellipse cx='185' cy='260' rx='28' ry='70' fill='%23203a70' transform='rotate(8 185 260)'/%3E%3C!-- body --%3E%3Cellipse cx='160' cy='185' rx='52' ry='68' fill='%231D428A'/%3E%3C!-- left arm --%3E%3Cellipse cx='100' cy='200' rx='20' ry='55' fill='%231D428A' transform='rotate(-20 100 200)'/%3E%3C!-- right arm holding ball --%3E%3Cellipse cx='220' cy='185' rx='20' ry='50' fill='%231D428A' transform='rotate(25 220 185)'/%3E%3C!-- basketball --%3E%3Ccircle cx='248' cy='155' r='30' fill='%23E05B00'/%3E%3Cpath d='M220 155 Q248 145 276 155' stroke='%23111' stroke-width='2' fill='none'/%3E%3Cpath d='M220 155 Q248 165 276 155' stroke='%23111' stroke-width='2' fill='none'/%3E%3Cpath d='M248 125 Q238 155 248 185' stroke='%23111' stroke-width='2' fill='none'/%3E%3C!-- head --%3E%3Ccircle cx='158' cy='100' r='42' fill='%23d4956a'/%3E%3C!-- headband --%3E%3Crect x='116' y='84' width='84' height='14' rx='7' fill='%231D428A'/%3E%3C!-- eyes --%3E%3Ccircle cx='147' cy='104' r='4' fill='%23222'/%3E%3Ccircle cx='169' cy='104' r='4' fill='%23222'/%3E%3C!-- jersey number --%3E%3Ctext x='160' y='190' text-anchor='middle' font-family='Arial Black, sans-serif' font-size='28' font-weight='900' fill='%23FFC72C'%3E23%3C/text%3E%3C/svg%3E`;

// ── State ──────────────────────────────────────────
const STATE = {
  playerName:  'PLAYER NAME',
  jerseyNumber:'00',
  teamName:    'TEAM',
  position:    'SF',
  season:      '2024-25',
  photoDataUrl: null,
  stats: {
    ppg: '', apg: '', rpg: '',
    spg: '', bpg: '', fgp: ''
  },
  colors: {
    primary:   '#1D428A',
    secondary: '#FFC72C',
    accent:    '#FFFFFF'
  }
};

// ── DOM refs ───────────────────────────────────────
const card          = document.getElementById('card-preview');
const cardTeamName  = document.getElementById('card-team-name');
const cardPosBadge  = document.getElementById('card-position-badge');
const cardNumWm     = document.getElementById('card-number-watermark');
const cardName      = document.getElementById('card-player-name');
const cardSeason    = document.getElementById('card-season');
const cardPhoto     = document.getElementById('card-player-photo');
const statValues    = card.querySelectorAll('.stat-value');

const inpName      = document.getElementById('inp-name');
const inpNumber    = document.getElementById('inp-number');
const inpPosition  = document.getElementById('inp-position');
const inpTeam      = document.getElementById('inp-team');
const inpSeason    = document.getElementById('inp-season');

const photoDropZone     = document.getElementById('photo-drop-zone');
const photoInput        = document.getElementById('photo-input');
const dropZoneContent   = document.getElementById('drop-zone-content');
const dropZonePreview   = document.getElementById('drop-zone-preview');
const photoPreviewThumb = document.getElementById('photo-preview-thumb');
const btnBrowse         = document.getElementById('btn-browse');
const btnRemovePhoto    = document.getElementById('btn-remove-photo');

const statInputs   = document.querySelectorAll('input[data-stat]');
const colorPresets = document.querySelectorAll('.preset-swatch');
const colorPrimary   = document.getElementById('color-primary');
const colorSecondary = document.getElementById('color-secondary');
const colorAccent    = document.getElementById('color-accent');
const btnDownload    = document.getElementById('btn-download');

// ── Helpers ────────────────────────────────────────
function debounce(fn, ms) {
  let t;
  return (...args) => {
    clearTimeout(t);
    t = setTimeout(() => fn(...args), ms);
  };
}

function formatStat(val) {
  const n = parseFloat(val);
  if (isNaN(n)) return '—';
  // FG% shows as integer if whole number, else 1 decimal
  return n % 1 === 0 ? String(n) : n.toFixed(1);
}

// ── renderCard ─────────────────────────────────────
function renderCard() {
  // Text fields
  cardName.textContent     = STATE.playerName  || 'PLAYER NAME';
  cardTeamName.textContent = STATE.teamName    || 'TEAM';
  cardPosBadge.textContent = STATE.position    || 'SF';
  cardNumWm.textContent    = '#' + (STATE.jerseyNumber || '00');
  cardSeason.textContent   = STATE.season ? 'SERIES ' + STATE.season : 'SERIES 2024-25';

  // Stats
  statValues.forEach(el => {
    const key = el.dataset.stat;
    el.textContent = formatStat(STATE.stats[key]);
  });

  // Photo
  if (STATE.photoDataUrl) {
    cardPhoto.src = STATE.photoDataUrl;
    cardPhoto.classList.remove('placeholder-active');
  } else {
    cardPhoto.src = PLACEHOLDER_SVG;
    cardPhoto.classList.add('placeholder-active');
  }

  // Colors
  card.style.setProperty('--color-primary',   STATE.colors.primary);
  card.style.setProperty('--color-secondary', STATE.colors.secondary);
  card.style.setProperty('--color-accent',    STATE.colors.accent);
}

// ── Input handlers ─────────────────────────────────
inpName.addEventListener('input', debounce(e => {
  STATE.playerName = e.target.value.toUpperCase();
  renderCard();
}, 50));

inpNumber.addEventListener('input', e => {
  let val = e.target.value.replace(/\D/g, '').slice(0, 2);
  e.target.value = val;
  STATE.jerseyNumber = val || '00';
  renderCard();
});

inpPosition.addEventListener('change', e => {
  STATE.position = e.target.value;
  renderCard();
});

inpTeam.addEventListener('input', debounce(e => {
  STATE.teamName = e.target.value.toUpperCase();
  renderCard();
}, 50));

inpSeason.addEventListener('input', debounce(e => {
  STATE.season = e.target.value;
  renderCard();
}, 100));

// Stat inputs
statInputs.forEach(input => {
  input.addEventListener('input', e => {
    STATE.stats[e.target.dataset.stat] = e.target.value;
    renderCard();
  });
  input.addEventListener('blur', e => {
    const n = parseFloat(e.target.value);
    if (!isNaN(n) && e.target.value !== '') {
      e.target.value = n.toFixed(1);
    }
  });
});

// ── Color presets ──────────────────────────────────
colorPresets.forEach(swatch => {
  swatch.addEventListener('click', () => {
    colorPresets.forEach(s => s.classList.remove('active'));
    swatch.classList.add('active');

    STATE.colors.primary   = swatch.dataset.primary;
    STATE.colors.secondary = swatch.dataset.secondary;
    STATE.colors.accent    = swatch.dataset.accent;

    colorPrimary.value   = STATE.colors.primary;
    colorSecondary.value = STATE.colors.secondary;
    colorAccent.value    = STATE.colors.accent;

    renderCard();
  });
});

colorPrimary.addEventListener('input', e => {
  STATE.colors.primary = e.target.value;
  clearPresetActive();
  renderCard();
});
colorSecondary.addEventListener('input', e => {
  STATE.colors.secondary = e.target.value;
  clearPresetActive();
  renderCard();
});
colorAccent.addEventListener('input', e => {
  STATE.colors.accent = e.target.value;
  clearPresetActive();
  renderCard();
});

function clearPresetActive() {
  colorPresets.forEach(s => s.classList.remove('active'));
}

// ── Photo upload ───────────────────────────────────
function loadImageFile(file) {
  if (!file || !file.type.startsWith('image/')) return;
  const reader = new FileReader();
  reader.onload = evt => {
    STATE.photoDataUrl = evt.target.result;
    photoPreviewThumb.src = evt.target.result;
    dropZoneContent.style.display = 'none';
    dropZonePreview.style.display = 'block';
    renderCard();
  };
  reader.readAsDataURL(file);
}

btnBrowse.addEventListener('click', e => {
  e.stopPropagation();
  photoInput.click();
});

photoDropZone.addEventListener('click', () => {
  if (!STATE.photoDataUrl) photoInput.click();
});

photoInput.addEventListener('change', e => {
  loadImageFile(e.target.files[0]);
  e.target.value = ''; // allow re-selecting same file
});

// Drag and drop
photoDropZone.addEventListener('dragover', e => {
  e.preventDefault();
  photoDropZone.classList.add('drag-over');
});
photoDropZone.addEventListener('dragleave', () => {
  photoDropZone.classList.remove('drag-over');
});
photoDropZone.addEventListener('drop', e => {
  e.preventDefault();
  photoDropZone.classList.remove('drag-over');
  loadImageFile(e.dataTransfer.files[0]);
});

// Remove photo
btnRemovePhoto.addEventListener('click', e => {
  e.stopPropagation();
  STATE.photoDataUrl = null;
  photoInput.value = '';
  dropZonePreview.style.display = 'none';
  dropZoneContent.style.display = 'flex';
  renderCard();
});

// ── Download ───────────────────────────────────────
btnDownload.addEventListener('click', async () => {
  btnDownload.textContent = 'Generating…';
  btnDownload.disabled = true;
  card.classList.add('capturing');

  try {
    const canvas = await html2canvas(card, {
      scale: 3,
      useCORS: true,
      backgroundColor: null,
      logging: false,
      width: card.offsetWidth,
      height: card.offsetHeight,
      windowWidth: card.offsetWidth,
      windowHeight: card.offsetHeight
    });

    const link = document.createElement('a');
    const safeName = (STATE.playerName || 'basketball-card')
      .replace(/[^a-z0-9]/gi, '-')
      .replace(/-+/g, '-')
      .toLowerCase();
    link.download = safeName + '.png';
    link.href = canvas.toDataURL('image/png', 1.0);
    link.click();
  } catch (err) {
    console.error('Download failed:', err);
    alert('Could not generate image. Please try again.');
  } finally {
    card.classList.remove('capturing');
    btnDownload.innerHTML = '<span class="btn-download-icon">&#8681;</span> Download Card (PNG)';
    btnDownload.disabled = false;
  }
});

// ── Init ───────────────────────────────────────────
function init() {
  // Set initial form values
  inpName.value     = '';
  inpNumber.value   = '';
  inpTeam.value     = '';
  inpSeason.value   = '';

  // Render card with defaults
  renderCard();
}

init();
