/**
 * Tipos alinhados ao schema Supabase (public).
 * `category_code` referencia folhas definidas em `./categories`.
 */

/**
 * Código da folha de categoria (ex.: `mao_de_obra`, `piso__porcelanato`).
 * Mantido como string para permitir novas categorias sem alterar tipos.
 */
export type ExpenseCategoryCode = string

/** Linha da tabela `expense_categories` (opcional, se normalizar categorias). */
export interface ExpenseCategoryRow {
  id: string
  code: string
  label: string
  sort_order: number
  created_at: string
}

/**
 * Linha da tabela `expenses`.
 * `amount_cents` evita problemas de ponto flutuante (INTEGER no Postgres).
 */
export interface ExpenseRow {
  id: string
  user_id: string
  obra_id: string | null
  category_id: string
  category_code: ExpenseCategoryCode
  amount_cents: number
  expense_date: string
  note: string | null
  created_at: string
  updated_at: string
}

export type ExpenseInsert = Omit<
  ExpenseRow,
  'id' | 'created_at' | 'updated_at'
> & {
  id?: string
}

export type ExpenseUpdate = Partial<
  Pick<
    ExpenseRow,
    | 'category_id'
    | 'category_code'
    | 'amount_cents'
    | 'expense_date'
    | 'note'
    | 'obra_id'
  >
>

/** Mapa usado pelo cliente Supabase gerado ou tipado manualmente. */
export type Database = {
  public: {
    Tables: {
      expense_categories: {
        Row: ExpenseCategoryRow
        Insert: Omit<ExpenseCategoryRow, 'id' | 'created_at'> & {
          id?: string
        }
        Update: Partial<Pick<ExpenseCategoryRow, 'label' | 'sort_order' | 'code'>>
      }
      expenses: {
        Row: ExpenseRow
        Insert: ExpenseInsert
        Update: ExpenseUpdate
      }
    }
    Views: Record<string, never>
    Functions: Record<string, never>
    Enums: Record<string, never>
  }
}
