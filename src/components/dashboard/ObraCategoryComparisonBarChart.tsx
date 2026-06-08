import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DemoExpense } from '../../data/mock-expenses'
import { formatBRLFromCents } from '../../lib/utils'
import { aggregateByPrimaryGroup } from '../../types/categories'
import {
  OBRA_CHART_COLOR,
  OBRA_IDS,
  OBRA_LABEL,
  type ObraId,
} from '../../types/obras'

export type ObraCategoryBarRow = {
  /** Rótulo do grupo de categoria (eixo X) */
  name: string
} & Record<ObraId, number>

export function buildObraCategoryComparisonRows(
  items: DemoExpense[],
): ObraCategoryBarRow[] {
  const global = aggregateByPrimaryGroup(items)
  return global.map(({ code, name }) => {
    const row: ObraCategoryBarRow = {
      name,
      alta_ville: 0,
      vila_santi: 0,
      sao_marcos: 0,
    }
    for (const obraId of OBRA_IDS) {
      const slice = aggregateByPrimaryGroup(
        items.filter((e) => e.obra_id === obraId),
      ).find((s) => s.code === code)
      row[obraId] = slice?.value ?? 0
    }
    return row
  })
}

function ComparisonTooltip({
  active,
  label,
  payload,
}: {
  active?: boolean
  label?: string
  payload?: Array<{ name: string; value: number; color: string }>
}) {
  if (!active || !payload?.length) return null
  return (
    <div className="max-w-xs rounded-lg border border-indigo-100 bg-white px-3 py-2 text-sm shadow-lg dark:border-slate-700 dark:bg-slate-900">
      <p className="mb-1.5 font-semibold text-navy-900 dark:text-slate-100">
        {label}
      </p>
      <ul className="space-y-1">
        {payload.map((entry) => (
          <li
            key={entry.name}
            className="flex items-center justify-between gap-4 text-xs"
          >
            <span className="flex items-center gap-2 text-slate-600 dark:text-slate-400">
              <span
                className="size-2 shrink-0 rounded-full"
                style={{ backgroundColor: entry.color }}
                aria-hidden
              />
              {entry.name}
            </span>
            <span className="shrink-0 font-semibold tabular-nums text-navy-900 dark:text-slate-100">
              {formatBRLFromCents(entry.value)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  )
}

function formatYAxisTick(cents: number): string {
  const n = cents / 100
  if (n >= 1_000_000)
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      notation: 'compact',
      maximumFractionDigits: 1,
    }).format(n)
  if (n >= 10_000)
    return new Intl.NumberFormat('pt-BR', {
      style: 'currency',
      currency: 'BRL',
      maximumFractionDigits: 0,
    }).format(n)
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    maximumFractionDigits: 0,
  }).format(n)
}

export interface ObraCategoryComparisonBarChartProps {
  data: ObraCategoryBarRow[]
  subtitle?: string
}

export function ObraCategoryComparisonBarChart({
  data,
  subtitle,
}: ObraCategoryComparisonBarChartProps) {
  if (!data.length) {
    return (
      <div className="w-full min-w-0 rounded-3xl border border-indigo-200/50 bg-gradient-to-br from-white via-indigo-50/30 to-violet-50/20 p-6 shadow-lg shadow-indigo-900/10 ring-1 ring-indigo-100/70 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/25 dark:shadow-black/25 dark:ring-slate-800">
        <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
          Comparativo por obra — grupos de categoria
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        ) : null}
        <p className="mt-6 text-center text-sm text-slate-500 dark:text-slate-400">
          Nenhuma despesa no período para montar o comparativo.
        </p>
      </div>
    )
  }

  return (
    <div className="w-full min-w-0 rounded-3xl border border-indigo-200/50 bg-gradient-to-br from-white via-indigo-50/30 to-violet-50/20 p-4 shadow-lg shadow-indigo-900/10 ring-1 ring-indigo-100/70 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-violet-950/25 dark:shadow-black/25 dark:ring-slate-800 sm:p-6">
      <div className="px-1">
        <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
          Comparativo por obra — grupos de categoria
        </h2>
        {subtitle ? (
          <p className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
            {subtitle}
          </p>
        ) : null}
      </div>

      <div className="mt-4 h-[min(420px,70dvh)] w-full min-h-[320px] min-w-0 sm:h-[440px]">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart
            data={data}
            margin={{ top: 12, right: 8, left: 4, bottom: 64 }}
            barCategoryGap="18%"
            barGap={2}
          >
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-slate-200 dark:stroke-slate-700"
              vertical={false}
            />
            <XAxis
              dataKey="name"
              tick={{
                fontSize: 10,
                fill: 'currentColor',
                className: 'text-slate-600 dark:text-slate-400',
              }}
              interval={0}
              angle={-32}
              textAnchor="end"
              height={56}
              axisLine={{ className: 'stroke-slate-200 dark:stroke-slate-600' }}
              tickLine={{ className: 'stroke-slate-200 dark:stroke-slate-600' }}
            />
            <YAxis
              width={52}
              tickFormatter={formatYAxisTick}
              tick={{
                fontSize: 10,
                fill: 'currentColor',
                className: 'text-slate-600 dark:text-slate-400',
              }}
              axisLine={{ className: 'stroke-slate-200 dark:stroke-slate-600' }}
              tickLine={{ className: 'stroke-slate-200 dark:stroke-slate-600' }}
            />
            <Tooltip
              cursor={{ fill: 'rgba(99, 102, 241, 0.06)' }}
              content={<ComparisonTooltip />}
            />
            <Legend wrapperStyle={{ paddingTop: 8 }} />
            {OBRA_IDS.map((id) => (
              <Bar
                key={id}
                dataKey={id}
                name={OBRA_LABEL[id]}
                fill={OBRA_CHART_COLOR[id]}
                radius={[3, 3, 0, 0]}
                maxBarSize={36}
              />
            ))}
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
