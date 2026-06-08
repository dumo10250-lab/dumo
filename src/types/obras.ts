export const OBRA_IDS = ['alta_ville', 'vila_santi', 'sao_marcos'] as const

export type ObraId = (typeof OBRA_IDS)[number]

export const OBRA_LABEL: Record<ObraId, string> = {
  alta_ville: 'Alta Ville',
  vila_santi: 'Vila Santi',
  sao_marcos: 'São Marcos',
}

/** Slug na URL */
export const OBRA_ROUTE_SLUG: Record<ObraId, string> = {
  alta_ville: 'alta-ville',
  vila_santi: 'vila-santi',
  sao_marcos: 'sao-marcos',
}

const SLUG_TO_OBRA = Object.fromEntries(
  OBRA_IDS.map((id) => [OBRA_ROUTE_SLUG[id], id]),
) as Record<string, ObraId>

export function obraIdFromRouteSlug(slug: string | undefined): ObraId | null {
  if (!slug) return null
  return SLUG_TO_OBRA[slug] ?? null
}

export function isObraId(value: string): value is ObraId {
  return (OBRA_IDS as readonly string[]).includes(value)
}

export const DEFAULT_OBRA_ID: ObraId = 'alta_ville'

export const OBRA_CHART_COLOR: Record<ObraId, string> = {
  alta_ville: '#0369a1',
  vila_santi: '#7c3aed',
  sao_marcos: '#0d9488',
}
