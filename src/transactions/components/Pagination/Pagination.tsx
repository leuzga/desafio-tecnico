import { PAGINATION_TEXT } from '../../constants/transaction.constants'
import type { FetchResult, FilterAction, PageSize } from '../../types/transaction.types'
import './Pagination.css'

interface PaginationProps {
  result: FetchResult
  dispatch: React.Dispatch<FilterAction>
}

const PAGE_SIZE_OPTIONS: PageSize[] = [10, 25, 50]

/**
 * Pagination controls: prev/next buttons, page info text, and page size selector.
 * Dispatches SET_PAGE and SET_PAGE_SIZE actions.
 */
export function Pagination({ result, dispatch }: PaginationProps) {
  const { page, totalPages, total, pageSize } = result

  const handlePrev = () => {
    dispatch({ type: 'SET_PAGE', payload: page - 1 })
  }

  const handleNext = () => {
    dispatch({ type: 'SET_PAGE', payload: page + 1 })
  }

  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const value = Number(e.target.value) as PageSize
    dispatch({ type: 'SET_PAGE_SIZE', payload: value })
  }

  return (
    <div className="pagination">
      <span className="pagination-info">
        {PAGINATION_TEXT.PAGE_INFO(page, totalPages, total)}
      </span>

      <div className="pagination-controls">
        <div className="pagination-page-size">
          <span>{PAGINATION_TEXT.PAGE_SIZE_LABEL}</span>
          <select
            className="pagination-page-size-select"
            value={pageSize}
            onChange={handlePageSizeChange}
            aria-label={PAGINATION_TEXT.PAGE_SIZE_LABEL}
          >
            {PAGE_SIZE_OPTIONS.map((size) => (
              <option key={size} value={size}>
                {size}
              </option>
            ))}
          </select>
        </div>

        <button
          className="pagination-btn"
          onClick={handlePrev}
          disabled={page <= 1}
          aria-label={PAGINATION_TEXT.PREVIOUS}
        >
          {PAGINATION_TEXT.PREVIOUS}
        </button>

        <button
          className="pagination-btn"
          onClick={handleNext}
          disabled={page >= totalPages}
          aria-label={PAGINATION_TEXT.NEXT}
        >
          {PAGINATION_TEXT.NEXT}
        </button>
      </div>
    </div>
  )
}
