import { useMemo, useState } from 'react'
import { Navigate, useParams } from 'react-router-dom'
import { CategoryDistributionChart } from '../components/dashboard/CategoryDistributionChart'
import { DashboardPeriodPanel } from '../components/dashboard/DashboardPeriodPanel'
import {
  ExpenseEvolutionChart,
} from '../components/dashboard/ExpenseEvolutionChart'
import { FloatingActionButton } from '../components/dashboard/FloatingActionButton'
import { QuickAddExpenseModal } from '../components/dashboard/QuickAddExpenseModal'
import { SummaryCards } from '../components/dashboard/SummaryCards'
import { useExpenses } from '../context/ExpensesContext'
import type { DemoExpense } from '../data/mock-expenses'
import { useDashboardPeriod } from '../hooks/useDashboardPeriod'
import { formatBRLFromCents } from '../lib/utils'
import { aggregateByPrimaryGroup } from '../types/categories'
import { OBRA_LABEL, obraIdFromRouteSlug } from '../types/obras'
import type { ExpenseCategoryCode } from '../types/types'

function summarizeTopCategory(
  items: DemoExpense[],
): { code: ExpenseCategoryCode; totalCents: number } | null {
  const map = new Map<ExpenseCategoryCode, number>()
  for (const row of items) {
    map.set(
      row.category_code,
      (map.get(row.category_code) ?? 0) + row.amount_cents,
    )
  }
  let best: { code: ExpenseCategoryCode; totalCents: number } | null = null
  for (const [code, totalCents] of map) {
    if (!best || totalCents > best.totalCents) best = { code, totalCents }
  }
  return best
}

export function ObraDashboardPage() {
  const { obraSlug } = useParams<{ obraSlug: string }>()
  const obraId = obraIdFromRouteSlug(obraSlug)

  const { expenses, addExpense } = useExpenses()
  const [modalOpen, setModalOpen] = useState(false)
  const [toast, setToast] = useState<string | null>(null)

  const obraExpenses = useMemo(() => {
    if (!obraId) return []
    return expenses.filter((e) => e.obra_id === obraId)
  }, [expenses, obraId])

  const {
    scope,
    setScope,
    monthValue,
    setMonthValue,
    yearValue,
    setYearValue,
    filteredExpenses,
    evolutionData,
    filterDescription,
  } = useDashboardPeriod(obraExpenses)

  const totalInScope = useMemo(
    () => filteredExpenses.reduce((acc, e) => acc + e.amount_cents, 0),
    [filteredExpenses],
  )

  const topCategory = useMemo(
    () => summarizeTopCategory(filteredExpenses),
    [filteredExpenses],
  )

  const chartData = useMemo(
    () => aggregateByPrimaryGroup(filteredExpenses),
    [filteredExpenses],
  )

  const scopeTotalCents = useMemo(
    () => filteredExpenses.reduce((acc, e) => acc + e.amount_cents, 0),
    [filteredExpenses],
  )

  function showToast(message: string) {
    setToast(message)
    window.setTimeout(() => setToast(null), 3200)
  }

  if (!obraId) {
    return <Navigate to="/" replace />
  }

  const obraNome = OBRA_LABEL[obraId]

  return (
    <div className="mx-auto min-h-dvh max-w-5xl px-4 pb-28 pt-6 sm:px-6 sm:pb-24 sm:pt-10">
      <header className="mb-6 flex flex-col gap-4 text-left sm:mb-8 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
            Incorporadora DUMO
          </p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-slate-100 sm:text-3xl">
            Painel — {obraNome}
          </h1>
          <p className="mt-2 max-w-2xl text-sm text-slate-600 dark:text-slate-400">
            Resumo filtrável e evolução mensal desta obra. Use o botão + para
            lançar despesas rapidamente.
          </p>
        </div>

        <DashboardPeriodPanel
          scope={scope}
          setScope={setScope}
          monthValue={monthValue}
          setMonthValue={setMonthValue}
          yearValue={yearValue}
          setYearValue={setYearValue}
          filterDescription={filterDescription}
          scopeHint="Cards, pizza e evolução refletem:"
        />
      </header>

      <div className="space-y-8">
        <section className="space-y-4" aria-labelledby={`obra-dash-${obraId}`}>
          <h2
            id={`obra-dash-${obraId}`}
            className="text-sm font-semibold text-navy-900 dark:text-slate-100"
          >
            Visão geral
          </h2>
          <SummaryCards
            totalCents={totalInScope}
            expenseCount={filteredExpenses.length}
            topCategory={topCategory}
            periodLabel={filterDescription}
          />
          <CategoryDistributionChart
            data={chartData}
            title="Por grupo de categoria"
            subtitle={`${filterDescription} · subs somadas no grupo`}
            summaryTotalCents={scopeTotalCents}
          />
        </section>

        <section aria-labelledby={`obra-evolution-${obraId}`}>
          <h2 id={`obra-evolution-${obraId}`} className="sr-only">
            Evolução
          </h2>
          <ExpenseEvolutionChart
            data={evolutionData}
            highlightMonthKey={scope === 'month' ? monthValue : null}
            caption={
              scope === 'total'
                ? `Total gasto por mês (${obraNome})`
                : `Total gasto por mês · ${filterDescription}`
            }
          />
        </section>
      </div>

      <FloatingActionButton onClick={() => setModalOpen(true)} />

      <QuickAddExpenseModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        obraLabel={obraNome}
        onSubmit={async ({ expense_date, amount_cents, category_code }) => {
          const result = await addExpense({
            obra_id: obraId,
            expense_date,
            amount_cents,
            category_code,
          })

          if (result.error) {
            showToast(`Não foi possível salvar: ${result.error}`)
            return
          }

          showToast(
            `Despesa de ${formatBRLFromCents(amount_cents)} registrada em ${obraNome}.`,
          )
        }}
      />

      {toast ? (
        <div
          className="fixed bottom-24 left-1/2 z-[60] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 rounded-2xl border border-success-500/30 bg-success-600 px-4 py-3 text-center text-sm font-medium text-success-foreground shadow-lg sm:bottom-10"
          role="status"
        >
          {toast}
        </div>
      ) : null}
    </div>
  )
}
