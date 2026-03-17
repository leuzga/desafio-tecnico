import type { FilterAction, FilterState } from '../types/transaction.types'
import { INITIAL_FILTER_STATE } from './useUrlFilters'

/**
 * Pure reducer for filter state management.
 * Rules:
 * - All filter-changing actions reset page to 1
 * - SET_PAGE_SIZE also resets page to 1
 * - SET_SEARCH only updates raw filters.search (no page reset — debounce handles it)
 * - COMMIT_SEARCH updates debouncedSearch and resets page to 1
 * - CLEAR_FILTERS resets everything but preserves pageSize (user preference)
 *
 * @param state - current FilterState
 * @param action - dispatched FilterAction
 * @returns new FilterState (immutable)
 */
export function filterReducer(state: FilterState, action: FilterAction): FilterState {
  switch (action.type) {
    case 'SET_DATE_FROM':
      return { ...state, page: 1, filters: { ...state.filters, dateFrom: action.payload } }
    case 'SET_DATE_TO':
      return { ...state, page: 1, filters: { ...state.filters, dateTo: action.payload } }
    case 'SET_TYPE':
      return { ...state, page: 1, filters: { ...state.filters, type: action.payload } }
    case 'SET_STATUS':
      return { ...state, page: 1, filters: { ...state.filters, status: action.payload } }
    case 'SET_CURRENCY':
      return { ...state, page: 1, filters: { ...state.filters, currency: action.payload } }
    case 'SET_AMOUNT_MIN':
      return { ...state, page: 1, filters: { ...state.filters, amountMin: action.payload } }
    case 'SET_AMOUNT_MAX':
      return { ...state, page: 1, filters: { ...state.filters, amountMax: action.payload } }
    case 'SET_SEARCH':
      // Only updates raw input; debounce effect will fire COMMIT_SEARCH
      return { ...state, filters: { ...state.filters, search: action.payload } }
    case 'COMMIT_SEARCH':
      return { ...state, page: 1, debouncedSearch: action.payload ?? '' }
    case 'SET_PAGE':
      return { ...state, page: action.payload }
    case 'SET_PAGE_SIZE':
      return { ...state, page: 1, pageSize: action.payload }
    case 'SET_SORT':
      return { ...state, page: 1, sort: action.payload }
    case 'CLEAR_FILTERS':
      // Preserve pageSize — it's a user preference, not a filter
      return { ...INITIAL_FILTER_STATE, pageSize: state.pageSize }
    default:
      return state
  }
}
