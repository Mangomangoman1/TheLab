import family from './family.json' with { type: 'json' }
import reviewed from './study.json' with { type: 'json' }

export const familyCode = 'MDUDP-50AEN8-BA9B'
export const register =
  'https://www.aham.org/DownloadableFiles/Verification%20Programs%20Company%20Listing/2025-Dehumidifier-Verification-Program-List-of-Models.pdf'
export const definitions =
  'https://www.aham.org/DownloadableFiles/AHAMVerificationProgramsProceduralGuidePart1Rev3.2_Final.pdf#page=8'
export const familyURL = '/families/' + familyCode.toLowerCase() + '/'
export const boardSource =
  'https://www.reliableparts.ca/product/17120100A04094-DEHUMIDIFIER-MAIN-CONTROL-BO'
export const caseURL = '/investigations/shared-board/'
export const motorURL = '/investigations/two-motors/'
export const modelURL = (code: string) => '/models/' + code.toLowerCase() + '/'
export const partURL = (id: string) => '/parts/' + id.toLowerCase() + '/'
export const pairURL = (a: string, b: string) =>
  '/compare/' + a.toLowerCase() + '-vs-' + b.toLowerCase() + '/'
export const reviewDate = 'December 12, 2026'

export const components = {
  board: [
    'Main control board',
    'Runs the controls and responds to the sensors. A replacement board number alone cannot tell us which firmware a unit shipped with.',
  ],
  motor: [
    'Fan motor',
    'Drives the fan that moves room air over the coils. The same motor can sound different in a different enclosure.',
  ],
  sensor: [
    'Humidity sensor',
    'Measures moisture in the air. The controller uses that reading to decide when to run.',
  ],
  compressor: [
    'Compressor',
    'Circulates refrigerant so moisture can condense on a cold coil. Different catalog numbers do not establish a difference in reliability.',
  ],
  filter: [
    'Air filter',
    'Screens out dust before it reaches the coils. A shared filter number says little about the rest of the machine.',
  ],
  tank: [
    'Water tank',
    'Collects the water removed from the air. A shared tank listing does not tell you whether the unit can pump water uphill.',
  ],
} as const
export type ComponentKey = keyof typeof components
export const keys = Object.keys(components) as ComponentKey[]
export const familyRows = family.map(([brand, code]) => ({ brand, code }))
export const brands = [...new Set(familyRows.map((m) => m.brand))]
export const models = reviewed.map((r) => {
  const record = familyRows.find((f) => f.code === r.code)
  if (!record) throw Error('Missing family record for ' + r.code)
  const energy =
    r.energyId === 2508217
      ? 'https://linqcdn.avbportal.com/documents/b6ed84f3-074c-4a91-9e3b-cb04f5b8b697.pdf'
      : 'https://www.energystar.gov/productfinder/product/certified-dehumidifiers/details/' +
        r.energyId +
        '/export/pdf' +
        ([2375302, 2370899].includes(r.energyId) ? '' : '/download')
  return { ...record, ...r, energy }
})
export type Model = (typeof models)[number]
export const studied = (code: string) => models.find((m) => m.code === code)
export const parts = keys.flatMap((key) => {
  const ids = [...new Set(models.flatMap((m) => m.parts[key]))]
  return ids.map((id) => ({
    id,
    key,
    title: components[key][0],
    description: components[key][1],
    matches: models.filter((m) => m.parts[key].includes(id)),
  }))
})
export const matching = (m: Model, k: ComponentKey, id: string) =>
  m.parts[k].length > 1 && m.parts[k].includes(id)
export const compareRows = (a: Model, b: Model) =>
  keys.map((key) => {
    const left = a.parts[key],
      right = b.parts[key]
    const status =
      left.length > 1 || right.length > 1 ? 'Check' : left[0] === right[0] ? 'Match' : 'Different'
    return { key, name: components[key][0], left, right, status }
  })
export const pairs = models.flatMap((left) =>
  models.filter((r) => r !== left).map((right) => ({ left, right })),
)
export const investigations = [
  {
    title: 'How much can a badge tell you?',
    href: caseURL,
    number: '01',
    image: 'board',
    summary:
      'Two Mideas and a Pelonis share a rating. Follow the control board and the brands pair up in an unexpected way.',
  },
  {
    title: 'One model, two possible motors',
    href: motorURL,
    number: '02',
    image: 'whole',
    summary:
      'A second motor number turned up in one catalog. Here’s what it changes for a buyer and how we record the uncertainty.',
  },
]
export const library = [
  ...familyRows.map(({ brand, code }) => ({
    kind: 'Model',
    title: brand + ' dehumidifier',
    id: code,
    href: modelURL(code),
    detail: studied(code) ? 'Parts reviewed' : 'Family listing',
    brand,
  })),
  ...parts.map(({ title, id, matches }) => ({
    kind: 'Part',
    title,
    id,
    href: partURL(id),
    detail: matches.length + ' ' + (matches.length === 1 ? 'model' : 'models'),
    brand: matches.map((m) => m.brand).join('|'),
  })),
  {
    kind: 'Family',
    title: 'Portable dehumidifiers',
    id: familyCode,
    href: familyURL,
    detail: '16 brands',
    brand: brands.join('|'),
  },
]
export const searchEntries = [
  ...library,
  ...investigations.map((i) => ({
    kind: 'Investigation',
    title: i.title,
    id: 'Study ' + i.number,
    href: i.href,
    detail: '',
    brand: '',
  })),
]

export type Citation = [string, string]
export const familySources: Citation[] = [
  ['Object Lab · 2025 family entries and historical ratings', '/evidence/'],
  ['AHAM · 2025 model list (original PDF, may be offline)', register],
  ['AHAM · Verification guide §1.2 (original PDF, may be offline)', definitions],
]
export function modelSources(m: Model): Citation[] {
  const citations: Citation[] = [
    [m.brand + ' · ' + m.code + ' product page', m.manufacturerPage],
    ['Appliance Factory Parts · ' + m.code, m.catalog],
    [
      'ENERGY STAR · ' + m.energyId + (m.reference.includes('dcseu') ? ' via DCSEU' : ' archived PDF'),
      m.reference,
    ],
  ]
  if (m.warehouse) citations.push(['PartsWarehouse · ' + m.code, m.warehouse])
  return citations
}
