import { memo } from 'react'
import { STATUS_LABELS, TABLE_HEADERS, TYPE_LABELS } from '../../constants/transaction.constants'
import type { Transaction } from '../../types/transaction.types'
import { formatAmount, formatDate } from '../../utils/format.utils'
import { AccountTooltip } from '../AccountTooltip/AccountTooltip'
import './TransactionRow.css'

interface TransactionRowProps {
  transaction: Transaction
}

/**
 * Renders a single transaction as a table row.
 * - Debit amounts are red, credit amounts are green
 * - Failed rows have a muted red background
 * - Account origin shows a tooltip with the destination account on hover
 * Memoized to prevent re-renders when sibling rows or parent state changes.
 */
export const TransactionRow = memo(function TransactionRow({ transaction }: TransactionRowProps) {
  const { date, description, type, status, amount, currency, accountOrigin, accountDestination } =
    transaction

  const rowClass = [
    'transaction-row',
    status === 'failed' ? 'transaction-row--failed' : '',
  ]
    .filter(Boolean)
    .join(' ')

  const amountClass = [
    'transaction-amount',
    type === 'credit' ? 'transaction-amount--credit' : 'transaction-amount--debit',
  ].join(' ')

  return (
    <tr className={rowClass}>
      <td className="transaction-cell">{formatDate(date)}</td>
      <td className="transaction-cell transaction-cell--description">
        <span className="transaction-description-text" title={description}>
          {description}
        </span>
      </td>
      <td className="transaction-cell">
        <span className={`transaction-badge transaction-badge--${type}`}>
          {TYPE_LABELS[type] ?? type}
        </span>
      </td>
      <td className="transaction-cell">
        <span className={`transaction-badge transaction-badge--${status}`}>
          {STATUS_LABELS[status] ?? status}
        </span>
      </td>
      <td className="transaction-cell transaction-cell--amount">
        <span className={amountClass}>{formatAmount(amount, currency)}</span>
      </td>
      <td className="transaction-cell" aria-label={TABLE_HEADERS.ACCOUNT_ORIGIN}>
        <AccountTooltip
          accountOrigin={accountOrigin}
          accountDestination={accountDestination}
        />
      </td>
    </tr>
  )
})
