const $ = id => document.getElementById(id);
const CITIES = [
  ['Singapore', 'Asia/Singapore'], ['London', 'Europe/London'], ['New York', 'America/New_York'],
  ['Los Angeles', 'America/Los_Angeles'], ['Berlin', 'Europe/Berlin'], ['Dubai', 'Asia/Dubai'],
  ['Mumbai', 'Asia/Kolkata'], ['Tokyo', 'Asia/Tokyo'], ['Sydney', 'Australia/Sydney'], ['Sao Paulo', 'America/Sao_Paulo']
];
const picked = new Set(['Asia/Singapore', 'Europe/London', 'America/New_York']);

function parts(ms, zone) {
  const f = new Intl.DateTimeFormat('en-US', {timeZone: zone, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric'});
  const o = {};
  f.formatToParts(new Date(ms)).forEach(p => { if (p.type !== 'literal') o[p.type] = +p.value; });
  return o;
}
// Offset of a zone from UTC, in ms, at a given instant.
function offset(ms, zone) {
  const p = parts(ms, zone);
  return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000;
}
// The instant at which a wall-clock time happens in a zone.
function toInstant(y, mo, d, h, mi, zone) {
  const wall = Date.UTC(y, mo - 1, d, h, mi);
  let t = wall - offset(wall, zone);
  t = wall - offset(t, zone);
  return t;
}
function draw() {
  const [y, mo, d] = ($('date').value || '').split('-').map(Number);
  const [h, mi] = ($('time').value || '').split(':').map(Number);
  $('out').replaceChildren();
  if (!y || isNaN(h)) { $('status').textContent = 'Choose a date and a time.'; $('status').className = 'status bad'; return; }
  const zones = CITIES.filter(c => picked.has(c[1]));
  if (!zones.length) { $('status').textContent = 'Tick at least one city.'; $('status').className = 'status bad'; return; }
  $('status').className = 'status';
  const t = toInstant(y, mo, d, h, mi, $('zone').value);
  $('status').textContent = 'Working hours are 9:00 to 18:00 local time.';
  zones.forEach(([name, zone]) => {
    const p = parts(t, zone);
    const day = new Intl.DateTimeFormat('en-GB', {timeZone: zone, weekday: 'short', day: 'numeric', month: 'short'}).format(new Date(t));
    const hhmm = String(p.hour).padStart(2, '0') + ':' + String(p.minute).padStart(2, '0');
    const kind = p.hour >= 9 && p.hour < 18 ? ['ok', 'Working hours'] : (p.hour >= 7 && p.hour < 9) || (p.hour >= 18 && p.hour < 22) ? ['edge', 'Early or evening'] : ['night', 'Night'];
    const li = document.createElement('li'); li.className = kind[0];
    const a = document.createElement('span'); a.className = 'city'; a.textContent = name;
    const b = document.createElement('span'); b.className = 'when'; b.textContent = hhmm + ', ' + day;
    const c = document.createElement('span'); c.className = 'tag'; c.textContent = kind[1];
    li.append(a, b, c); $('out').append(li);
  });
}
CITIES.forEach(([name, zone]) => {
  const o = document.createElement('option'); o.value = zone; o.textContent = name; $('zone').append(o);
  const l = document.createElement('label'); const c = document.createElement('input');
  c.type = 'checkbox'; c.checked = picked.has(zone);
  c.onchange = () => { c.checked ? picked.add(zone) : picked.delete(zone); draw(); };
  l.append(c, ' ' + name); $('cities').append(l);
});
$('zone').value = 'Asia/Singapore';
const now = new Date();
$('date').value = now.getFullYear() + '-' + String(now.getMonth() + 1).padStart(2, '0') + '-' + String(now.getDate()).padStart(2, '0');
['date', 'time', 'zone'].forEach(id => $(id).oninput = draw);
draw();
