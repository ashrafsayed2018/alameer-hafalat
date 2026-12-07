// Duplicate article slug → the article that replaces it (301).
// Add a line here when merging articles that compete for the same keyword.
export const DUPLICATE_REDIRECTS = {
  'تأجير-كراسي-وطاولات-للأعراس-والحفلات-الفخمة-في-الكويت':
    'تأجير-طاولات-وكراسي-للمناسبات-العائلية-بالكويت',
  'افضل-خدمات-تاءجير-زينة-الافراح-في-حولي':
    'أفضل-خدمات-تأجير-زينة-الأفراح-في-حولي-لجعل-مناسبتك-ساحرة',
}

const normalize = (value = '') => {
  try {
    return decodeURIComponent(String(value)).normalize('NFC').trim()
  } catch {
    return String(value).normalize('NFC').trim()
  }
}

const NORMALIZED = new Map(
  Object.entries(DUPLICATE_REDIRECTS).map(([from, to]) => [normalize(from), to])
)

export const getDuplicateTarget = (slug) => NORMALIZED.get(normalize(slug)) || null
