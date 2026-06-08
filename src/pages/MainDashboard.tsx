import { useMemo } from 'react'
import { CategoryDistributionChart } from '../components/dashboard/CategoryDistributionChart'
import { DashboardPeriodPanel } from '../components/dashboard/DashboardPeriodPanel'
import {
  buildObraCategoryComparisonRows,
  ObraCategoryComparisonBarChart,
} from '../components/dashboard/ObraCategoryComparisonBarChart'
import {
  ObraDistributionChart,
  aggregateByObra,
} from '../components/dashboard/ObraDistributionChart'
import { useExpenses } from '../context/ExpensesContext'
import { useDashboardPeriod } from '../hooks/useDashboardPeriod'
import { aggregateByPrimaryGroup } from '../types/categories'
import { OBRA_IDS, OBRA_LABEL } from '../types/obras'

export function MainDashboard() {
  const { expenses } = useExpenses()
  const {
    scope,
    setScope,
    monthValue,
    setMonthValue,
    yearValue,
    setYearValue,
    filteredExpenses,
    filterDescription,
  } = useDashboardPeriod(expenses)

  const geralPorObra = useMemo(
    () => aggregateByObra(filteredExpenses),
    [filteredExpenses],
  )

  const periodTotalCents = useMemo(
    () =>
      filteredExpenses.reduce((acc, e) => acc + e.amount_cents, 0),
    [filteredExpenses],
  )

  const geralPorGrupoCategoria = useMemo(
    () => aggregateByPrimaryGroup(filteredExpenses),
    [filteredExpenses],
  )

  const obraCategoryComparisonRows = useMemo(
    () => buildObraCategoryComparisonRows(filteredExpenses),
    [filteredExpenses],
  )

  return (
    <div className="mx-auto min-h-dvh max-w-7xl px-4 pb-16 pt-6 sm:px-6 sm:pb-20 sm:pt-10">
      <header className="mb-6 flex flex-col gap-4 text-left sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Incorporadora DUMO
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-slate-100 sm:text-3xl">
            Dashboard principal
          </h1>
        </div>

        <DashboardPeriodPanel
          scope={scope}
          setScope={setScope}
          monthValue={monthValue}
          setMonthValue={setMonthValue}
          yearValue={yearValue}
          setYearValue={setYearValue}
          filterDescription={filterDescription}
          scopeHint="Os gráficos refletem:"
        />
      </header>

      <div className="mb-6 w-full min-w-0">
        <CategoryDistributionChart
          title="Geral — por grupo de categoria"
          data={geralPorGrupoCategoria}
          subtitle={`${filterDescription} · todas as obras (subs somadas no grupo)`}
          summaryTotalCents={periodTotalCents}
        />
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        <ObraDistributionChart
          data={geralPorObra}
          subtitle={filterDescription}
          summaryTotalCents={periodTotalCents}
        />
        {OBRA_IDS.map((obraId) => {
          const rows = filteredExpenses.filter((e) => e.obra_id === obraId)
          const obraPeriodTotal = rows.reduce(
            (acc, e) => acc + e.amount_cents,
            0,
          )
          return (
          <CategoryDistributionChart
            key={obraId}
            title={`${OBRA_LABEL[obraId]} — grupos`}
            data={aggregateByPrimaryGroup(rows)}
            subtitle={`${filterDescription} · por grupo de categoria`}
            summaryTotalCents={obraPeriodTotal}
          />
          )
        })}
      </div>

      <div className="mt-8 w-full min-w-0">
        <ObraCategoryComparisonBarChart
          data={obraCategoryComparisonRows}
          subtitle={filterDescription}
        />
      </div>
    </div>
  )
}
