import { Plus } from 'lucide-react'

export interface FloatingActionButtonProps {
  onClick: () => void
  label?: string
}

export function FloatingActionButton({
  onClick,
  label = 'Nova despesa',
}: FloatingActionButtonProps) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="fixed bottom-6 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-navy-800 text-white shadow-lg shadow-navy-900/30 ring-2 ring-white transition hover:bg-navy-700 active:scale-95 dark:bg-navy-600 dark:shadow-black/40 dark:ring-slate-800 sm:bottom-8 sm:right-8"
      aria-label={label}
      title={label}
    >
      <Plus className="size-7" strokeWidth={2.25} aria-hidden />
    </button>
  )
}
