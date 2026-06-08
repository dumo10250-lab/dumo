import type { DashboardScope } from '../../hooks/useDashboardPeriod'

export interface DashboardPeriodPanelProps {
  scope: DashboardScope
  setScope: (s: DashboardScope) => void
  monthValue: string
  setMonthValue: (v: string) => void
  yearValue: string
  setYearValue: (v: string) => void
  filterDescription: string
  /** Texto explicando o que o filtro afeta (ex.: só pizza vs pizza e evolução) */
  scopeHint: string
}

export function DashboardPeriodPanel({
  scope,
  setScope,
  monthValue,
  setMonthValue,
  yearValue,
  setYearValue,
  filterDescription,
  scopeHint,
}: DashboardPeriodPanelProps) {
  return (
    <div className="flex w-full shrink-0 flex-col gap-2 rounded-2xl border border-indigo-200/60 bg-white/90 p-3 shadow-sm dark:border-slate-700 dark:bg-slate-900/90 sm:w-auto sm:min-w-[280px]">
      <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
        Período do painel
      </span>
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label className="sr-only" htmlFor="dash-scope">
          Tipo de período
        </label>
        <select
          id="dash-scope"
          value={scope}
          onChange={(e) => setScope(e.target.value as DashboardScope)}
          className="w-full rounded-xl border border-navy-100 bg-navy-50/60 px-3 py-2 text-sm font-medium text-navy-900 outline-none ring-indigo-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100 sm:w-40"
        >
          <option value="total">Total</option>
          <option value="month">Mês</option>
          <option value="year">Ano</option>
        </select>
        {scope === 'month' ? (
          <input
            type="month"
            value={monthValue}
            onChange={(e) => setMonthValue(e.target.value)}
            className="w-full min-w-0 flex-1 rounded-xl border border-navy-100 bg-navy-50/60 px-3 py-2 text-sm text-navy-900 outline-none ring-indigo-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            aria-label="Mês e ano"
          />
        ) : null}
        {scope === 'year' ? (
          <input
            type="number"
            min={2000}
            max={2100}
            step={1}
            value={yearValue}
            onChange={(e) => setYearValue(e.target.value)}
            className="w-full min-w-0 flex-1 rounded-xl border border-navy-100 bg-navy-50/60 px-3 py-2 text-sm text-navy-900 outline-none ring-indigo-500 focus:ring-2 dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
            aria-label="Ano"
          />
        ) : null}
      </div>
      <p className="text-xs text-slate-500 dark:text-slate-400">
        {scopeHint}{' '}
        <span className="font-medium text-slate-700 dark:text-slate-300">
          {filterDescription}
        </span>
      </p>
    </div>
  )
}
