import Skeleton, { SkeletonTheme } from 'react-loading-skeleton'
import 'react-loading-skeleton/dist/skeleton.css'
import type { PageSize } from '../../types/transaction.types'
import './TransactionTableSkeleton.css'

interface TransactionTableSkeletonProps {
  /** Number of skeleton rows to render — matches the current pageSize */
  rows: PageSize
}

const COLUMN_WIDTHS = ['120px', '220px', '80px', '90px', '110px', '160px'] as const

/**
 * Renders skeleton rows matching the TransactionTable column structure.
 * Must be rendered inside a <tbody> element.
 * Uses react-loading-skeleton for animated placeholders.
 */
export function TransactionTableSkeleton({ rows }: TransactionTableSkeletonProps) {
  return (
    <SkeletonTheme baseColor="#f3f4f6" highlightColor="#e5e7eb">
      <tbody>
        {Array.from({ length: rows }, (_, rowIndex) => (
          <tr key={rowIndex} className="skeleton-row">
            {COLUMN_WIDTHS.map((width, colIndex) => (
              <td key={colIndex} className="skeleton-cell">
                <Skeleton width={width} height={16} />
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </SkeletonTheme>
  )
}
