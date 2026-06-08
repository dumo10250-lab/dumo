import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react'
import type { DemoExpense } from '../data/mock-expenses'
import { isSupabaseConfigured, supabase } from '../lib/supabase'
import { migrateLegacyCategoryCode } from '../types/categories'
import { DEFAULT_OBRA_ID, isObraId } from '../types/obras'
import { useAuth } from './AuthContext'

type DbExpenseRow = {
  id: string
  obra_id: string
  category_code: string
  amount_cents: number
  expense_date: string
}

function normalizeExpense(row: DbExpenseRow): DemoExpense {
  const obra_id =
    typeof row.obra_id === 'string' && isObraId(row.obra_id)
      ? row.obra_id
      : DEFAULT_OBRA_ID
  return {
    id: row.id,
    obra_id,
    category_code: migrateLegacyCategoryCode(row.category_code),
    amount_cents: row.amount_cents,
    expense_date: row.expense_date,
  }
}

type ExpensesContextValue = {
  expenses: DemoExpense[]
  isLoading: boolean
  addExpense: (row: Omit<DemoExpense, 'id'>) => void
  updateExpense: (
    id: string,
    patch: Partial<Omit<DemoExpense, 'id'>>,
  ) => void
  removeExpense: (id: string) => void
}

const ExpensesContext = createContext<ExpensesContextValue | null>(null)

async function fetchExpenses(): Promise<DemoExpense[]> {
  if (!supabase) return []

  const { data, error } = await supabase
    .from('expenses')
    .select('id, obra_id, category_code, amount_cents, expense_date')
    .order('expense_date', { ascending: false })

  if (error) {
    console.error('Erro ao carregar despesas:', error.message)
    return []
  }

  return (data as DbExpenseRow[]).map(normalizeExpense)
}

export function ExpensesProvider({ children }: { children: ReactNode }) {
  const { user } = useAuth()
  const [expenses, setExpenses] = useState<DemoExpense[]>([])
  const [isLoading, setIsLoading] = useState(true)

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setExpenses([])
      setIsLoading(false)
      return
    }

    if (!user) {
      setExpenses([])
      setIsLoading(false)
      return
    }

    let cancelled = false
    setIsLoading(true)

    fetchExpenses().then((rows) => {
      if (!cancelled) {
        setExpenses(rows)
        setIsLoading(false)
      }
    })

    return () => {
      cancelled = true
    }
  }, [user?.id])

  const addExpense = useCallback(
    (row: Omit<DemoExpense, 'id'>) => {
      if (!supabase || !user) return

      const optimisticId = crypto.randomUUID()
      const optimistic: DemoExpense = { id: optimisticId, ...row }

      setExpenses((prev) => [optimistic, ...prev])

      void (async () => {
        const { data, error } = await supabase
          .from('expenses')
          .insert({
            user_id: user.id,
            obra_id: row.obra_id,
            category_code: row.category_code,
            amount_cents: row.amount_cents,
            expense_date: row.expense_date,
          })
          .select('id, obra_id, category_code, amount_cents, expense_date')
          .single()

        if (error) {
          console.error('Erro ao salvar despesa:', error.message)
          setExpenses((prev) => prev.filter((e) => e.id !== optimisticId))
          return
        }

        const saved = normalizeExpense(data as DbExpenseRow)
        setExpenses((prev) =>
          prev.map((e) => (e.id === optimisticId ? saved : e)),
        )
      })()
    },
    [user],
  )

  const updateExpense = useCallback(
    (id: string, patch: Partial<Omit<DemoExpense, 'id'>>) => {
      if (!supabase) return

      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      )

      void (async () => {
        const { error } = await supabase
          .from('expenses')
          .update(patch)
          .eq('id', id)

        if (error) {
          console.error('Erro ao atualizar despesa:', error.message)
          const rows = await fetchExpenses()
          setExpenses(rows)
        }
      })()
    },
    [],
  )

  const removeExpense = useCallback((id: string) => {
    if (!supabase) return

    setExpenses((prev) => prev.filter((e) => e.id !== id))

    void (async () => {
      const { error } = await supabase.from('expenses').delete().eq('id', id)

      if (error) {
        console.error('Erro ao excluir despesa:', error.message)
        const rows = await fetchExpenses()
        setExpenses(rows)
      }
    })()
  }, [])

  return (
    <ExpensesContext.Provider
      value={{
        expenses,
        isLoading,
        addExpense,
        updateExpense,
        removeExpense,
      }}
    >
      {children}
    </ExpensesContext.Provider>
  )
}

export function useExpenses() {
  const ctx = useContext(ExpensesContext)
  if (!ctx) throw new Error('useExpenses must be used within ExpensesProvider')
  return ctx
}
