import { familyCode, register, reviewDate, familyRows, models, components } from '../data/catalog'
export function GET() {
  const data = {
    collection: 'US portable dehumidifiers',
    reviewed: reviewDate,
    scope:
      'Historical document research. Listed service numbers do not establish interchangeability or original hardware. Multiple numbers in a field are unresolved alternatives.',
    family: { relatedBasicModel: familyCode, source: register, year: 2025, listings: familyRows },
    fields: {
      capacity: 'pints per day',
      efficiency: 'integrated energy factor in L/kWh',
      captured: 'ENERGY STAR document date',
      energy: 'historical source URL, may be offline',
      reference: 'secondary listing or PDF copy',
      parts: 'published replacement identifiers',
    },
    components: Object.fromEntries(Object.entries(components).map(([key, [name]]) => [key, name])),
    models,
  }
  return Response.json(data)
}
