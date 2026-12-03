// Presentation estimates only: these palettes are not measured SRM/EBC values.
const palettes = Object.freeze(Object.fromEntries(Object.entries({
  pale: ['#f9ce55', '#e5a313', '#fff3d7'],
  golden: ['#efb33b', '#c87a0b', '#f9e7bd'],
  hazy: ['#ffbc52', '#e58114', '#fff0d0'],
  amber: ['#d67c24', '#a13d10', '#f5d4a0'],
  red: ['#bc4f24', '#75250e', '#f4cfa0'],
  brown: ['#865028', '#49230e', '#e8c49a'],
  dark: ['#39251c', '#150d0b', '#d7a977'],
  rose: ['#e99788', '#bc575d', '#fbe7dc'],
  unknown: ['#d7ae69', '#a47a3d', '#f5e9d5']
}).map(([key, [light, deep, foam]]) => [key, Object.freeze({ key, light, deep, foam })])))

export function beerAppearance(product) {
  const style = [product?.category?.category_name, product?.declared_category]
    .find((value) => typeof value === 'string' && value.trim())?.toLowerCase().trim() ?? ''
  // Match distinctive style modifiers before broad family names.
  if (/\b(stout|porter|schwarzbier|black (?:ipa|ale|lager)|dark (?:lager|ale)|dunkles bock|dunkler bock)\b/u.test(style)) return palettes.dark
  if (/\b(brown|dunkel|dubbel|quadrupel|doppelbock|old ale|wee heavy)\b/u.test(style)) return palettes.brown
  if (/\b(flanders red|red (?:ale|ipa|lager)|irish red)\b/u.test(style)) return palettes.red
  if (/\b(amber|märzen|marzen|vienna|altbier|bitter|barley ?wine|scottish ale)\b/u.test(style)) return palettes.amber
  if (/\b(hazy|juicy|new england|neipa|hefeweizen|witbier|wheat|white ipa|weissbier|weizen)\b/u.test(style)) return palettes.hazy
  if (/\b(kriek|raspberry|cherry|framboise)\b/u.test(style)) return palettes.rose
  if (/\b(pils(?:ener|ner)?|helles|kölsch|kolsch|light lager|pale lager|cream ale|blonde|blond)\b/u.test(style)) return palettes.pale
  if (/\b(ipa|india pale ale|pale ale|golden|lager|saison|tripel|gose|berliner weisse|lambic|sour)\b/u.test(style)) return palettes.golden
  return palettes.unknown
}

// Only same-origin paths and credential-free HTTPS URLs are eligible. This is
// a display guard, not proof that a URL belongs to an approved brewery asset.
export function safeBeerImageSource(value) {
  if (typeof value !== 'string' || !value.trim() || value.length > 2048 || [...value].some((character) => character === '\\' || character.codePointAt(0) < 32 || character.codePointAt(0) === 127)) return null
  const source = value.trim()
  if (source.startsWith('/') && !source.startsWith('//')) return source
  try {
    const url = new URL(source)
    if (url.protocol === 'https:' && !url.username && !url.password) return source
  } catch { return null }
  return null
}

export function breweryWordmark(name) {
  const text = typeof name === 'string' ? name.trim().replace(/\s+/gu, ' ') : ''
  const characters = [...(text || 'Pourfolio')]
  return characters.length > 42 ? characters.slice(0, 39).join('') + '…' : characters.join('')
}
