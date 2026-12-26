// ==========================================================
// CYE Portfolios — EDIT MEMBER DETAILS HERE
// Each card shows: photo, name (optional), designation, Gmail.
// No photo yet? Use photo: 'images/male-placeholder.svg' for a blank male frame.
// To add a photo: put the image in the /images folder and set photo: 'images/filename.jpg'
// Replace each gmail with the member's real address.
// ==========================================================
const TEAM = {
  advisors: [
    { name: 'Mr Bidyasing Hanse', role: 'Advisor', short: 'A', gmail: 'bidyahanse22@gmail.com', photo: 'images/advisor-bidyasing-hanse.jpg' },
    { name: 'Mr Dhonsing Bey',    role: 'Advisor', short: 'A', gmail: 'dhonsingbey19@gmail.com', photo: 'images/male-placeholder.svg' },
    { name: 'Mr Jiten Phangcho',  role: 'Advisor', short: 'A', gmail: 'jitenphangcho@gmail.com', photo: 'images/male-placeholder.svg' },
  ],
  president: [
    { name: 'Mr Giten Phangcho',   role: 'President',      short: 'P',  gmail: 'phangchosbrother@gmail.com', photo: 'images/president-giten-phangcho.jpg' },
  ],
  vicePresidents: [
    { name: 'Mr Heatsing Teron',   role: 'Vice President', short: 'VP', gmail: 'heatsingteron@gmail.com',    photo: 'images/male-placeholder.svg' },
    { name: 'Mr Longki Phangcho',  role: 'Vice President', short: 'VP', gmail: 'longkiphangcho23@gmail.com', photo: 'images/male-placeholder.svg' },
  ],
  generalSec: [
    { name: 'Mr Babu Phangcho',    role: 'Assistant Secretary', short: 'AS', gmail: 'babuphangchos@gmail.com',  photo: 'images/male-placeholder.svg' },
    { name: 'Mr Babusing Phangcho', role: 'General Secretary',  short: 'GS', gmail: 'babusingbuh@gmail.com',    photo: 'images/gensec-babusing-phangcho.jpg' },
    { name: 'Mr Maising Lekthe',   role: 'Assistant Secretary', short: 'AS', gmail: 'maisinglekthe2@gmail.com', photo: 'images/male-placeholder.svg' },
  ],
  secretaries: [
    { name: 'Mr Zhemjony Teron',   role: 'Finance Secretary',    short: 'FS',  gmail: 'jamesteron@gmail.com',    photo: 'images/finance-zhemjony-teron.jpg' },
    { name: 'Mr Indrojit Tokbi',   role: 'Organising Secretary', short: 'OS',  gmail: 'indrojittokbi@gmail.com', photo: 'images/male-placeholder.svg' },
    { name: 'Mr Dhonsing Teron',   role: 'Office Secretary',     short: 'OfS', gmail: 'dhonsingteron@gmail.com', photo: 'images/male-placeholder.svg' },
  ],
};

const TIERS = [
  { key: 'advisors', label: 'Advisors', cls: 'advisor' },
  { key: 'president', label: 'President', cls: 'lead' },
  { key: 'vicePresidents', label: 'Vice Presidents', cls: '' },
  { key: 'generalSec', label: 'General & Assistant Secretaries', cls: 'sec' },
  { key: 'secretaries', label: 'Secretaries', cls: 'sec' },
];

function esc(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
}

function card(m, cls) {
  const avatar = m.photo ? `<img src="${esc(m.photo)}" alt="${esc(m.name || m.role)}">` : esc(m.short);
  return `
    <div class="member ${cls}">
      <div class="member-inner">
        <span class="shine"></span>
        <div class="avatar">${avatar}</div>
        ${m.name ? `<h3 class="m-name">${esc(m.name)}</h3>` : ''}
        <p class="designation">${esc(m.role)}</p>
        ${m.gmail ? `<a class="gmail" href="mailto:${esc(m.gmail)}"><span aria-hidden="true">&#9993;</span> <span>${esc(m.gmail).replace('@', '<wbr>@')}</span></a>` : ''}
      </div>
    </div>`;
}

const org = document.getElementById('org');
org.innerHTML = TIERS.map(t => `
  <div class="tier reveal">
    <div class="tier-label">${t.label}</div>
    <div class="tier-row">${TEAM[t.key].map(m => card(m, t.cls)).join('')}</div>
  </div>`).join('');

// Re-run reveal observer for injected tiers
const io = new IntersectionObserver(es => es.forEach(e => {
  if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
}), { threshold: 0.1 });
org.querySelectorAll('.reveal').forEach(el => io.observe(el));

// 3D tilt effect on each card
const canHover = window.matchMedia('(hover: hover)').matches;
if (canHover) {
  org.querySelectorAll('.member').forEach(el => {
    const inner = el.querySelector('.member-inner');
    el.addEventListener('pointermove', e => {
      const r = el.getBoundingClientRect();
      const x = (e.clientX - r.left) / r.width;
      const y = (e.clientY - r.top) / r.height;
      inner.style.transform = `rotateY(${(x - 0.5) * 22}deg) rotateX(${(0.5 - y) * 22}deg) translateZ(10px)`;
      inner.style.setProperty('--mx', x * 100 + '%');
      inner.style.setProperty('--my', y * 100 + '%');
    });
    el.addEventListener('pointerleave', () => { inner.style.transform = ''; });
  });
}
