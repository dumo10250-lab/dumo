import {
  Cell,
  Label,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts'
import { formatBRLFromCents } from '../../lib/utils'
import {
  chartColorForCategoryCode,
  getCategoryLabel,
} from '../../types/categories'
import type { ExpenseCategoryCode } from '../../types/types'

export interface CategorySlice {
  code: ExpenseCategoryCode
  name: string
  value: number
}

export interface CategoryDistributionChartProps {
  data: CategorySlice[]
  subtitle?: string
  /** Título do card (padrão: Por categoria) */
  title?: string
  /** Cores por fatia (mesma ordem de `data`); se omitido, usa cor do grupo por código */
  sliceFills?: string[]
  /**
   * Total exibido no cabeçalho e no centro da pizza.
   * Quando não há fatias, ainda mostra este total (ex.: R$ 0,00).
   * Se omitido com dados, usa a soma das fatias.
   */
  summaryTotalCents?: number
}

function ChartTooltip({
  active,
  payload,
  totalCents,
}: {
  active?: boolean
  payload?: Array<{ name: string; value: number; payload: CategorySlice }>
  totalCents: number
}) {
  if (!active || !payload?.length) return null
  const item = payload[0]
  const pct = totalCents > 0 ? (item.value / totalCents) * 100 : 0
  return (
    <div className="rounded-lg border border-navy-100 bg-white px-3 py-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="font-medium text-navy-900 dark:text-slate-100">{item.name}</p>
      <p className="font-semibold tabular-nums text-navy-900 dark:text-slate-100">
        {formatBRLFromCents(item.value)}
      </p>
      <p className="text-xs text-slate-600 dark:text-slate-400">
        {pct.toFixed(1)}% do total exibido
      </p>
    </div>
  )
}

export function CategoryDistributionChart({
  data,
  subtitle,
  title = 'Por categoria',
  sliceFills,
  summaryTotalCents,
}: CategoryDistributionChartProps) {
  const sliceSum = data.reduce((acc, item) => acc + item.value, 0)
  const displayTotal =
    summaryTotalCents !== undefined ? summaryTotalCents : sliceSum

  const header = (
    <div className="px-1">
      <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
        {title}
      </h2>
      {subtitle ? (
        <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
          {subtitle}
        </p>
      ) : null}
      <p className="mt-2 text-base font-semibold tabular-nums tracking-tight text-navy-900 dark:text-slate-100">
        Total: {formatBRLFromCents(displayTotal)}
      </p>
    </div>
  )

  if (!data.length) {
    return (
      <div className="w-full min-w-0 rounded-3xl border border-indigo-200/50 bg-gradient-to-br from-white via-indigo-50/30 to-violet-50/20 p-4 shadow-lg shadow-indigo-900/10 ring-1 ring-indigo-100/70 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/25 dark:shadow-black/25 dark:ring-slate-800 sm:p-6">
        {header}
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Nenhuma despesa para montar o gráfico neste recorte.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 rounded-3xl border border-indigo-200/50 bg-gradient-to-br from-white via-indigo-50/30 to-violet-50/20 p-4 shadow-lg shadow-indigo-900/10 ring-1 ring-indigo-100/70 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/25 dark:shadow-black/25 dark:ring-slate-800 sm:p-6">
      {header}

      <div className="mt-4 flex min-w-0 flex-col gap-4">
        <div className="mx-auto flex h-[200px] w-full max-w-[220px] min-w-0 shrink-0 items-center justify-center sm:h-[220px] sm:max-w-[240px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={data}
                  dataKey="value"
                  nameKey="name"
                  cx="50%"
                  cy="50%"
                  innerRadius="62%"
                  outerRadius="100%"
                  paddingAngle={3}
                >
                  {data.map((entry, index) => (
                    <Cell
                      key={entry.code}
                      fill={
                        sliceFills?.[index] ??
                        chartColorForCategoryCode(entry.code)
                      }
                      stroke="#ffffff"
                      strokeWidth={2}
                    />
                  ))}
                  <Label
                    value={`Total\n${formatBRLFromCents(displayTotal)}`}
                    position="center"
                    className="whitespace-pre text-center text-[12px] font-semibold leading-snug text-slate-700 dark:text-slate-200"
                  />
                </Pie>
                <Tooltip
                  content={<ChartTooltip totalCents={displayTotal} />}
                />
              </PieChart>
            </ResponsiveContainer>
        </div>

        <ul
          lang="pt-BR"
          className="w-full min-w-0 list-none border-t border-indigo-100/70 pt-3 text-sm dark:border-slate-700/80"
        >
            {data.map((item, index) => {
              const pct = displayTotal > 0 ? (item.value / displayTotal) * 100 : 0
              const fill =
                sliceFills?.[index] ?? chartColorForCategoryCode(item.code)
              return (
                <li
                  key={item.code}
                  className="flex min-w-0 gap-2.5 border-b border-indigo-50/80 py-2 last:border-b-0 dark:border-slate-800/60"
                >
                  <span
                    className="mt-1 size-2.5 shrink-0 rounded-full"
                    style={{
                      backgroundColor: fill,
                    }}
                    aria-hidden
                  />
                  <span className="min-w-0 flex-1 text-xs font-medium leading-snug text-slate-700 break-normal dark:text-slate-200">
                    {item.name}
                  </span>
                  <span className="shrink-0 pt-0.5 text-right">
                    <span className="block text-xs font-semibold tabular-nums text-navy-900 dark:text-slate-100">
                      {formatBRLFromCents(item.value)}
                    </span>
                    <span className="block text-[11px] font-medium tabular-nums text-slate-500 dark:text-slate-400">
                      {pct.toFixed(1)}%
                    </span>
                  </span>
                </li>
              )
            })}
          </ul>
      </div>
    </div>
  )
}

export function aggregateByCategory(
  items: Array<{ category_code: ExpenseCategoryCode; amount_cents: number }>,
): CategorySlice[] {
  const map = new Map<string, number>()
  for (const row of items) {
    map.set(
      row.category_code,
      (map.get(row.category_code) ?? 0) + row.amount_cents,
    )
  }
  return [...map.entries()]
    .filter(([, value]) => value > 0)
    .map(([code, value]) => ({
      code,
      name: getCategoryLabel(code),
      value,
    }))
    .sort((a, b) => b.value - a.value)
}
