/**
 * Categorias principais + subcategorias (após ":" no texto original).
 * `category_code` armazenado = folha: `grupoId` ou `grupoId__slug(sub)`.
 */

export interface ExpenseCategoryGroup {
  /** Identificador estável (Supabase / armazenamento) */
  id: string
  /** Texto do botão principal */
  label: string
  /** Subcategorias; vazio = ao tocar salva só o grupo */
  subLabels: string[]
}

/** Grupos principais mostrados antes do botão “+” no cadastro rápido (PRÉ OBRA em diante ficam ocultos até expandir). */
export const EXPENSE_CATEGORY_PRIMARY_VISIBLE_COUNT = 7

export const EXPENSE_CATEGORY_GROUPS: ExpenseCategoryGroup[] = [
  { id: 'mao_de_obra', label: 'MÃO DE OBRA', subLabels: [] },
  {
    id: 'material_construcao',
    label: 'MATERIAL DE CONSTRUÇÃO',
    subLabels: [],
  },
  {
    id: 'piso',
    label: 'PISO',
    subLabels: ['PORCELANATO', 'MARMORARIA'],
  },
  {
    id: 'eletrica',
    label: 'ELÉTRICA',
    subLabels: ['INSTALAÇÃO ELÉTRICA', 'ACABAMENTO ELÉTRICO'],
  },
  {
    id: 'hidraulica',
    label: 'HIDRÁULICA',
    subLabels: ['INSTALAÇÃO HIDRÁULICA', 'ACABAMENTO HIDRÁULICO'],
  },
  {
    id: 'acabamento',
    label: 'ACABAMENTO',
    subLabels: ['GESSO', 'PINTURA', 'JARDINAGEM', 'PISOS'],
  },
  { id: 'ferragem', label: 'FERRAGEM', subLabels: [] },
  {
    id: 'pre_obra',
    label: 'PRÉ OBRA',
    subLabels: ['TERRENO', 'PROJETO', 'LEGALIZAÇÃO'],
  },
  { id: 'diversos', label: 'DIVERSOS', subLabels: [] },
  {
    id: 'servicos',
    label: 'SERVIÇOS',
    subLabels: ['LUZ', 'AGUA/ESGOTO', 'INTERNET'],
  },
  {
    id: 'locacoes',
    label: 'LOCAÇÕES',
    subLabels: ['MAQUINAS', 'ESCORAS/ANDAIMES'],
  },
  { id: 'terraplanagem', label: 'TERRAPLANAGEM', subLabels: [] },
]

const GROUP_BY_ID = new Map(
  EXPENSE_CATEGORY_GROUPS.map((g) => [g.id, g] as const),
)

/** Slug estável para compor o código da folha */
export function slugifyLabel(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
}

/** Código folha: só grupo, ou grupo__slug_sub */
export function buildLeafCategoryCode(
  groupId: string,
  subLabel?: string | null,
): string {
  const g = GROUP_BY_ID.get(groupId)
  if (!g) return groupId
  if (!subLabel || g.subLabels.length === 0) return groupId
  return `${groupId}__${slugifyLabel(subLabel)}`
}

export function parseLeafCategoryCode(code: string): {
  groupId: string
  subSlug: string | null
} {
  const sep = '__'
  const idx = code.indexOf(sep)
  if (idx === -1) return { groupId: code, subSlug: null }
  return {
    groupId: code.slice(0, idx),
    subSlug: code.slice(idx + sep.length),
  }
}

/** Label completo para UI e relatórios */
export function getCategoryLabel(code: string): string {
  const { groupId, subSlug } = parseLeafCategoryCode(code)
  const g = GROUP_BY_ID.get(groupId)
  if (!g) return code
  if (!subSlug || g.subLabels.length === 0) return g.label
  const sub = g.subLabels.find((s) => slugifyLabel(s) === subSlug)
  return sub ? `${g.label} · ${sub}` : `${g.label} · ${subSlug}`
}

/** Cor por grupo principal (gráficos) */
export const CATEGORY_GROUP_CHART_COLORS: Record<string, string> = {
  mao_de_obra: '#1d4ed8',
  material_construcao: '#2563eb',
  piso: '#7c3aed',
  eletrica: '#ca8a04',
  hidraulica: '#0891b2',
  acabamento: '#0d9488',
  ferragem: '#64748b',
  pre_obra: '#c2410c',
  diversos: '#475569',
  servicos: '#ea580c',
  locacoes: '#9333ea',
  terraplanagem: '#15803d',
}

export function chartColorForCategoryCode(code: string): string {
  const { groupId } = parseLeafCategoryCode(code)
  return CATEGORY_GROUP_CHART_COLORS[groupId] ?? '#64748b'
}

/** Nome só da subcategoria (para fatias do gráfico de detalhe). */
export function getSubcategoryOnlyLabel(leafCode: string): string {
  const { groupId, subSlug } = parseLeafCategoryCode(leafCode)
  const g = GROUP_BY_ID.get(groupId)
  if (!g || !subSlug) return g?.label ?? leafCode
  const sub = g.subLabels.find((s) => slugifyLabel(s) === subSlug)
  return sub ?? subSlug
}

/** Agrega despesas por grupo principal (ACABAMENTO soma todas as subs, etc.). */
export function aggregateByPrimaryGroup(
  items: Array<{ category_code: string; amount_cents: number }>,
): { code: string; name: string; value: number }[] {
  const map = new Map<string, number>()
  for (const row of items) {
    const { groupId } = parseLeafCategoryCode(
      migrateLegacyCategoryCode(row.category_code),
    )
    map.set(groupId, (map.get(groupId) ?? 0) + row.amount_cents)
  }
  return [...map.entries()]
    .filter(([, v]) => v > 0)
    .map(([groupId, value]) => ({
      code: groupId,
      name: GROUP_BY_ID.get(groupId)?.label ?? groupId,
      value,
    }))
    .sort((a, b) => b.value - a.value)
}

/** Fatias por folha (sub), só para despesas já filtradas ao grupo `groupId`. */
export function aggregateSubsWithinGroup(
  items: Array<{ category_code: string; amount_cents: number }>,
  groupId: string,
): { code: string; name: string; value: number }[] {
  const g = GROUP_BY_ID.get(groupId)
  if (!g || g.subLabels.length === 0) return []
  const map = new Map<string, number>()
  for (const row of items) {
    const { groupId: gid } = parseLeafCategoryCode(
      migrateLegacyCategoryCode(row.category_code),
    )
    if (gid !== groupId) continue
    const code = row.category_code
    map.set(code, (map.get(code) ?? 0) + row.amount_cents)
  }
  return [...map.entries()]
    .filter(([, v]) => v > 0)
    .map(([code, value]) => ({
      code,
      name: getSubcategoryOnlyLabel(code),
      value,
    }))
    .sort((a, b) => b.value - a.value)
}

/** Paleta de fatias para o gráfico de subs (tons a partir da cor do grupo). */
export function subSlicePaletteForGroup(groupId: string, count: number): string[] {
  const base = CATEGORY_GROUP_CHART_COLORS[groupId] ?? '#64748b'
  const out: string[] = []
  for (let i = 0; i < count; i += 1) {
    const t = count <= 1 ? 0.5 : i / (count - 1)
    out.push(mixTowardWhite(base, 0.22 + t * 0.55))
  }
  return out
}

function mixTowardWhite(hex: string, amount: number): string {
  const h = hex.replace('#', '')
  if (h.length !== 6) return hex
  const r = Number.parseInt(h.slice(0, 2), 16)
  const g = Number.parseInt(h.slice(2, 4), 16)
  const b = Number.parseInt(h.slice(4, 6), 16)
  const m = Math.min(1, Math.max(0, amount))
  const rr = Math.round(r + (255 - r) * m)
  const gg = Math.round(g + (255 - g) * m)
  const bb = Math.round(b + (255 - b) * m)
  const to = (n: number) => n.toString(16).padStart(2, '0')
  return `#${to(rr)}${to(gg)}${to(bb)}`
}

/** Todas as folhas para filtros / selects */
export function getAllLeafCategoryCodes(): string[] {
  const out: string[] = []
  for (const g of EXPENSE_CATEGORY_GROUPS) {
    if (g.subLabels.length === 0) {
      out.push(g.id)
    } else {
      for (const sub of g.subLabels) {
        out.push(buildLeafCategoryCode(g.id, sub))
      }
    }
  }
  return out
}

/** Migra códigos antigos do MVP para o novo modelo */
export function migrateLegacyCategoryCode(code: string): string {
  const legacy: Record<string, string> = {
    material: 'material_construcao',
    mao_de_obra: 'mao_de_obra',
    equipamentos: 'locacoes__maquinas',
    documentacao: 'pre_obra__projeto',
    transporte: 'diversos',
    outros: 'diversos',
  }
  return legacy[code] ?? code
}
