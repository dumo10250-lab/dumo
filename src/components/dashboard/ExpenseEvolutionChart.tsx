import { useId } from 'react'
import {
  Area,
  AreaChart,
  CartesianGrid,
  ReferenceLine,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'
import type { DemoExpense } from '../../data/mock-expenses'
import { formatBRLFromCents } from '../../lib/utils'

export interface EvolutionPoint {
  monthKey: string
  label: string
  totalCents: number
}

export function buildMonthlyEvolution(items: DemoExpense[]): EvolutionPoint[] {
  const map = new Map<string, number>()
  for (const e of items) {
    const key = e.expense_date.slice(0, 7)
    if (key.length !== 7) continue
    map.set(key, (map.get(key) ?? 0) + e.amount_cents)
  }
  return [...map.entries()]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([monthKey, totalCents]) => ({
      monthKey,
      label: formatMonthShort(monthKey),
      totalCents,
    }))
}

function formatMonthShort(ym: string): string {
  const [y, m] = ym.split('-').map(Number)
  if (!y || !m) return ym
  return new Date(y, m - 1, 1).toLocaleDateString('pt-BR', {
    month: 'short',
    year: '2-digit',
  })
}

function EvolutionTooltip({
  active,
  payload,
}: {
  active?: boolean
  payload?: Array<{ payload: EvolutionPoint }>
}) {
  if (!active || !payload?.length) return null
  const p = payload[0].payload
  return (
    <div className="rounded-xl border border-sky-200/80 bg-white px-3 py-2 text-sm shadow-lg dark:border-sky-800 dark:bg-slate-900">
      <p className="font-medium capitalize text-navy-900 dark:text-slate-100">
        {p.label}
      </p>
      <p className="text-sky-700 dark:text-sky-300">
        {formatBRLFromCents(p.totalCents)}
      </p>
    </div>
  )
}

export interface ExpenseEvolutionChartProps {
  data: EvolutionPoint[]
  highlightMonthKey?: string | null
  /** Subtítulo abaixo do título (ex.: período do filtro do dashboard) */
  caption?: string
}

export function ExpenseEvolutionChart({
  data,
  highlightMonthKey,
  caption = 'Total gasto por mês (todos os lançamentos)',
}: ExpenseEvolutionChartProps) {
  const gradientId = `evolution-fill-${useId().replace(/:/g, '')}`

  if (!data.length) {
    return (
      <div className="flex h-72 items-center justify-center rounded-2xl border border-dashed border-slate-300 bg-gradient-to-br from-slate-50 to-sky-50/50 text-sm text-slate-500 dark:border-slate-600 dark:from-slate-900/80 dark:to-slate-900/40 dark:text-slate-400">
        Cadastre despesas em mais de um mês para ver a evolução
      </div>
    )
  }

  const highlightLabel = highlightMonthKey
    ? data.find((d) => d.monthKey === highlightMonthKey)?.label
    : undefined

  return (
    <div className="w-full min-w-0 rounded-2xl border border-sky-200/60 bg-gradient-to-br from-white via-sky-50/40 to-indigo-50/30 p-4 shadow-md shadow-sky-900/5 ring-1 ring-sky-100/80 dark:border-slate-700 dark:from-slate-900 dark:via-slate-900 dark:to-indigo-950/40 dark:shadow-black/20 dark:ring-slate-800">
      <div className="mb-1 flex flex-wrap items-baseline justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-navy-900 dark:text-slate-100">
            Evolução das despesas
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">{caption}</p>
        </div>
      </div>
      <div className="h-72 w-full min-h-[260px] min-w-0 sm:h-80">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart
            data={data}
            margin={{ top: 8, right: 8, left: 0, bottom: 0 }}
          >
            <defs>
              <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#0ea5e9" stopOpacity={0.35} />
                <stop offset="100%" stopColor="#0ea5e9" stopOpacity={0.02} />
              </linearGradient>
            </defs>
            <CartesianGrid
              strokeDasharray="3 3"
              className="stroke-slate-200 dark:stroke-slate-700"
              vertical={false}
            />
            <XAxis
              dataKey="label"
              tick={{ fontSize: 11, fill: 'currentColor' }}
              className="text-slate-500 dark:text-slate-400"
              tickLine={false}
              axisLine={false}
            />
            <YAxis
              tickFormatter={(v) =>
                new Intl.NumberFormat('pt-BR', {
                  notation: 'compact',
                  compactDisplay: 'short',
                  style: 'currency',
                  currency: 'BRL',
                }).format(Number(v) / 100)
              }
              width={56}
              tick={{ fontSize: 10, fill: 'currentColor' }}
              className="text-slate-500 dark:text-slate-400"
              tickLine={false}
              axisLine={false}
            />
            <Tooltip content={<EvolutionTooltip />} />
            {highlightLabel ? (
              <ReferenceLine
                x={highlightLabel}
                stroke="#f59e0b"
                strokeWidth={2}
                strokeDasharray="5 5"
                label={{
                  value: 'Filtro',
                  position: 'top',
                  fill: '#f59e0b',
                  fontSize: 10,
                }}
              />
            ) : null}
            <Area
              type="monotone"
              dataKey="totalCents"
              name="Total"
              stroke="#0284c7"
              strokeWidth={2.5}
              fill={`url(#${gradientId})`}
              dot={{
                r: 4,
                fill: '#0369a1',
                stroke: '#fff',
                strokeWidth: 2,
              }}
              activeDot={{ r: 6 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  )
}
