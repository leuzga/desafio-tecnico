import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { TransactionRow } from '../../../transactions/components/TransactionRow/TransactionRow'
import type { Transaction } from '../../../transactions/types/transaction.types'

const BASE_TX: Transaction = {
  id: 'txn-0001',
  date: '2026-03-17T12:00:00.000Z',
  description: 'Transferencia de prueba',
  type: 'credit',
  status: 'completed',
  amount: 1000,
  currency: 'USD',
  accountOrigin: 'CL00000000000000007919',
  accountDestination: 'CL00000000000000015838',
}

function renderInTable(tx: Transaction) {
  return render(
    <table>
      <tbody>
        <TransactionRow transaction={tx} />
      </tbody>
    </table>
  )
}

describe('TransactionRow', () => {
  it('renders description text', () => {
    renderInTable(BASE_TX)
    expect(screen.getByText('Transferencia de prueba')).toBeDefined()
  })

  it('shows credit badge for credit transactions', () => {
    renderInTable(BASE_TX)
    expect(screen.getByText('Crédito')).toBeDefined()
  })

  it('shows debit badge for debit transactions', () => {
    renderInTable({ ...BASE_TX, type: 'debit' })
    expect(screen.getByText('Débito')).toBeDefined()
  })

  it('shows completed status badge', () => {
    renderInTable(BASE_TX)
    expect(screen.getByText('Completado')).toBeDefined()
  })

  it('shows pending status badge', () => {
    renderInTable({ ...BASE_TX, status: 'pending' })
    expect(screen.getByText('Pendiente')).toBeDefined()
  })

  it('shows failed status badge', () => {
    renderInTable({ ...BASE_TX, status: 'failed' })
    expect(screen.getByText('Fallido')).toBeDefined()
  })

  it('applies failed row class for failed transactions', () => {
    const { container } = renderInTable({ ...BASE_TX, status: 'failed' })
    const row = container.querySelector('tr')
    expect(row?.className).toContain('transaction-row--failed')
  })

  it('does not apply failed row class for non-failed transactions', () => {
    const { container } = renderInTable(BASE_TX)
    const row = container.querySelector('tr')
    expect(row?.className).not.toContain('transaction-row--failed')
  })

  it('renders credit amount with credit class', () => {
    const { container } = renderInTable(BASE_TX)
    const amountEl = container.querySelector('.transaction-amount--credit')
    expect(amountEl).toBeTruthy()
  })

  it('renders debit amount with debit class', () => {
    const { container } = renderInTable({ ...BASE_TX, type: 'debit' })
    const amountEl = container.querySelector('.transaction-amount--debit')
    expect(amountEl).toBeTruthy()
  })

  it('renders account origin tooltip wrapper', () => {
    const { container } = renderInTable(BASE_TX)
    expect(container.querySelector('.account-tooltip-wrapper')).toBeTruthy()
  })
})
