import type { ObraId } from '../types/obras'
import type { ExpenseCategoryCode } from '../types/types'

/** Dados de exemplo para o dashboard até conectar ao Supabase. */
export interface DemoExpense {
  id: string
  obra_id: ObraId
  category_code: ExpenseCategoryCode
  amount_cents: number
  expense_date: string
}

export const MOCK_EXPENSES: DemoExpense[] = [
  {
    id: '1',
    obra_id: 'alta_ville',
    category_code: 'material_construcao',
    amount_cents: 185_000,
    expense_date: '2026-05-02',
  },
  {
    id: '2',
    obra_id: 'alta_ville',
    category_code: 'mao_de_obra',
    amount_cents: 420_000,
    expense_date: '2026-05-04',
  },
  {
    id: '3',
    obra_id: 'alta_ville',
    category_code: 'piso__porcelanato',
    amount_cents: 95_500,
    expense_date: '2026-04-28',
  },
  {
    id: '4',
    obra_id: 'vila_santi',
    category_code: 'material_construcao',
    amount_cents: 62_300,
    expense_date: '2026-05-05',
  },
  {
    id: '5',
    obra_id: 'vila_santi',
    category_code: 'pre_obra__projeto',
    amount_cents: 12_000,
    expense_date: '2026-04-15',
  },
  {
    id: '6',
    obra_id: 'sao_marcos',
    category_code: 'servicos__agua_esgoto',
    amount_cents: 48_750,
    expense_date: '2026-05-01',
  },
  {
    id: '7',
    obra_id: 'sao_marcos',
    category_code: 'mao_de_obra',
    amount_cents: 310_000,
    expense_date: '2026-04-22',
  },
  {
    id: '8',
    obra_id: 'sao_marcos',
    category_code: 'diversos',
    amount_cents: 8_900,
    expense_date: '2026-03-10',
  },
]
