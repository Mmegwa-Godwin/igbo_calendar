function showPage(page) {
  document.querySelectorAll('#converter, #culture, #festivals, #communities, #names, #proverbs, #history')
    .forEach(section => section.classList.add('hidden'));

  const target = document.getElementById(page);
  if (target) {
    target.classList.remove('hidden');

    let backButton = target.querySelector(':scope > .section-back-button');
    if (!backButton) {
      backButton = document.createElement('button');
      backButton.type = 'button';
      backButton.className = 'section-back-button';
      backButton.textContent = '← Back to Home';
      backButton.addEventListener('click', showHome);
      target.prepend(backButton);
    }
  }

  if (page === 'converter') renderCalendarGrid();
  if (page === 'names') renderNames(document.getElementById('name-search')?.value || '');
  if (page === 'proverbs') renderProverbs();
  if (page === 'history') renderHistory();
  if (page === 'festivals') renderFestivals(festivalSearch ? festivalSearch.value : '');
  if (page === 'communities') {
    renderCommunities(communitySearch ? communitySearch.value : '');
    closeCommunityProfile();
  }
}

function localDateString(date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function convertDate() {
  const input = document.getElementById('chosenDate').value;
  const result = document.getElementById('result');

  if (!input) {
    result.textContent = 'Please select a date first.';
    return;
  }

  const date = new Date(input + 'T12:00:00');
  if (isNaN(date.getTime())) {
    result.textContent = 'Please choose a valid date.';
    return;
  }

  const monthDay = input.slice(5);
  const observances = UbochiObservances[monthDay] || [];
  const history = UbochiHistory[monthDay] || [];

  result.replaceChildren();

  const heading = document.createElement('h3');
  heading.textContent = date.toDateString();
  result.appendChild(heading);

  const market = document.createElement('p');
  market.textContent = 'Igbo market day: ' + getMarketDay(input);
  const igbo = getIgboDate(input);
  if (igbo) {
    const onwaLine = document.createElement('p');
    onwaLine.textContent = igbo.isNewYear ? 'Igbo date: New Year Day' : 'Igbo date: ' + igbo.onwa + ', Day ' + igbo.dayInOnwa;
    result.appendChild(onwaLine);
    const shareBtn = document.createElement('button');
    shareBtn.textContent = '📤 Share This Date';
    shareBtn.style.cssText = 'width:100%;margin-top:10px;padding:10px;border-radius:10px;background:#25D366;color:white;font-weight:800;font-size:15px;border:none;cursor:pointer;';
    shareBtn.onclick = () => shareConvertedDate(input);
    result.appendChild(shareBtn);
  }
  result.appendChild(market);

  appendFestivalDetails(result, getFestivalsForDate(input));

  const obsHeading = document.createElement('h4');
  obsHeading.textContent = 'National Observances & Special Days';
  result.appendChild(obsHeading);

  if (observances.length) {
    observances.forEach(item => {
      const title = document.createElement('p');
      title.textContent = item.title + ' (' + item.type + ')';
      result.appendChild(title);

      const description = document.createElement('p');
      description.textContent = item.description;
      result.appendChild(description);
    });
  } else {
    const none = document.createElement('p');
    none.textContent = 'No observance has been added for this date yet.';
    result.appendChild(none);
  }

  const historyHeading = document.createElement('h4');
  historyHeading.textContent = 'On This Day in History';
  result.appendChild(historyHeading);

  if (history.length) {
    history.forEach(item => {
      const title = document.createElement('p');
      title.textContent = item.year + ' — ' + item.title;
      result.appendChild(title);

      const description = document.createElement('p');
      description.textContent = item.description;
      result.appendChild(description);
    });
  } else {
    const none = document.createElement('p');
    none.textContent = 'Historical events for this date will be added as the archive grows.';
    result.appendChild(none);
  }
}

let calendarYear = new Date().getFullYear();
let calendarMonth = new Date().getMonth();

function changeMonth(amount) {
  calendarMonth += amount;

  if (calendarMonth < 0) {
    calendarMonth = 11;
    calendarYear--;
  } else if (calendarMonth > 11) {
    calendarMonth = 0;
    calendarYear++;
  }

  renderCalendarGrid();
}

function renderCalendarGrid() {
  const grid = document.getElementById('calendar-grid');
  const heading = document.getElementById('calendar-month');

  if (!grid || !heading) return;

  const firstDay = new Date(calendarYear, calendarMonth, 1).getDay();
  const daysInMonth = new Date(calendarYear, calendarMonth + 1, 0).getDate();

  heading.textContent = new Date(calendarYear, calendarMonth, 1)
    .toLocaleDateString(undefined, { month: 'long', year: 'numeric' });

  grid.replaceChildren();

  for (let blank = 0; blank < firstDay; blank++) {
    const spacer = document.createElement('div');
    spacer.className = 'calendar-empty';
    spacer.setAttribute('aria-hidden', 'true');
    grid.appendChild(spacer);
  }

  const todayString = localDateString(new Date());

  for (let day = 1; day <= daysInMonth; day++) {
    const date = new Date(calendarYear, calendarMonth, day, 12);
    const dateString = localDateString(date);
    const monthDay = dateString.slice(5);
    const observances = UbochiObservances[monthDay] || [];
    const marketDay = getMarketDay(dateString);

    const festivals = getFestivalsForDate(dateString);

    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'calendar-day';
    button.setAttribute('aria-label',
      date.toDateString() + ', market day ' + marketDay +
      (observances.length ? ', ' + observances.map(item => item.title).join(', ') : ''));

    if (dateString === todayString) button.classList.add('is-today');
    if (observances.length) button.classList.add('has-observance');

    if (festivals.length) button.classList.add('has-festival');

    const number = document.createElement('span');
    number.className = 'day-number';
    number.textContent = day;
    button.appendChild(number);

    if (festivals.length) {
      const marker = document.createElement('span');
      marker.className = 'festival-day-marker';
      marker.textContent = 'Festival';
      button.appendChild(marker);
    }

    const market = document.createElement('span');
    market.className = 'day-market';
    market.textContent = marketDay;
    button.appendChild(market);

    if (observances.length) {
      const marker = document.createElement('span');
      marker.className = 'observance-dot';
      marker.textContent = '●';
      marker.setAttribute('aria-hidden', 'true');
      button.appendChild(marker);
      button.title = observances.map(item => item.title).join(', ');
    }

    button.addEventListener('click', () => {
      document.getElementById('chosenDate').value = dateString;
      convertDate();
    });

    grid.appendChild(button);
  }
}

function renderFestivals(searchTerm = '') {
  const list = document.getElementById('festival-list');
  if (!list) return;

  list.replaceChildren();
  const term = searchTerm.trim().toLocaleLowerCase();

  const matches = UbochiFestivals.filter(festival =>
    [festival.name, festival.localName, festival.community,
     festival.region, festival.category]
      .some(value => value.toLocaleLowerCase().includes(term))
  );

  if (!matches.length) {
    const message = document.createElement('p');
    message.textContent = 'No matching festivals found. Try another name or community.';
    list.appendChild(message);
    return;
  }

  matches.forEach(festival => {
    const card = document.createElement('article');
    card.className = 'festival-card';

    const title = document.createElement('h3');
    title.textContent = festival.name;
    card.appendChild(title);

    const community = document.createElement('p');
    community.className = 'festival-community';
    community.textContent = festival.community + ' • ' + festival.region;
    card.appendChild(community);

    const category = document.createElement('p');
    category.textContent = 'Category: ' + festival.category;
    card.appendChild(category);

    const date = document.createElement('p');
    date.textContent = 'Usual date: ' + festival.usualDate;
    // --- Festival Onwa ---
    const onwaLine = document.createElement('div');
    onwaLine.style.cssText = 'font-size:14px;font-weight:700;color:#241610;background:#fff8e7;border:1px solid #e8dcc3;border-radius:8px;padding:6px 8px;margin-top:6px;';
    let festivalDateStr = festival.date || festival.gregorianDate || '';
    if (!festivalDateStr && festival.usualDate) {
      // 1) 2026-08-15
      let m = festival.usualDate.match(/(\d{4})-(\d{2})-(\d{2})/);
      if (m) festivalDateStr = m[0];
      // 2) "15 August" or "Reported as 1 January"
      if (!festivalDateStr) {
        const months = { january: '01', february: '02', march: '03', april: '04', may: '05', june: '06', july: '07', august: '08', september: '09', october: '10', november: '11', december: '12', jan: '01', feb: '02', mar: '03', apr: '04', jun: '06', jul: '07', aug: '08', sep: '09', sept: '09', oct: '10', nov: '11', dec: '12' };
        const m2 = festival.usualDate.toLowerCase().match(/(\d{1,2})\s+([a-z]+)/);
        if (m2 && months[m2[2]]) {
          const day = m2[1].padStart(2, '0');
          const year = new Date().getFullYear(); // 2026
          festivalDateStr = `${year}-${months[m2[2]]}-${day}`;
        }
      }
    }
    if (festivalDateStr) {
      const g = getIgboDate(festivalDateStr);
      onwaLine.textContent = g ? `Ọnwa: ${g.onwa}, Day ${g.dayInOnwa} • ${g.marketDay} (${g.mode})` : 'Ọnwa: -';
      card.setAttribute('data-festival-date', festivalDateStr);
    } else {
      onwaLine.textContent = 'Ọnwa: Date dey vary by community / moon — check with elders';
      onwaLine.style.fontWeight = '600';
      onwaLine.style.color = '#6b5a4a';
    }
    card.appendChild(onwaLine);
    card.appendChild(date);

    const status = document.createElement('p');
    status.className = 'festival-status';
    status.textContent = festival.dateStatus;
    card.appendChild(status);

    const description = document.createElement('p');
    description.textContent = festival.description;
    card.appendChild(description);

    const details = document.createElement('details');
    const summary = document.createElement('summary');
    summary.textContent = 'Explore cultural details';
    details.appendChild(summary);

    if (festival.activities && festival.activities.length) {
      const heading = document.createElement('p');
      heading.textContent = 'Recorded activities:';
      details.appendChild(heading);

      const activityList = document.createElement('ul');
      festival.activities.forEach(activity => {
        const item = document.createElement('li');
        item.textContent = activity;
        activityList.appendChild(item);
      });
      details.appendChild(activityList);
    } else {
      const pending = document.createElement('p');
      pending.textContent = 'Ceremonies and activities will be added after confirmation from the community.';
      details.appendChild(pending);
    }

    const verification = document.createElement('p');
    verification.className = 'festival-status';
    verification.textContent = 'Research note: ' + festival.verification;
    details.appendChild(verification);

    card.appendChild(details);
    list.appendChild(card);
  });
}

function showHome() {
  document.querySelectorAll('#converter, #culture, #festivals, #communities, #names, #proverbs, #history')
    .forEach(section => section.classList.add('hidden'));

  const profile = document.getElementById('community-profile');
  if (profile) profile.classList.add('hidden');

  document.querySelector('.welcome')?.scrollIntoView({ behavior: 'smooth' });
}

const festivalSearch = document.getElementById('festival-search');
if (festivalSearch) {
  festivalSearch.addEventListener('input', () => {
    renderFestivals(festivalSearch.value);
  });
}

const today = new Date();
const todayString = localDateString(today);

document.getElementById('today').textContent =
  today.toLocaleDateString(undefined, {
    weekday: 'long',
    year: 'numeric',
    month: 'long',
    day: 'numeric'
  });

initializeCommunitySelector();
const todayIgbo = getIgboDate(todayString);
const onwaEl = document.getElementById('onwa');
if (onwaEl && todayIgbo) {
  onwaEl.textContent = todayIgbo.isNewYear ? 'Igbo New Year Day' : todayIgbo.onwa + ', Day ' + todayIgbo.dayInOnwa;
}

if (false && 'serviceWorker' in navigator) { // DISABLED FOR DEV
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js')
      .catch(error => console.error('Offline setup failed:', error));
  });
}


function updateMarketReferenceStatus() {
  const status = document.getElementById('market-reference-status');
  if (!status) return;

  const community = getSelectedCommunity();

  if (!community) {
    status.textContent = 'Community reference unavailable.';
    return;
  }

  if (community.referenceDate && community.referenceMarketDay) {
    status.textContent =
      `Reference: ${community.referenceDate} = ${community.referenceMarketDay}. ` +
      (community.referenceSource || 'Local reference; verification status not recorded.');
  } else {
    status.textContent =
      'Market-day reference not yet recorded for this community.';
  }
}

function refreshMarketDayDisplays() {
  const todayString = localDateString(new Date());
  const market = document.getElementById('market');

  if (market) market.textContent = getMarketDay(todayString);

  updateMarketReferenceStatus();

  const converter = document.getElementById('converter');
  if (converter && !converter.classList.contains('hidden')) {
    renderCalendarGrid();

    const chosen = document.getElementById('chosenDate')?.value;
    if (chosen) convertDate();
  }
}

function initializeCommunitySelector() {
  const selector = document.getElementById('selected-community');
  if (!selector || typeof UbochiCommunities === 'undefined') return;

  selector.replaceChildren();

  UbochiCommunities.forEach(community => {
    const option = document.createElement('option');
    option.value = community.id;
    option.textContent = community.name;
    selector.appendChild(option);
  });

  const selectedId = getSelectedCommunityId();
  const validSelection = UbochiCommunities.some(item => item.id === selectedId);

  if (!validSelection) setSelectedCommunityId('owerri');

  selector.value = validSelection ? selectedId : 'owerri';

  selector.addEventListener('change', () => {
    if (!setSelectedCommunityId(selector.value)) return;
    refreshMarketDayDisplays();
  });

  refreshMarketDayDisplays();
}

function selectCommunity(communityId) {
  if (!setSelectedCommunityId(communityId)) return;

  const selector = document.getElementById('selected-community');
  if (selector) selector.value = communityId;

  refreshMarketDayDisplays();
  showHome();
}

function renderCommunities(searchTerm = "") {
  const list = document.getElementById("community-list");
  if (!list || typeof UbochiCommunities === "undefined") return;

  const term = searchTerm.trim().toLocaleLowerCase();
  const matches = UbochiCommunities.filter(community =>
    [community.name, community.state, community.zone, community.description]
      .some(value => String(value || "").toLocaleLowerCase().includes(term))
  );

  list.replaceChildren();

  if (!matches.length) {
    const empty = document.createElement("p");
    empty.textContent = "No matching communities found.";
    list.appendChild(empty);
    return;
  }

  matches.forEach(community => {
    const card = document.createElement("article");
    card.className = "community-card";

    const title = document.createElement("h3");
    title.textContent = community.name;

    const location = document.createElement("p");
    location.className = "community-location";
    location.textContent = community.state + " · " + community.zone;

    const description = document.createElement("p");
    description.textContent = community.description;

    const status = document.createElement("small");
    status.textContent = community.status;

    const openButton = document.createElement("button");
    openButton.type = "button";
    openButton.className = "community-open-button";
    openButton.textContent = "Explore community";
    openButton.addEventListener("click", () => showCommunityProfile(community.id));

    card.append(title, location, description, status, openButton);
    list.appendChild(card);
  });
}

const communitySearch = document.getElementById("community-search");
if (communitySearch) {
  communitySearch.addEventListener("input", () => {
    renderCommunities(communitySearch.value);
  });
}


function closeCommunityProfile() {
  const panel = document.getElementById("community-profile");
  if (!panel) return;
  panel.classList.add("hidden");
  panel.replaceChildren();
}

function showCommunityProfile(communityId) {
  const panel = document.getElementById("community-profile");
  if (!panel || typeof UbochiCommunities === "undefined") return;

  const community = UbochiCommunities.find(item => item.id === communityId);
  if (!community) return;

  panel.replaceChildren();
  panel.classList.remove("hidden");

  const back = document.createElement("button");
  back.type = "button";
  back.className = "community-back-button";
  back.textContent = "← Back to communities";
  back.addEventListener("click", closeCommunityProfile);

  const heading = document.createElement("h2");
  heading.textContent = community.name;

  const location = document.createElement("p");
  location.textContent = community.state + " · " + community.zone;

  const description = document.createElement("p");
  description.textContent = community.description;

  const useCommunity = document.createElement("button");
  useCommunity.type = "button";
  useCommunity.className = "community-open-button";
  useCommunity.textContent = "Use this community for my calendar";
  useCommunity.addEventListener("click", () => selectCommunity(community.id));

  const heading2 = document.createElement("h3");
  heading2.textContent = "Cultural record";

  const note = document.createElement("p");
  note.textContent =
    "Local market days, festivals, language notes, and history can be added here after confirmation from community members and cultural custodians.";

  const status = document.createElement("p");
  status.className = "community-verification";
  status.textContent = "Record status: " + community.status;

  const marketHeading = document.createElement("h3");
  marketHeading.textContent = "Market-day tradition";

  const marketNote = document.createElement("p");
  marketNote.textContent =
    "Market-day cycles can differ by community. This profile does not assume a universal cycle; a local reference date is needed before calculating dates.";

  panel.append(back, heading, location, description, useCommunity,
               heading2, note, marketHeading, marketNote, status);
  panel.scrollIntoView({ behavior: "smooth", block: "start" });
}
function getFestivalsForDate(dateString) {
  if (typeof UbochiFestivals === "undefined") return [];

  const selectedMonthDay = dateString.slice(5);

  return UbochiFestivals.filter(festival => {
    if (!festival.calendarDate) return false;
    if (festival.calendarDateStatus !== "confirmed") return false;
    return festival.calendarDate === selectedMonthDay;
  });
}

function appendFestivalDetails(container, festivals) {
  if (!festivals.length) return;

  const heading = document.createElement("h4");
  heading.textContent = "Community Festivals & Cultural Events";
  container.appendChild(heading);

  festivals.forEach(festival => {
    const title = document.createElement("p");
    title.className = "calendar-festival-title";
    title.textContent = festival.name + " — " + festival.community;
    container.appendChild(title);

    const note = document.createElement("p");
    note.textContent = festival.description;
    container.appendChild(note);

    const status = document.createElement("small");
    status.textContent = festival.dateStatus || "Date status not recorded";
    container.appendChild(status);
  });
}

// --- NEW: Names, Proverbs, History ---
function renderNames(filter=""){
  const el = document.getElementById('name-list');
  if(!el) return;
  const list = (typeof IGBO_NAMES !== 'undefined' ? IGBO_NAMES : []).filter(n =>
    n.name.toLowerCase().includes(filter.toLowerCase()) ||
    n.meaning.toLowerCase().includes(filter.toLowerCase())
  );
  el.innerHTML = list.map(n => `<div class="festival-item"><h3>${n.name} <small>(${n.gender})</small></h3><p>${n.meaning}</p></div>`).join('') || '<p>No name found.</p>';
}

function renderProverbs(){
  const listEl = document.getElementById('proverb-list');
  if(listEl && typeof IGBO_PROVERBS !== 'undefined'){
    listEl.innerHTML = IGBO_PROVERBS.map(p => `<div class="festival-item"><h3>"${p.igbo}"</h3><p>${p.english}</p></div>`).join('');
  }
  showRandomProverb();
}

function showRandomProverb(){
  const el = document.getElementById('proverb-of-day');
  if(!el || typeof IGBO_PROVERBS === 'undefined') return;
  const p = IGBO_PROVERBS[Math.floor(Math.random()*IGBO_PROVERBS.length)];
  el.innerHTML = `Proverb of the day:<br>"${p.igbo}"<br><span style="font-weight:normal">${p.english}</span>`;
}

function renderHistory(){
  const el = document.getElementById('history-list');
  if(!el || typeof IGBO_HISTORY === 'undefined') return;
  el.innerHTML = IGBO_HISTORY.map(h => `<div class="festival-item"><h3>${h.name} <small>${h.years}</small></h3><p><b>${h.role}</b></p><p>${h.desc}</p></div>`).join('');
}

document.addEventListener('DOMContentLoaded', () => {
  renderNames();
  renderProverbs();
  renderHistory();
  const s = document.getElementById('name-search');
  if(s) s.addEventListener('input', e => renderNames(e.target.value));
});

function updateModeButtons() {
  const t = document.getElementById('btn-traditional');
  const m = document.getElementById('btn-modern');
  if (!t || !m) return;
  const isModern = (typeof igboMode !== 'undefined' && igboMode === 'modern');
  t.style.background = isModern ? '#f6eedc' : '#241610';
  t.style.color = isModern ? '#241610' : 'white';
  m.style.background = isModern ? '#241610' : '#f6eedc';
  m.style.color = isModern ? 'white' : '#241610';
}
function refreshOnwaDisplay() {
  const todayString = localDateString(new Date());
  const todayIgbo = getIgboDate(todayString);
  const onwaEl = document.getElementById('onwa');
  if (onwaEl && todayIgbo) {
    onwaEl.textContent = todayIgbo.isNewYear ? 'Igbo New Year Day' : todayIgbo.onwa + ', Day ' + todayIgbo.dayInOnwa + ' (' + (todayIgbo.mode === 'modern' ? 'Modern' : 'Traditional') + ')';
  }
  updateModeButtons();
}
function switchIgboMode(mode) {
  setIgboMode(mode);
  refreshOnwaDisplay();
  // If converter is open, refresh it too
  const chosen = document.getElementById('chosenDate')?.value;
  if (chosen) convertDate();
  if (document.getElementById('converter') && !document.getElementById('converter').classList.contains('hidden')) renderCalendarGrid();
}
// Call refresh after initial load
setTimeout(refreshOnwaDisplay, 100);

function renderOnwaExplain(dateString) {
  const el = document.getElementById('onwa-steps');
  if (!el) return;
  const b = getIgboBreakdown(dateString);
  if (!b) { el.innerHTML = 'Pick a date to see calculation.'; return; }
  el.innerHTML = b.steps.map(s => '<div style="color:#1a120b;">• ' + s + '</div>').join('')
    + '<div style="margin-top:8px;font-weight:bold;">Result: ' + b.igbo.onwa + ', Day ' + b.igbo.dayInOnwa + ' • ' + b.igbo.marketDay + '</div>';
}
function refreshOnwaDisplayWithExplain() {
  refreshOnwaDisplay();
  renderOnwaExplain(localDateString(new Date()));
}
// Patch switch to also refresh explain
const _origSwitch = switchIgboMode;
switchIgboMode = function(mode) {
  _origSwitch(mode);
  renderOnwaExplain(localDateString(new Date()));
  const chosen = document.getElementById('chosenDate')?.value;
  if (chosen) {
    const b = getIgboBreakdown(chosen);
    const convSteps = document.getElementById('converter-steps');
    if (convSteps && b) convSteps.innerHTML = b.steps.map(s => '<div>• ' + s + '</div>').join('');
  }
};
setTimeout(() => renderOnwaExplain(localDateString(new Date())), 200);

async function shareIgboDate() {
  const todayString = localDateString(new Date());
  const igbo = getIgboDate(todayString);
  const modeLabel = igbo.mode === 'modern' ? 'Modern (Jan)' : 'Traditional (Feb)';
  const text = `Ụbọchị - My Igbo Date\n\n📅 Gregorian: ${todayString}\n🌙 Ọnwa: ${igbo.onwa}, Day ${igbo.dayInOnwa} (${modeLabel})\n🛖 Market Day: ${igbo.marketDay}\n\nCheck yours: https://mmegwa-godwin.github.io/igbo_calendar/`;
  if (navigator.share) {
    try { await navigator.share({ title: 'My Igbo Date', text }); return; } catch(e) {}
  }
  try { await navigator.clipboard.writeText(text); alert('Copied! Paste am for WhatsApp / Status.'); }
  catch(e){ prompt('Copy am:', text); }
}

function getFestivalOnwaText(dateString) {
  try {
    const g = getIgboDate(dateString);
    if (!g) return '';
    return ` • ${g.onwa}, Day ${g.dayInOnwa} • ${g.marketDay}`;
  } catch(e){ return ''; }
}
// Patch festival cards after they render
function enhanceFestivalsWithOnwa() {
  document.querySelectorAll('[data-festival-date]').forEach(el => {
    const d = el.getAttribute('data-festival-date');
    if (!d || el.getAttribute('data-onwa-done')) return;
    el.setAttribute('data-onwa-done','1');
    const span = document.createElement('div');
    span.style.cssText = 'font-size:14px;font-weight:600;color:#241610;margin-top:4px;';
    span.textContent = 'Ọnwa:' + getFestivalOnwaText(d);
    el.appendChild(span);
  });
}
// enhance via renderFestivals directly

async function shareConvertedDate(dateString) {
  const g = getIgboDate(dateString);
  if (!g) return;
  const modeLabel = g.mode === 'modern' ? 'Modern (Jan)' : 'Traditional (Feb)';
  const text = `Ụbọchị - My Igbo Date\n\n📅 Gregorian: ${dateString}\n🌙 Ọnwa: ${g.onwa}, Day ${g.dayInOnwa} (${modeLabel})\n🛖 Market Day: ${g.marketDay}\n\nCheck yours: https://mmegwa-godwin.github.io/igbo_calendar/`;
  if (navigator.share) {
    try { await navigator.share({ title: 'My Igbo Date', text }); return; } catch(e) {}
  }
  try { await navigator.clipboard.writeText(text); alert('Copied! Paste am for WhatsApp / Status.'); }
  catch(e){ prompt('Copy am:', text); }
}
