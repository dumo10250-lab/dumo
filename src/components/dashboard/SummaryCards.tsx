import { Hash, Layers, Wallet } from 'lucide-react'
import { cn, formatBRLFromCents } from '../../lib/utils'
import { getCategoryLabel } from '../../types/categories'
import type { ExpenseCategoryCode } from '../../types/types'

export interface SummaryCardsProps {
  totalCents: number
  expenseCount: number
  topCategory: { code: ExpenseCategoryCode; totalCents: number } | null
  periodLabel: string
}

export function SummaryCards({
  totalCents,
  expenseCount,
  topCategory,
  periodLabel,
}: SummaryCardsProps) {
  return (
    <div className="grid gap-4 sm:grid-cols-3">
      <article
        className={cn(
          'relative overflow-hidden rounded-2xl p-5 shadow-lg',
          'bg-gradient-to-br from-[#0f2744] via-[#1e4a7a] to-[#2563ab]',
          'text-white ring-1 ring-white/10',
        )}
      >
        <div
          className="pointer-events-none absolute -right-6 -top-6 size-28 rounded-full bg-sky-400/20 blur-2xl"
          aria-hidden
        />
        <div className="relative flex items-center gap-2 text-sky-100/90">
          <span className="flex size-9 items-center justify-center rounded-xl bg-white/15">
            <Wallet className="size-4" aria-hidden />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wider">
            Total no período
          </span>
        </div>
        <p className="relative mt-3 text-2xl font-bold tracking-tight sm:text-[1.65rem]">
          {formatBRLFromCents(totalCents)}
        </p>
        <p className="relative mt-2 text-xs text-sky-200/80">{periodLabel}</p>
      </article>

      <article
        className={cn(
          'relative overflow-hidden rounded-2xl border border-teal-200/70 p-5 shadow-md',
          'bg-gradient-to-br from-teal-50 via-emerald-50/90 to-white',
          'dark:border-teal-900/50 dark:from-teal-950/60 dark:via-emerald-950/40 dark:to-slate-900',
        )}
      >
        <div className="flex items-center gap-2 text-teal-800 dark:text-teal-200/90">
          <span className="flex size-9 items-center justify-center rounded-xl bg-teal-500/15 dark:bg-teal-400/10">
            <Hash className="size-4" aria-hidden />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide text-teal-900/80 dark:text-teal-100/80">
            Lançamentos
          </span>
        </div>
        <p className="mt-3 text-2xl font-bold tracking-tight text-teal-950 dark:text-teal-50">
          {expenseCount}
        </p>
        <p className="mt-2 text-xs text-teal-800/70 dark:text-teal-200/60">
          Despesas registradas no filtro
        </p>
      </article>

      <article
        className={cn(
          'relative overflow-hidden rounded-2xl border border-amber-200/80 p-5 shadow-md',
          'bg-gradient-to-br from-amber-50 via-orange-50/70 to-white',
          'dark:border-amber-900/40 dark:from-amber-950/50 dark:via-orange-950/30 dark:to-slate-900',
        )}
      >
        <div className="flex items-center gap-2 text-amber-900/85 dark:text-amber-100/85">
          <span className="flex size-9 items-center justify-center rounded-xl bg-amber-500/15 dark:bg-amber-400/10">
            <Layers className="size-4" aria-hidden />
          </span>
          <span className="text-xs font-semibold uppercase tracking-wide">
            Categoria líder
          </span>
        </div>
        {topCategory ? (
          <>
            <p className="mt-3 text-lg font-bold text-amber-950 dark:text-amber-50">
              {getCategoryLabel(topCategory.code)}
            </p>
            <p className="mt-1 text-sm font-medium text-amber-900/75 dark:text-amber-200/70">
              {formatBRLFromCents(topCategory.totalCents)}
            </p>
          </>
        ) : (
          <p className="mt-3 text-sm text-amber-900/60 dark:text-amber-200/50">
            Sem dados no período
          </p>
        )}
      </article>
    </div>
  )
}
