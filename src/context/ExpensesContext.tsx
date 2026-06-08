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

type MutationResult = { error: string | null }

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

function translateDbError(message: string): string {
  const normalized = message.toLowerCase()

  if (normalized.includes('permission denied')) {
    return 'Sem permissão no banco de dados. Confira as políticas RLS no Supabase.'
  }
  if (normalized.includes('row-level security')) {
    return 'Política de segurança bloqueou a operação. Verifique o user_id e as policies.'
  }
  if (normalized.includes('category_id')) {
    return 'A tabela exige category_id. Rode o SQL de correção no Supabase.'
  }

  return message
}

type ExpensesContextValue = {
  expenses: DemoExpense[]
  isLoading: boolean
  addExpense: (row: Omit<DemoExpense, 'id'>) => Promise<MutationResult>
  updateExpense: (
    id: string,
    patch: Partial<Omit<DemoExpense, 'id'>>,
  ) => Promise<MutationResult>
  removeExpense: (id: string) => Promise<MutationResult>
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

  const reloadExpenses = useCallback(async () => {
    const rows = await fetchExpenses()
    setExpenses(rows)
    return rows
  }, [])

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
    async (row: Omit<DemoExpense, 'id'>): Promise<MutationResult> => {
      if (!supabase || !user) {
        return { error: 'Usuário não autenticado.' }
      }

      const { error } = await supabase.from('expenses').insert({
        user_id: user.id,
        obra_id: row.obra_id,
        category_code: row.category_code,
        amount_cents: row.amount_cents,
        expense_date: row.expense_date,
      })

      if (error) {
        console.error('Erro ao salvar despesa:', error.message)
        return { error: translateDbError(error.message) }
      }

      await reloadExpenses()
      return { error: null }
    },
    [user, reloadExpenses],
  )

  const updateExpense = useCallback(
    async (
      id: string,
      patch: Partial<Omit<DemoExpense, 'id'>>,
    ): Promise<MutationResult> => {
      if (!supabase) {
        return { error: 'Supabase não configurado.' }
      }

      const { error } = await supabase
        .from('expenses')
        .update(patch)
        .eq('id', id)

      if (error) {
        console.error('Erro ao atualizar despesa:', error.message)
        await reloadExpenses()
        return { error: translateDbError(error.message) }
      }

      setExpenses((prev) =>
        prev.map((e) => (e.id === id ? { ...e, ...patch } : e)),
      )
      return { error: null }
    },
    [reloadExpenses],
  )

  const removeExpense = useCallback(
    async (id: string): Promise<MutationResult> => {
      if (!supabase) {
        return { error: 'Supabase não configurado.' }
      }

      const { error } = await supabase.from('expenses').delete().eq('id', id)

      if (error) {
        console.error('Erro ao excluir despesa:', error.message)
        await reloadExpenses()
        return { error: translateDbError(error.message) }
      }

      setExpenses((prev) => prev.filter((e) => e.id !== id))
      return { error: null }
    },
    [reloadExpenses],
  )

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
