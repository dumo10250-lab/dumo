import { Pencil, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { CategoryDistributionChart } from '../components/dashboard/CategoryDistributionChart'
import { ConfirmDialog } from '../components/ui/ConfirmDialog'
import { useExpenses } from '../context/ExpensesContext'
import { formatBRLFromCents } from '../lib/utils'
import {
  EXPENSE_CATEGORY_GROUPS,
  aggregateSubsWithinGroup,
  chartColorForCategoryCode,
  getAllLeafCategoryCodes,
  getCategoryLabel,
  migrateLegacyCategoryCode,
  parseLeafCategoryCode,
  subSlicePaletteForGroup,
} from '../types/categories'
import type { ObraId } from '../types/obras'
import { OBRA_IDS, OBRA_LABEL } from '../types/obras'
import type { ExpenseCategoryCode } from '../types/types'

const LEAF_CODES = getAllLeafCategoryCodes()

const EXPENSE_YEAR_MIN = 2024
const EXPENSE_YEAR_MAX = 2028

function clampYearString(y: string): string {
  const n = Number.parseInt(y, 10)
  if (!Number.isFinite(n))
    return String(EXPENSE_YEAR_MAX)
  return String(
    Math.min(EXPENSE_YEAR_MAX, Math.max(EXPENSE_YEAR_MIN, n)),
  )
}

type PeriodScope = 'all' | 'month' | 'year'

function formatDisplayDate(iso: string): string {
  const [y, m, d] = iso.split('-').map(Number)
  if (!y || !m || !d) return iso
  return new Date(y, m - 1, d).toLocaleDateString('pt-BR')
}

function currentYearMonthStrings() {
  const n = new Date()
  const y = n.getFullYear()
  const m = String(n.getMonth() + 1).padStart(2, '0')
  return { year: y, monthKey: `${y}-${m}` }
}

function centsFromAmountText(text: string): number | null {
  const normalized = text.replace(',', '.').trim()
  const n = Number.parseFloat(normalized)
  if (Number.isNaN(n) || n < 0) return null
  return Math.round(n * 100)
}

export function Expenses() {
  const { expenses, updateExpense, removeExpense } = useExpenses()
  const { year: defaultYear, monthKey: defaultMonth } = currentYearMonthStrings()

  const [categoryFilter, setCategoryFilter] = useState<string>('')
  const [obraFilter, setObraFilter] = useState<'' | ObraId>('')
  const [periodScope, setPeriodScope] = useState<PeriodScope>('all')
  const [monthValue, setMonthValue] = useState(defaultMonth)
  const [yearValue, setYearValue] = useState(() =>
    clampYearString(String(defaultYear)),
  )

  const [editingId, setEditingId] = useState<string | null>(null)
  const [editDate, setEditDate] = useState('')
  const [editAmount, setEditAmount] = useState('')
  const [editCategory, setEditCategory] = useState<ExpenseCategoryCode>(
    () => LEAF_CODES[0] ?? 'mao_de_obra',
  )
  const [editObra, setEditObra] = useState<ObraId>('alta_ville')

  const [deleteId, setDeleteId] = useState<string | null>(null)

  useEffect(() => {
    if (periodScope === 'year') {
      setYearValue((prev) => clampYearString(prev))
    }
  }, [periodScope])

  const filtered = useMemo(() => {
    let list = [...expenses]

    if (categoryFilter) {
      const g = EXPENSE_CATEGORY_GROUPS.find((x) => x.id === categoryFilter)
      if (g && g.subLabels.length > 0) {
        list = list.filter((e) => {
          const { groupId } = parseLeafCategoryCode(
            migrateLegacyCategoryCode(e.category_code),
          )
          return groupId === categoryFilter
        })
      } else {
        list = list.filter((e) => e.category_code === categoryFilter)
      }
    }

    if (obraFilter) {
      list = list.filter((e) => e.obra_id === obraFilter)
    }

    if (periodScope === 'month' && monthValue) {
      list = list.filter((e) => e.expense_date.startsWith(monthValue))
    } else if (periodScope === 'year' && yearValue) {
      list = list.filter((e) => e.expense_date.startsWith(yearValue))
    }

    list.sort((a, b) => b.expense_date.localeCompare(a.expense_date))
    return list
  }, [expenses, categoryFilter, obraFilter, periodScope, monthValue, yearValue])

  const selectedCategoryGroup = useMemo(
    () =>
      categoryFilter
        ? EXPENSE_CATEGORY_GROUPS.find((g) => g.id === categoryFilter) ?? null
        : null,
    [categoryFilter],
  )

  const filteredTotalCents = useMemo(
    () => filtered.reduce((acc, e) => acc + e.amount_cents, 0),
    [filtered],
  )

  const expenseCategoryDetailPie = useMemo(() => {
    if (!categoryFilter || !selectedCategoryGroup) return null
    const group = selectedCategoryGroup
    const t = filtered.reduce((acc, e) => acc + e.amount_cents, 0)
    if (group.subLabels.length > 0) {
      const slices = aggregateSubsWithinGroup(filtered, categoryFilter)
      return {
        slices,
        fills:
          slices.length > 0
            ? subSlicePaletteForGroup(categoryFilter, slices.length)
            : undefined,
        title: `Detalhe — ${group.label}`,
      }
    }
    if (t <= 0) {
      return {
        slices: [] as {
          code: ExpenseCategoryCode
          name: string
          value: number
        }[],
        fills: undefined,
        title: `Detalhe — ${group.label}`,
      }
    }
    return {
      slices: [
        {
          code: categoryFilter as ExpenseCategoryCode,
          name: group.label,
          value: t,
        },
      ],
      fills: [chartColorForCategoryCode(categoryFilter)],
      title: `Detalhe — ${group.label}`,
    }
  }, [categoryFilter, selectedCategoryGroup, filtered])

  function startEdit(row: (typeof expenses)[0]) {
    setEditingId(row.id)
    setEditDate(row.expense_date)
    setEditCategory(row.category_code)
    setEditAmount(String(row.amount_cents / 100).replace('.', ','))
    setEditObra(row.obra_id)
  }

  function cancelEdit() {
    setEditingId(null)
  }

  async function saveEdit() {
    if (!editingId) return
    const cents = centsFromAmountText(editAmount)
    if (cents === null || cents <= 0) return
    const result = await updateExpense(editingId, {
      expense_date: editDate,
      amount_cents: cents,
      category_code: editCategory,
      obra_id: editObra,
    })
    if (!result.error) setEditingId(null)
  }

  const deleteTarget = deleteId
    ? expenses.find((e) => e.id === deleteId)
    : null

  return (
    <div className="mx-auto max-w-5xl px-4 py-6 sm:px-6 sm:py-10">
      <header className="mb-6 text-left">
        <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          Incorporadora DUMO
        </p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-navy-900 dark:text-slate-100 sm:text-3xl">
          Despesas
        </h1>
      </header>

      <div className="mb-6 grid gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 xl:items-end">
        <label className="block min-w-[160px] flex-1 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
          Obra
          <select
            value={obraFilter}
            onChange={(e) => setObraFilter(e.target.value as '' | ObraId)}
            className="mt-1 w-full rounded-xl border border-navy-100 bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="">Todas</option>
            {OBRA_IDS.map((id) => (
              <option key={id} value={id}>
                {OBRA_LABEL[id]}
              </option>
            ))}
          </select>
        </label>

        <label className="block min-w-[160px] flex-1 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
          Categoria (grupo)
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="mt-1 w-full rounded-xl border border-navy-100 bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="">Todas</option>
            {EXPENSE_CATEGORY_GROUPS.map((g) => (
              <option key={g.id} value={g.id}>
                {g.label}
              </option>
            ))}
          </select>
        </label>

        <label className="block min-w-[160px] flex-1 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
          Período
          <select
            value={periodScope}
            onChange={(e) => setPeriodScope(e.target.value as PeriodScope)}
            className="mt-1 w-full rounded-xl border border-navy-100 bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
          >
            <option value="all">Todo o período</option>
            <option value="month">Mês</option>
            <option value="year">Ano</option>
          </select>
        </label>

        {periodScope === 'month' ? (
          <label className="block min-w-[180px] flex-1 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
            Mês / ano
            <input
              type="month"
              value={monthValue}
              onChange={(e) => setMonthValue(e.target.value)}
              className="mt-1 w-full rounded-xl border border-navy-100 bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </label>
        ) : null}

        {periodScope === 'year' ? (
          <label className="block min-w-[140px] flex-1 text-left text-sm font-medium text-slate-700 dark:text-slate-300">
            Ano
            <select
              value={yearValue}
              onChange={(e) => setYearValue(clampYearString(e.target.value))}
              className="mt-1 w-full rounded-xl border border-navy-100 bg-navy-50/50 px-3 py-2.5 text-navy-900 outline-none ring-navy-700 focus:ring-2 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              {Array.from(
                { length: EXPENSE_YEAR_MAX - EXPENSE_YEAR_MIN + 1 },
                (_, i) => EXPENSE_YEAR_MIN + i,
              ).map((y) => (
                <option key={y} value={String(y)}>
                  {y}
                </option>
              ))}
            </select>
          </label>
        ) : null}
      </div>

      <div className="mb-6 flex flex-col gap-1 rounded-2xl border border-navy-100 bg-white px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center sm:justify-between">
        <span className="text-sm font-medium text-slate-600 dark:text-slate-400">
          Total com os filtros atuais
        </span>
        <span className="text-lg font-bold tabular-nums text-navy-900 dark:text-slate-100">
          {formatBRLFromCents(filteredTotalCents)}
        </span>
      </div>

      {expenseCategoryDetailPie ? (
        <div className="mb-6">
          <CategoryDistributionChart
            title={expenseCategoryDetailPie.title}
            subtitle="Respeita obra e período selecionados; com subs, por subcategoria; sem subs, total do grupo."
            data={expenseCategoryDetailPie.slices}
            sliceFills={expenseCategoryDetailPie.fills}
            summaryTotalCents={filteredTotalCents}
          />
        </div>
      ) : null}

      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900">
        {filtered.length === 0 ? (
          <p className="p-8 text-center text-sm text-slate-500 dark:text-slate-400">
            Nenhuma despesa encontrada com esses filtros.
          </p>
        ) : (
          <>
            <div className="space-y-3 p-3 md:hidden">
              {filtered.map((row) => {
                const isEditing = editingId === row.id
                return (
                  <article
                    key={row.id}
                    className="rounded-xl border border-navy-100 bg-navy-50/40 p-3 dark:border-slate-700 dark:bg-slate-800/40"
                  >
                    {isEditing ? (
                      <div className="space-y-3">
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Data
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          />
                        </label>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Obra
                          <select
                            value={editObra}
                            onChange={(e) =>
                              setEditObra(e.target.value as ObraId)
                            }
                            className="mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          >
                            {OBRA_IDS.map((id) => (
                              <option key={id} value={id}>
                                {OBRA_LABEL[id]}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Categoria
                          <select
                            value={editCategory}
                            onChange={(e) =>
                              setEditCategory(e.target.value as ExpenseCategoryCode)
                            }
                            className="mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          >
                            {LEAF_CODES.map((c) => (
                              <option key={c} value={c}>
                                {getCategoryLabel(c)}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                          Valor
                          <input
                            type="text"
                            inputMode="decimal"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="mt-1 w-full rounded-lg border border-navy-200 bg-white px-3 py-2 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          />
                        </label>
                        <div className="flex gap-2 pt-1">
                          <button
                            type="button"
                            onClick={saveEdit}
                            className="flex-1 rounded-lg bg-success-600 px-3 py-2 text-xs font-semibold text-white hover:bg-success-500"
                          >
                            Salvar
                          </button>
                          <button
                            type="button"
                            onClick={cancelEdit}
                            className="flex-1 rounded-lg border border-navy-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-navy-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                          >
                            Cancelar
                          </button>
                        </div>
                      </div>
                    ) : (
                      <>
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
                              {formatDisplayDate(row.expense_date)}
                            </p>
                            <p className="mt-1 text-sm font-medium text-slate-800 dark:text-slate-100">
                              {getCategoryLabel(row.category_code)}
                            </p>
                            <p className="mt-0.5 text-xs text-indigo-700 dark:text-indigo-300">
                              {OBRA_LABEL[row.obra_id]}
                            </p>
                          </div>
                          <p className="text-sm font-semibold text-navy-900 dark:text-slate-100">
                            {formatBRLFromCents(row.amount_cents)}
                          </p>
                        </div>
                        <div className="mt-3 flex gap-2">
                          <button
                            type="button"
                            onClick={() => startEdit(row)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-navy-200 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-navy-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                            aria-label="Editar despesa"
                          >
                            <Pencil className="size-3.5" />
                            Editar
                          </button>
                          <button
                            type="button"
                            onClick={() => setDeleteId(row.id)}
                            className="flex flex-1 items-center justify-center gap-1 rounded-lg border border-red-200 px-3 py-2 text-xs font-medium text-red-700 hover:bg-red-50 dark:border-red-900/40 dark:text-red-400 dark:hover:bg-red-950/40"
                            aria-label="Excluir despesa"
                          >
                            <X className="size-3.5" />
                            Excluir
                          </button>
                        </div>
                      </>
                    )}
                  </article>
                )
              })}
            </div>

            <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[760px] text-left text-sm">
              <thead>
                <tr className="border-b border-navy-100 bg-navy-50/80 dark:border-slate-800 dark:bg-slate-800/50">
                  <th className="px-4 py-3 font-semibold text-navy-900 dark:text-slate-200">
                    Data
                  </th>
                  <th className="px-4 py-3 font-semibold text-navy-900 dark:text-slate-200">
                    Obra
                  </th>
                  <th className="px-4 py-3 font-semibold text-navy-900 dark:text-slate-200">
                    Categoria
                  </th>
                  <th className="px-4 py-3 font-semibold text-navy-900 dark:text-slate-200">
                    Valor
                  </th>
                  <th className="w-28 px-4 py-3 text-right font-semibold text-navy-900 dark:text-slate-200">
                    Ações
                  </th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((row) => {
                  const isEditing = editingId === row.id
                  return (
                    <tr
                      key={row.id}
                      className="border-b border-navy-50 last:border-0 dark:border-slate-800"
                    >
                      <td className="px-4 py-3 align-middle text-slate-700 dark:text-slate-300">
                        {isEditing ? (
                          <input
                            type="date"
                            value={editDate}
                            onChange={(e) => setEditDate(e.target.value)}
                            className="w-full min-w-[140px] rounded-lg border border-navy-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          />
                        ) : (
                          formatDisplayDate(row.expense_date)
                        )}
                      </td>
                      <td className="max-w-[140px] px-4 py-3 align-middle text-slate-700 dark:text-slate-300">
                        {isEditing ? (
                          <select
                            value={editObra}
                            onChange={(e) =>
                              setEditObra(e.target.value as ObraId)
                            }
                            className="w-full rounded-lg border border-navy-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          >
                            {OBRA_IDS.map((id) => (
                              <option key={id} value={id}>
                                {OBRA_LABEL[id]}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-sm font-medium text-indigo-900 dark:text-indigo-200">
                            {OBRA_LABEL[row.obra_id]}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        {isEditing ? (
                          <select
                            value={editCategory}
                            onChange={(e) =>
                              setEditCategory(
                                e.target.value as ExpenseCategoryCode,
                              )
                            }
                            className="w-full min-w-[140px] rounded-lg border border-navy-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          >
                            {LEAF_CODES.map((c) => (
                              <option key={c} value={c}>
                                {getCategoryLabel(c)}
                              </option>
                            ))}
                          </select>
                        ) : (
                          <span className="text-slate-800 dark:text-slate-200">
                            {getCategoryLabel(row.category_code)}
                          </span>
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle font-medium text-navy-900 dark:text-slate-100">
                        {isEditing ? (
                          <input
                            type="text"
                            inputMode="decimal"
                            value={editAmount}
                            onChange={(e) => setEditAmount(e.target.value)}
                            className="w-full min-w-[100px] rounded-lg border border-navy-200 px-2 py-1.5 text-sm dark:border-slate-600 dark:bg-slate-800 dark:text-slate-100"
                          />
                        ) : (
                          formatBRLFromCents(row.amount_cents)
                        )}
                      </td>
                      <td className="px-4 py-3 align-middle">
                        <div className="flex justify-end gap-1">
                          {isEditing ? (
                            <>
                              <button
                                type="button"
                                onClick={saveEdit}
                                className="rounded-lg bg-success-600 px-2.5 py-1.5 text-xs font-semibold text-white hover:bg-success-500"
                              >
                                Salvar
                              </button>
                              <button
                                type="button"
                                onClick={cancelEdit}
                                className="rounded-lg border border-navy-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-navy-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                              >
                                Cancelar
                              </button>
                            </>
                          ) : (
                            <>
                              <button
                                type="button"
                                onClick={() => startEdit(row)}
                                className="rounded-lg p-2 text-slate-600 hover:bg-navy-100 hover:text-navy-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-100"
                                aria-label="Editar despesa"
                                title="Editar"
                              >
                                <Pencil className="size-4" />
                              </button>
                              <button
                                type="button"
                                onClick={() => setDeleteId(row.id)}
                                className="rounded-lg p-2 text-red-600 hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
                                aria-label="Excluir despesa"
                                title="Excluir"
                              >
                                <X className="size-4" />
                              </button>
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
            </div>
          </>
        )}
      </div>

      <p className="mt-4 text-left text-xs text-slate-500 dark:text-slate-500">
        {filtered.length} registro(s) exibido(s)
      </p>

      <ConfirmDialog
        open={!!deleteId}
        title="Excluir despesa?"
        message={
          deleteTarget
            ? `Remover ${formatBRLFromCents(deleteTarget.amount_cents)} em ${formatDisplayDate(deleteTarget.expense_date)} — ${OBRA_LABEL[deleteTarget.obra_id]} (${getCategoryLabel(deleteTarget.category_code)})? Esta ação não pode ser desfeita.`
            : ''
        }
        confirmLabel="Excluir"
        cancelLabel="Cancelar"
        variant="danger"
        onCancel={() => setDeleteId(null)}
        onConfirm={async () => {
          if (deleteId) await removeExpense(deleteId)
          setDeleteId(null)
        }}
      />
    </div>
  )
}
