import { useMemo, useState } from 'react'
import { buildMonthlyEvolution } from '../components/dashboard/ExpenseEvolutionChart'
import type { DemoExpense } from '../data/mock-expenses'

export type DashboardScope = 'total' | 'month' | 'year'

function currentMonthInputValue(): string {
  const n = new Date()
  const y = n.getFullYear()
  const m = String(n.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function currentYearInputValue(): string {
  return String(new Date().getFullYear())
}

function periodLabel(
  scope: DashboardScope,
  monthValue: string,
  yearValue: string,
): string {
  if (scope === 'total') return 'Todo o período (acumulado)'
  if (scope === 'year') {
    const y = Number.parseInt(yearValue, 10)
    if (!Number.isFinite(y)) return yearValue
    return `Ano de ${y}`
  }
  const [y, mo] = monthValue.split('-').map(Number)
  if (!y || !mo) return monthValue
  const d = new Date(y, mo - 1, 1)
  const raw = d.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' })
  return raw.charAt(0).toUpperCase() + raw.slice(1)
}

/** Filtra despesas pelo período (total / mês / ano) para painéis e gráficos. */
export function useDashboardPeriod(expenses: DemoExpense[]) {
  const [scope, setScope] = useState<DashboardScope>('total')
  const [monthValue, setMonthValue] = useState(currentMonthInputValue)
  const [yearValue, setYearValue] = useState(currentYearInputValue)

  const filteredExpenses = useMemo(() => {
    if (scope === 'total') return expenses
    if (scope === 'year') {
      if (!yearValue) return expenses
      return expenses.filter((e) => e.expense_date.startsWith(yearValue))
    }
    return expenses.filter((e) => e.expense_date.startsWith(monthValue))
  }, [expenses, scope, monthValue, yearValue])

  const evolutionData = useMemo(() => {
    const all = buildMonthlyEvolution(expenses)
    if (scope === 'year' && yearValue) {
      return all.filter((p) => p.monthKey.startsWith(yearValue))
    }
    return all
  }, [expenses, scope, yearValue])

  const filterDescription = periodLabel(scope, monthValue, yearValue)

  return {
    scope,
    setScope,
    monthValue,
    setMonthValue,
    yearValue,
    setYearValue,
    filteredExpenses,
    evolutionData,
    filterDescription,
  }
}
