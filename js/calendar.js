const IGBO_MARKET_DAYS = ['Eke', 'Orie', 'Afọ', 'Nkwọ'];
const REFERENCE_DATE = '2026-10-25';
const REFERENCE_MARKET_INDEX = 2;

// Two modes
const IGBO_NEW_YEAR_TRADITIONAL = '2026-02-15'; // A - Feb start
const IGBO_NEW_YEAR_MODERN = '2026-01-10';      // B - Jan start

let igboMode = localStorage.getItem('igboMode') || 'traditional';
function getCurrentNewYear() {
  return igboMode === 'modern' ? IGBO_NEW_YEAR_MODERN : IGBO_NEW_YEAR_TRADITIONAL;
}
function setIgboMode(mode) {
  igboMode = mode;
  localStorage.setItem('igboMode', mode);
}

const IGBO_MONTHS = [
  'Ọnwa Mbụ', 'Ọnwa Abụọ', 'Ọnwa Atọ', 'Ọnwa Anọ',
  'Ọnwa Ise', 'Ọnwa Isii', 'Ọnwa Asaa', 'Ọnwa Asatọ',
  'Ọnwa Iteghete', 'Ọnwa Iri', 'Ọnwa Iri na Otu',
  'Ọnwa Iri na Abụọ', 'Ọnwa Iri na Atọ'
];

function getMarketDay(dateString) {
  const reference = new Date(REFERENCE_DATE + 'T12:00:00');
  const chosen = new Date(dateString + 'T12:00:00');
  if (isNaN(chosen.getTime())) return 'Invalid date';
  const difference = Math.round((chosen - reference) / 86400000);
  const index = ((REFERENCE_MARKET_INDEX + difference) % 4 + 4) % 4;
  return IGBO_MARKET_DAYS[index];
}

function getIgboDate(dateString) {
  const chosen = new Date(dateString + 'T12:00:00');
  const newYear = new Date(getCurrentNewYear() + 'T12:00:00');
  if (isNaN(chosen.getTime())) return null;
  const diffDays = Math.round((chosen - newYear) / 86400000);
  let daysIntoYear = diffDays;
  let igboYearOffset = 0;
  while (daysIntoYear < 0) { daysIntoYear += 365; igboYearOffset--; }
  while (daysIntoYear >= 365) { daysIntoYear -= 365; igboYearOffset++; }
  if (daysIntoYear === 0) {
    return { marketDay: getMarketDay(dateString), onwa: 'New Year Day', dayInOnwa: 1, onwaIndex: -1, igboYear: 2026 + igboYearOffset, isNewYear: true, mode: igboMode };
  }
  const dayIndex = daysIntoYear - 1;
  const onwaIndex = Math.floor(dayIndex / 28);
  const dayInOnwa = (dayIndex % 28) + 1;
  return { marketDay: getMarketDay(dateString), onwa: IGBO_MONTHS[onwaIndex], dayInOnwa, onwaIndex, igboYear: 2026 + igboYearOffset, isNewYear: false, mode: igboMode };
}
function showMarketDays() { return IGBO_MARKET_DAYS.join(' → '); }

// Educative breakdown
function getIgboBreakdown(dateString) {
  const chosen = new Date(dateString + 'T12:00:00');
  const newYearStr = getCurrentNewYear();
  const newYear = new Date(newYearStr + 'T12:00:00');
  const igbo = getIgboDate(dateString);
  if (!igbo || isNaN(chosen.getTime())) return null;

  const totalDays = Math.round((chosen - newYear) / 86400000);
  const daysInsideMonths = totalDays - 1; // minus New Year extra day
  const fullMonths = Math.floor(daysInsideMonths / 28);
  const remainder = daysInsideMonths % 28;
  const modeLabel = igbo.mode === 'modern' ? 'Modern (Jan 10)' : 'Traditional (Feb 15)';

  return {
    modeLabel,
    newYearStr,
    totalDays,
    fullMonths,
    remainder,
    igbo,
    steps: [
      `1. New Year (${modeLabel}): ${newYearStr} = Ọnwa Mbụ, Day 1`,
      `2. Days from New Year to ${dateString}: ${totalDays} days`,
      `3. Minus New Year extra day: ${totalDays} - 1 = ${daysInsideMonths} days inside months`,
      `4. Full Ọnwa done: ${daysInsideMonths} ÷ 28 = ${fullMonths} full Ọnwa (${fullMonths * 28} days)`,
      `5. You are in Ọnwa #${fullMonths + 1} = ${igbo.onwa}`,
      `6. Day inside that Ọnwa: ${remainder} + 1 = ${igbo.dayInOnwa}`,
      `7. Market day still from Owerri anchor: 2026-10-25 = Afọ, count 4-day cycle to get ${igbo.marketDay}`
    ]
  };
}
