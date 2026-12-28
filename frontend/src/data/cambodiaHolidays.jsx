const FIXED_RULES = [
  { md: '01-01', en: "International New Year's Day", km: 'ទិវាចូលឆ្នាំសកល' },
  { md: '01-07', en: 'Victory over Genocide Day', km: 'ទិវាជ័យជម្នះលើរបបប្រល័យពូជសាសន៍' },
  { md: '03-08', en: "International Women's Day", km: 'ទិវាអន្តរជាតិនារី' },
  { md: '05-01', en: 'International Labour Day', km: 'ទិវាពលកម្មអន្តរជាតិ' },
  { md: '05-14', en: "King Norodom Sihamoni's Birthday", km: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្មព្រះមហាក្សត្រ' },
  { md: '06-18', en: "Queen Mother's Birthday", km: 'ព្រះរាជពិធីបុណ្យចម្រើនព្រះជន្មព្រះវររាជមាតា' },
  { md: '09-24', en: 'Constitution Day', km: 'ទិវារំលឹកខួបនៃការប្រកាសរដ្ឋធម្មនុញ្ញ' },
  { md: '10-15', en: 'Commemoration of Late King Father', km: 'ទិវាប្រារព្ធពិធីគោរពព្រះវិញ្ញាណក្ខន្ធព្រះបរមរតនកោដ្ឋ' },
  { md: '10-29', en: "King Norodom Sihamoni's Coronation Day", km: 'ព្រះរាជពិធីគ្រងរាជសម្បត្តិ' },
  { md: '11-09', en: 'Independence Day', km: 'បុណ្យឯករាជ្យជាតិ' },
  { md: '12-29', en: 'Peace Day', km: 'ទិវាសន្តិភាពនៅកម្ពុជា' },
]

// Only lunar/movable dates (Sub-Decree No. 198 style) that cannot be derived purely from MM-DD
const MOVABLE_HOLIDAYS = {
  2026: {
    '2026-11-24': { en: 'Water Festival / Bon Om Touk (Day 2)', km: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)' },
    '2026-11-25': { en: 'Water Festival / Bon Om Touk (Day 3)', km: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)' },
  },
  2027: {
    '2027-04-14': { en: 'Khmer New Year (Day 1)', km: 'បុណ្យចូលឆ្នាំខ្មែរ (ថ្ងៃទី១)' },
    '2027-04-15': { en: 'Khmer New Year (Day 2)', km: 'បុណ្យចូលឆ្នាំខ្មែរ (ថ្ងៃទី២)' },
    '2027-04-16': { en: 'Khmer New Year (Day 3)', km: 'បុណ្យចូលឆ្នាំខ្មែរ (ថ្ងៃទី៣)' },
    '2027-05-20': { en: 'Visak Bochea Day', km: 'ពិធីបុណ្យវិសាខបូជា' },
    '2027-05-24': { en: 'Royal Ploughing Ceremony', km: 'ព្រះរាជពិធីច្រត់ព្រះនង្គ័ល' },
    '2027-09-29': { en: 'Pchum Ben Festival (Day 1)', km: 'បុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី១)' },
    '2027-09-30': { en: 'Pchum Ben Festival (Day 2)', km: 'បុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី២)' },
    '2027-10-01': { en: 'Pchum Ben Festival (Day 3)', km: 'បុណ្យភ្ជុំបិណ្ឌ (ថ្ងៃទី៣)' },
    '2027-11-12': { en: 'Water Festival / Bon Om Touk (Day 1)', km: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី១)' },
    '2027-11-13': { en: 'Water Festival / Bon Om Touk (Day 2)', km: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី២)' },
    '2027-11-14': { en: 'Water Festival / Bon Om Touk (Day 3)', km: 'ព្រះរាជពិធីបុណ្យអុំទូក (ថ្ងៃទី៣)' },
  },
}

const yearCache = new Map()

export function getCambodiaHolidaysForYear(year) {
  const numYear = Number(year)
  if (yearCache.has(numYear)) return yearCache.get(numYear)

  const map = {}
  for (const rule of FIXED_RULES) {
    map[`${numYear}-${rule.md}`] = { en: rule.en, km: rule.km }
  }

  const movable = MOVABLE_HOLIDAYS[numYear]
  if (movable) {
    Object.assign(map, movable)
  }

  yearCache.set(numYear, map)
  return map
}

export function getHolidayLabel(iso, lang = 'en') {
  if (!iso || typeof iso !== 'string') return null
  const year = Number(iso.slice(0, 4))
  if (!year) return null

  const yearHolidays = getCambodiaHolidaysForYear(year)
  const entry = yearHolidays[iso]
  if (!entry) return null
  if (typeof entry === 'string') return entry
  return entry[lang] || entry.en
}