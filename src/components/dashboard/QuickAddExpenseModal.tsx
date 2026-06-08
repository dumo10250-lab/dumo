import { ArrowLeft, Plus, X } from 'lucide-react'
import { useEffect, useMemo, useRef, useState } from 'react'
import {
  EXPENSE_CATEGORY_GROUPS,
  EXPENSE_CATEGORY_PRIMARY_VISIBLE_COUNT,
  buildLeafCategoryCode,
} from '../../types/categories'
import type { ExpenseCategoryCode } from '../../types/types'
import { cn } from '../../lib/utils'

/** Blocos do grid principal: mesma altura mínima e conteúdo centralizado */
const mainCategoryTileClass =
  'flex h-full min-h-[4.75rem] w-full flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2 text-center text-xs font-medium leading-tight break-words sm:min-h-[5rem] sm:text-sm'

const subCategoryTileClass =
  'flex h-full min-h-[3.25rem] w-full items-center justify-center rounded-xl border px-2.5 py-2 text-xs font-medium leading-snug break-words sm:min-h-[3.5rem] sm:text-sm'

export interface QuickAddExpenseModalProps {
  open: boolean
  onClose: () => void
  /** Exibido no cabeçalho quando o cadastro é por obra */
  obraLabel?: string
  onSubmit: (payload: {
    expense_date: string
    amount_cents: number
    category_code: ExpenseCategoryCode
  }) => void | Promise<void>
}

const QUICK_ADD_PERIOD_KEY = 'dumo-quick-add-expense-month'

const YEAR_PICKLIST_MIN = 2024
const YEAR_PICKLIST_MAX = 2028

function clampYearYYYYMM(yyyyMM: string): string {
  if (!/^\d{4}-\d{2}$/.test(yyyyMM)) return `${YEAR_PICKLIST_MIN}-01`
  const y = Number.parseInt(yyyyMM.slice(0, 4), 10)
  const m = yyyyMM.slice(5, 7)
  if (Number.isNaN(y)) return `${YEAR_PICKLIST_MIN}-${m}`
  const yc = Math.min(YEAR_PICKLIST_MAX, Math.max(YEAR_PICKLIST_MIN, y))
  return `${yc}-${m}`
}

function currentMonthYYYYMM(): string {
  const d = new Date()
  const y = d.getFullYear()
  const m = String(d.getMonth() + 1).padStart(2, '0')
  return `${y}-${m}`
}

function readStoredMonthYYYYMM(): string {
  if (typeof window === 'undefined')
    return clampYearYYYYMM(currentMonthYYYYMM())
  try {
    const raw = window.localStorage.getItem(QUICK_ADD_PERIOD_KEY)
    if (raw && /^\d{4}-\d{2}$/.test(raw)) return clampYearYYYYMM(raw)
  } catch {
    /* ignore */
  }
  return clampYearYYYYMM(currentMonthYYYYMM())
}

function persistMonthYYYYMM(value: string) {
  if (typeof window === 'undefined' || !/^\d{4}-\d{2}$/.test(value)) return
  try {
    window.localStorage.setItem(QUICK_ADD_PERIOD_KEY, value)
  } catch {
    /* ignore */
  }
}

/** Converte YYYY-MM do seletor em data ISO do 1º dia do mês (compatível com filtros e gráficos). */
function firstDayOfMonthISO(monthYYYYMM: string): string {
  return `${monthYYYYMM}-01`
}

const MONTH_OPTIONS: { value: string; label: string }[] = [
  { value: '01', label: 'Janeiro' },
  { value: '02', label: 'Fevereiro' },
  { value: '03', label: 'Março' },
  { value: '04', label: 'Abril' },
  { value: '05', label: 'Maio' },
  { value: '06', label: 'Junho' },
  { value: '07', label: 'Julho' },
  { value: '08', label: 'Agosto' },
  { value: '09', label: 'Setembro' },
  { value: '10', label: 'Outubro' },
  { value: '11', label: 'Novembro' },
  { value: '12', label: 'Dezembro' },
]

const selectPeriodClass =
  'mt-1 w-full rounded-xl border border-navy-100 bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100'

export function QuickAddExpenseModal({
  open,
  onClose,
  obraLabel,
  onSubmit,
}: QuickAddExpenseModalProps) {
  const amountInputRef = useRef<HTMLInputElement>(null)
  const [periodMonth, setPeriodMonth] = useState(readStoredMonthYYYYMM)
  const [amountText, setAmountText] = useState('')
  const [mainId, setMainId] = useState<string | null>(null)
  const [showExtraMainCategories, setShowExtraMainCategories] = useState(false)

  const primaryGroups = useMemo(
    () => EXPENSE_CATEGORY_GROUPS.slice(0, EXPENSE_CATEGORY_PRIMARY_VISIBLE_COUNT),
    [],
  )
  const extraMainGroups = useMemo(
    () => EXPENSE_CATEGORY_GROUPS.slice(EXPENSE_CATEGORY_PRIMARY_VISIBLE_COUNT),
    [],
  )

  const yearOptions = useMemo(() => {
    const list: number[] = []
    for (let y = YEAR_PICKLIST_MIN; y <= YEAR_PICKLIST_MAX; y += 1)
      list.push(y)
    return list
  }, [])

  useEffect(() => {
    if (open) {
      setPeriodMonth(readStoredMonthYYYYMM())
      setAmountText('')
      setMainId(null)
      setShowExtraMainCategories(false)
      queueMicrotask(() => amountInputRef.current?.focus())
    }
  }, [open])

  const selectedGroup = useMemo(
    () => EXPENSE_CATEGORY_GROUPS.find((g) => g.id === mainId) ?? null,
    [mainId],
  )

  const amountCents = useMemo(() => {
    const normalized = amountText.replace(',', '.').trim()
    const n = Number.parseFloat(normalized)
    if (Number.isNaN(n) || n < 0) return null
    return Math.round(n * 100)
  }, [amountText])

  const amountInvalid = amountText.trim() !== '' && amountCents === null
  const canPick = amountCents !== null && amountCents > 0

  function submitCode(code: ExpenseCategoryCode) {
    if (!canPick) return
    persistMonthYYYYMM(periodMonth)
    onSubmit({
      expense_date: firstDayOfMonthISO(periodMonth),
      amount_cents: amountCents,
      category_code: code,
    })
    setAmountText('')
    setMainId(null)
    setShowExtraMainCategories(false)
    queueMicrotask(() => amountInputRef.current?.focus())
  }

  function handleMainClick(groupId: string) {
    if (!canPick) return
    const g = EXPENSE_CATEGORY_GROUPS.find((x) => x.id === groupId)
    if (!g) return
    if (g.subLabels.length === 0) {
      submitCode(buildLeafCategoryCode(g.id))
    } else {
      setMainId(groupId)
    }
  }

  function handleSubClick(subLabel: string) {
    if (!selectedGroup || !canPick) return
    submitCode(buildLeafCategoryCode(selectedGroup.id, subLabel))
  }

  if (!open) return null

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-navy-900/40 p-4 dark:bg-black/50 sm:p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="quick-add-title"
    >
      <div className="relative z-10 max-h-[96dvh] w-full max-w-3xl overflow-y-auto rounded-3xl bg-white shadow-2xl dark:bg-slate-900">
        <div className="flex items-start justify-between gap-3 border-b border-navy-100 px-5 pb-4 pt-5 dark:border-slate-800">
          <div>
            <h2
              id="quick-add-title"
              className="text-lg font-semibold text-navy-900 dark:text-slate-100"
            >
              Cadastro rápido
            </h2>
            {obraLabel ? (
              <p className="mt-1 text-sm font-medium text-indigo-800 dark:text-indigo-200">
                Obra: {obraLabel}
              </p>
            ) : null}
            {selectedGroup ? (
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Categoria{' '}
                <span className="font-medium text-navy-800 dark:text-slate-200">
                  {selectedGroup.label}
                </span>
                : escolha a subcategoria.
              </p>
            ) : null}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-2 text-slate-500 transition hover:bg-navy-50 hover:text-navy-900 dark:hover:bg-slate-800 dark:hover:text-slate-100"
            aria-label="Fechar modal"
          >
            <X className="size-5" />
          </button>
        </div>

        <div className="space-y-4 px-5 py-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="grid grid-cols-2 gap-2 sm:col-span-2">
              <label className="block min-w-0 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
                Mês
                <select
                  value={
                    /^\d{4}-\d{2}$/.test(periodMonth)
                      ? periodMonth.slice(5, 7)
                      : currentMonthYYYYMM().slice(5, 7)
                  }
                  onChange={(e) => {
                    const mm = e.target.value
                    const yy =
                      /^\d{4}-\d{2}$/.test(periodMonth)
                        ? periodMonth.slice(0, 4)
                        : currentMonthYYYYMM().slice(0, 4)
                    const v = `${yy}-${mm}`
                    setPeriodMonth(v)
                    persistMonthYYYYMM(v)
                  }}
                  className={selectPeriodClass}
                >
                  {MONTH_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block min-w-0 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
                Ano
                <select
                  value={
                    /^\d{4}-\d{2}$/.test(periodMonth)
                      ? periodMonth.slice(0, 4)
                      : currentMonthYYYYMM().slice(0, 4)
                  }
                  onChange={(e) => {
                    const yy = e.target.value
                    const mm =
                      /^\d{4}-\d{2}$/.test(periodMonth)
                        ? periodMonth.slice(5, 7)
                        : currentMonthYYYYMM().slice(5, 7)
                    const v = `${yy}-${mm}`
                    setPeriodMonth(v)
                    persistMonthYYYYMM(v)
                  }}
                  className={selectPeriodClass}
                >
                  {yearOptions.map((y) => (
                    <option key={y} value={String(y)}>
                      {y}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="block text-left text-sm font-medium text-slate-700 dark:text-slate-300">
              Valor (R$)
              <input
                ref={amountInputRef}
                type="text"
                inputMode="decimal"
                placeholder="0,00"
                value={amountText}
                onChange={(e) => setAmountText(e.target.value)}
                className={cn(
                  'mt-1 w-full rounded-xl border bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:bg-slate-800 dark:text-slate-100',
                  amountInvalid ? 'border-red-400' : 'border-navy-100 dark:border-slate-700',
                )}
              />
            </label>
          </div>

          {!canPick ? (
            <p className="text-center text-xs text-slate-500 dark:text-slate-400">
              Informe um valor válido para habilitar as categorias.
            </p>
          ) : null}

          {selectedGroup ? (
            <>
              <button
                type="button"
                onClick={() => setMainId(null)}
                className="inline-flex items-center gap-1 text-sm font-medium text-navy-700 hover:text-navy-900 dark:text-slate-300 dark:hover:text-white"
              >
                <ArrowLeft className="size-4" aria-hidden />
                Voltar às categorias
              </button>
              <div className="grid grid-cols-1 gap-2 items-stretch sm:grid-cols-2">
                {selectedGroup.subLabels.map((sub) => (
                  <button
                    key={sub}
                    type="button"
                    disabled={!canPick}
                    onClick={() => handleSubClick(sub)}
                    className={cn(
                      subCategoryTileClass,
                      'text-center transition',
                      !canPick
                        ? 'cursor-not-allowed border-navy-100 bg-navy-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                        : 'border-navy-200 bg-navy-800 text-white shadow-sm hover:bg-navy-700 active:scale-[0.98] dark:bg-navy-600 dark:hover:bg-navy-500',
                    )}
                  >
                    {sub}
                  </button>
                ))}
              </div>
            </>
          ) : (
            <div className="space-y-2">
              <div className="grid grid-cols-1 gap-2 items-stretch sm:grid-cols-2 lg:grid-cols-3">
                {(showExtraMainCategories
                  ? [...primaryGroups, ...extraMainGroups]
                  : primaryGroups
                ).map((g) => (
                  <button
                    key={g.id}
                    type="button"
                    disabled={!canPick}
                    onClick={() => handleMainClick(g.id)}
                    className={cn(
                      mainCategoryTileClass,
                      'transition',
                      !canPick
                        ? 'cursor-not-allowed border-navy-100 bg-navy-50 text-slate-400 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-500'
                        : 'border-navy-200 bg-navy-800 text-white shadow-sm hover:bg-navy-700 active:scale-[0.98] dark:bg-navy-600 dark:hover:bg-navy-500',
                    )}
                  >
                    <span className="max-w-full">{g.label}</span>
                    {g.subLabels.length > 0 ? (
                      <span className="block max-w-full text-[10px] font-normal leading-tight opacity-90 sm:text-[11px]">
                        {g.subLabels.length} opções
                      </span>
                    ) : null}
                  </button>
                ))}

                {!showExtraMainCategories && extraMainGroups.length > 0 ? (
                  <button
                    type="button"
                    disabled={!canPick}
                    onClick={() => setShowExtraMainCategories(true)}
                    aria-expanded={false}
                    aria-label="Mostrar mais categorias"
                    className={cn(
                      mainCategoryTileClass,
                      'border-2 border-dashed transition',
                      !canPick
                        ? 'cursor-not-allowed border-navy-200 text-slate-400 dark:border-slate-700'
                        : 'border-navy-400 text-navy-800 hover:bg-navy-50 active:scale-[0.98] dark:border-slate-500 dark:text-slate-200 dark:hover:bg-slate-800',
                    )}
                  >
                    <Plus className="size-6 shrink-0 stroke-[2.25]" aria-hidden />
                  </button>
                ) : null}
              </div>

              {showExtraMainCategories && extraMainGroups.length > 0 ? (
                <button
                  type="button"
                  onClick={() => setShowExtraMainCategories(false)}
                  className="w-full rounded-xl border border-navy-200 py-2 text-sm font-medium text-slate-600 hover:bg-navy-50 dark:border-slate-600 dark:text-slate-400 dark:hover:bg-slate-800"
                >
                  Ocultar categorias extras
                </button>
              ) : null}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
