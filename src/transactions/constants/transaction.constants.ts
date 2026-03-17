// ─── UI text constants for the transactions domain ──────────────────────────────
// All static text must be sourced from here — never hardcoded in components.

// ─── Table headers ──────────────────────────────────────────────────────────────
export const TABLE_HEADERS = {
  DATE: 'Fecha',
  DESCRIPTION: 'Descripción',
  TYPE: 'Tipo',
  STATUS: 'Estado',
  AMOUNT: 'Monto',
  ACCOUNT_ORIGIN: 'Cuenta Origen',
} as const

// ─── Transaction type labels ─────────────────────────────────────────────────────
export const TYPE_LABELS: Record<string, string> = {
  credit: 'Crédito',
  debit: 'Débito',
}

// ─── Transaction status labels ───────────────────────────────────────────────────
export const STATUS_LABELS: Record<string, string> = {
  completed: 'Completado',
  pending: 'Pendiente',
  failed: 'Fallido',
}

// ─── Filter labels ───────────────────────────────────────────────────────────────
export const FILTER_LABELS = {
  DATE_FROM: 'Desde',
  DATE_TO: 'Hasta',
  TYPE: 'Tipo',
  STATUS: 'Estado',
  CURRENCY: 'Moneda',
  AMOUNT_MIN: 'Monto mínimo',
  AMOUNT_MAX: 'Monto máximo',
  SEARCH: 'Buscar descripción',
  CLEAR: 'Limpiar filtros',
  EXPORT_CSV: 'Exportar CSV',
  EXPORT_CSV_LOADING: 'Exportando...',
  DATE_RANGE_ERROR: 'La fecha "desde" debe ser anterior a "hasta"',
  AMOUNT_RANGE_ERROR: 'El monto mínimo no puede ser mayor al máximo',
} as const

// ─── Filter chip labels ───────────────────────────────────────────────────────────
export const FILTER_CHIP_LABELS = {
  DATE_FROM: (v: string) => `Desde: ${v}`,
  DATE_TO: (v: string) => `Hasta: ${v}`,
  TYPE: (v: string) => `Tipo: ${v}`,
  STATUS: (v: string) => `Estado: ${v}`,
  CURRENCY: (v: string) => `Moneda: ${v}`,
  AMOUNT_MIN: (v: string) => `Min: ${v}`,
  AMOUNT_MAX: (v: string) => `Max: ${v}`,
  SEARCH: (v: string) => `Buscar: "${v}"`,
  REMOVE_ARIA: (label: string) => `Quitar filtro: ${label}`,
} as const

// ─── Filter placeholder / option labels ──────────────────────────────────────────
export const FILTER_OPTIONS = {
  ALL_TYPES: 'Todos los tipos',
  ALL_STATUSES: 'Todos los estados',
  ALL_CURRENCIES: 'Todas las monedas',
  SEARCH_PLACEHOLDER: 'Buscar por descripción...',
  AMOUNT_MIN_PLACEHOLDER: 'Mínimo',
  AMOUNT_MAX_PLACEHOLDER: 'Máximo',
} as const

// ─── Empty state ─────────────────────────────────────────────────────────────────
export const EMPTY_STATE_TEXT = {
  TITLE: 'No se encontraron transacciones',
  SUBTITLE: 'Intenta ajustar o limpiar los filtros activos',
  CLEAR_BUTTON: 'Limpiar filtros',
} as const

// ─── Error state ─────────────────────────────────────────────────────────────────
export const ERROR_STATE_TEXT = {
  DETAIL: 'No se pudieron cargar las transacciones',
  RETRY_BUTTON: 'Reintentar',
  MAX_RETRIES_MESSAGE: 'Se alcanzó el límite de reintentos. Por favor contacta a soporte.',
} as const

export const MAX_RETRY_COUNT = 3

export const ERROR_MESSAGES: Record<string, string> = {
  SERVER_ERROR: 'Error interno del servidor',
  UNKNOWN_ERROR: 'Error desconocido',
}

// ─── Error boundary ───────────────────────────────────────────────────────────────
export const ERROR_BOUNDARY_TEXT = {
  TITLE: 'Algo salió mal',
  SUBTITLE: 'Se produjo un error inesperado en la aplicación.',
  RELOAD_BUTTON: 'Recargar página',
} as const

// ─── Tooltip ─────────────────────────────────────────────────────────────────────
export const TOOLTIP_TEXT = {
  DESTINATION_LABEL: 'Destino:',
} as const

// ─── Pagination ──────────────────────────────────────────────────────────────────
export const PAGINATION_TEXT = {
  PREVIOUS: 'Anterior',
  NEXT: 'Siguiente',
  PAGE_SIZE_LABEL: 'Filas por página:',
  PAGE_INFO: (page: number, totalPages: number, total: number) =>
    `Página ${page} de ${totalPages} — ${total} resultados`,
} as const

// ─── Dashboard ───────────────────────────────────────────────────────────────────
export const DASHBOARD_TEXT = {
  TITLE: 'Historial de Transacciones',
  LOADING_ARIA: 'Cargando transacciones',
  SKELETON_ARIA: 'Cargando transacciones',
} as const

// ─── CSV export ──────────────────────────────────────────────────────────────────
export const CSV_HEADERS = [
  'Fecha',
  'Descripción',
  'Tipo',
  'Estado',
  'Monto',
  'Moneda',
  'Cuenta Origen',
  'Cuenta Destino',
] as const

// ─── Sort indicators ─────────────────────────────────────────────────────────────
export const SORT_ICONS = {
  ASC: '▲',
  DESC: '▼',
  NONE: '⇅',
} as const
