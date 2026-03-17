import { SORT_ICONS, TABLE_HEADERS } from '../../constants/transaction.constants'
import type {
  FilterAction,
  FetchResult,
  SortColumn,
  SortState,
} from '../../types/transaction.types'
import { TransactionRow } from '../TransactionRow/TransactionRow'
import { TransactionTableSkeleton } from '../TransactionTableSkeleton/TransactionTableSkeleton'
import './TransactionTable.css'

interface TransactionTableProps {
  result: FetchResult
  sort: SortState
  isLoading: boolean
  dispatch: React.Dispatch<FilterAction>
}

interface SortableHeaderProps {
  label: string
  column: SortColumn
  sort: SortState
  onSort: (column: SortColumn) => void
  className?: string
}

/**
 * Renders a sortable column header with a sort direction indicator.
 */
function SortableHeader({ label, column, sort, onSort, className = '' }: SortableHeaderProps) {
  const isActive = sort.column === column
  const icon = isActive
    ? sort.direction === 'asc'
      ? SORT_ICONS.ASC
      : SORT_ICONS.DESC
    : SORT_ICONS.NONE

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' || e.key === ' ') {
      e.preventDefault()
      onSort(column)
    }
  }

  return (
    <th
      className={`transaction-th transaction-th--sortable ${className}`}
      onClick={() => onSort(column)}
      onKeyDown={handleKeyDown}
      role="columnheader"
      tabIndex={0}
      aria-sort={isActive ? (sort.direction === 'asc' ? 'ascending' : 'descending') : 'none'}
    >
      {label}
      <span className="transaction-sort-icon" aria-hidden="true">
        {icon}
      </span>
    </th>
  )
}

/**
 * Transaction data table with sortable date and amount columns.
 * Shows a skeleton overlay while loading (re-uses same table structure).
 */
export function TransactionTable({ result, sort, isLoading, dispatch }: TransactionTableProps) {
  const handleSort = (column: SortColumn) => {
    const direction =
      sort.column === column && sort.direction === 'desc' ? 'asc' : 'desc'
    dispatch({ type: 'SET_SORT', payload: { column, direction } })
  }

  return (
    <div className="transaction-table-wrapper">
      <table className="transaction-table" aria-label="Tabla de transacciones">
        <thead className="transaction-table-head">
          <tr>
            <SortableHeader
              label={TABLE_HEADERS.DATE}
              column="date"
              sort={sort}
              onSort={handleSort}
            />
            <th className="transaction-th">{TABLE_HEADERS.DESCRIPTION}</th>
            <th className="transaction-th">{TABLE_HEADERS.TYPE}</th>
            <th className="transaction-th">{TABLE_HEADERS.STATUS}</th>
            <SortableHeader
              label={TABLE_HEADERS.AMOUNT}
              column="amount"
              sort={sort}
              onSort={handleSort}
              className="transaction-th--amount"
            />
            <th className="transaction-th">{TABLE_HEADERS.ACCOUNT_ORIGIN}</th>
          </tr>
        </thead>
        {isLoading ? (
          <TransactionTableSkeleton rows={result.pageSize} />
        ) : (
          <tbody>
            {result.data.map((tx) => (
              <TransactionRow key={tx.id} transaction={tx} />
            ))}
          </tbody>
        )}

      </table>
    </div>
  )
}
