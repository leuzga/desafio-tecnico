import { FILTER_CHIP_LABELS, STATUS_LABELS, TYPE_LABELS } from '../../constants/transaction.constants'
import type { FilterAction, FilterState } from '../../types/transaction.types'
import './FilterChips.css'

interface FilterChipsProps {
  filterState: FilterState
  dispatch: React.Dispatch<FilterAction>
}

interface Chip {
  label: string
  onRemove: () => void
}

/**
 * Renders a row of dismissible chips for each active filter.
 * Each chip label shows the filter name and value; clicking removes that filter.
 * Returns null when no filters are active.
 */
export function FilterChips({ filterState, dispatch }: FilterChipsProps) {
  const { filters, debouncedSearch } = filterState

  const chips: Chip[] = []

  if (filters.dateFrom)
    chips.push({
      label: FILTER_CHIP_LABELS.DATE_FROM(filters.dateFrom),
      onRemove: () => dispatch({ type: 'SET_DATE_FROM', payload: undefined }),
    })

  if (filters.dateTo)
    chips.push({
      label: FILTER_CHIP_LABELS.DATE_TO(filters.dateTo),
      onRemove: () => dispatch({ type: 'SET_DATE_TO', payload: undefined }),
    })

  if (filters.type)
    chips.push({
      label: FILTER_CHIP_LABELS.TYPE(TYPE_LABELS[filters.type] ?? filters.type),
      onRemove: () => dispatch({ type: 'SET_TYPE', payload: undefined }),
    })

  if (filters.status)
    chips.push({
      label: FILTER_CHIP_LABELS.STATUS(STATUS_LABELS[filters.status] ?? filters.status),
      onRemove: () => dispatch({ type: 'SET_STATUS', payload: undefined }),
    })

  if (filters.currency)
    chips.push({
      label: FILTER_CHIP_LABELS.CURRENCY(filters.currency),
      onRemove: () => dispatch({ type: 'SET_CURRENCY', payload: undefined }),
    })

  if (filters.amountMin !== undefined)
    chips.push({
      label: FILTER_CHIP_LABELS.AMOUNT_MIN(String(filters.amountMin)),
      onRemove: () => dispatch({ type: 'SET_AMOUNT_MIN', payload: undefined }),
    })

  if (filters.amountMax !== undefined)
    chips.push({
      label: FILTER_CHIP_LABELS.AMOUNT_MAX(String(filters.amountMax)),
      onRemove: () => dispatch({ type: 'SET_AMOUNT_MAX', payload: undefined }),
    })

  if (debouncedSearch)
    chips.push({
      label: FILTER_CHIP_LABELS.SEARCH(debouncedSearch),
      onRemove: () => dispatch({ type: 'SET_SEARCH', payload: undefined }),
    })

  if (chips.length === 0) return null

  return (
    <div className="filter-chips" role="list" aria-label="Filtros activos">
      {chips.map((chip) => (
        <span key={chip.label} className="filter-chip" role="listitem">
          <span className="filter-chip-label">{chip.label}</span>
          <button
            className="filter-chip-remove"
            onClick={chip.onRemove}
            aria-label={FILTER_CHIP_LABELS.REMOVE_ARIA(chip.label)}
            type="button"
          >
            ×
          </button>
        </span>
      ))}
    </div>
  )
}
