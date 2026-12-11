export const integerRanges = {
  TINYINT: [-128n, 127n],
  SMALLINT: [-32768n, 32767n],
  INTEGER: [-2147483648n, 2147483647n],
  BIGINT: [-(2n ** 63n), 2n ** 63n - 1n],
} as const

export const typeNames = [
  'TINYINT', 'SMALLINT', 'INTEGER', 'BIGINT', 'CHAR', 'VARCHAR', 'NUMERIC', 'DATE', 'TIMESTAMP', 'BOOLEAN',
] as const

export type TypeName = typeof typeNames[number]
export type IntegerName = keyof typeof integerRanges
export interface DataType {
  name: TypeName
  length?: number
  precision?: number
  scale?: number
}

// Les valeurs exactes qui dépassent la représentation de JavaScript restent sérialisables.
export type CellValue = null | string | number | boolean | { numeric: string }

export const parameterLimits = { CHAR: 255, VARCHAR: 65535, precision: 65, scale: 30 }

export function isIntegerType (name: TypeName): name is IntegerName {
  return Object.hasOwn(integerRanges, name)
}

export function typeParametersError (type?: DataType) {
  if (!type) return 'Choisis un type.'
  if (type.name === 'CHAR' || type.name === 'VARCHAR') {
    const limit = parameterLimits[type.name]
    if (!Number.isInteger(type.length) || type.length! < 1 || type.length! > limit) {
      return `La longueur doit être un entier de 1 à ${limit}.`
    }
  }
  if (type.name === 'NUMERIC') {
    const { precision, scale } = type
    if (!Number.isInteger(precision) || precision! < 1 || precision! > parameterLimits.precision) {
      return `La précision doit être un entier de 1 à ${parameterLimits.precision}.`
    }
    const limit = Math.min(precision!, parameterLimits.scale)
    if (!Number.isInteger(scale) || scale! < 0 || scale! > limit) {
      return `L’échelle doit être un entier de 0 à ${limit}.`
    }
  }
  return ''
}

export function formatType (type?: DataType) {
  if (!type) return '—'
  if (type.name === 'CHAR' || type.name === 'VARCHAR') return `${type.name}(${type.length ?? '…'})`
  if (type.name === 'NUMERIC') return `NUMERIC(${type.precision ?? '…'},${type.scale ?? '…'})`
  return type.name
}

function normalizeNumber (raw: string) {
  const [whole, fraction = ''] = raw.replace(/^[+-]/, '').replace(',', '.').split('.')
  const integer = whole.replace(/^0+/, '') || '0'
  const decimal = fraction.replace(/0+$/, '')
  const sign = raw.startsWith('-') && (integer !== '0' || decimal) ? '-' : ''
  return sign + integer + (decimal ? `.${decimal}` : '')
}

export function numericText (value: CellValue) {
  if (typeof value === 'number') return String(value)
  if (value !== null && typeof value === 'object') return value.numeric
}

export function cellKey (value: CellValue) {
  const numeric = numericText(value)
  return numeric === undefined ? JSON.stringify(value) : `number:${normalizeNumber(numeric)}`
}

export function formatCell (value: CellValue) {
  if (value === null) return 'NULL'
  if (typeof value === 'object') return value.numeric.replace('.', ',')
  if (typeof value === 'boolean') return value ? 'Vrai' : 'Faux'
  return value === '' ? '« »' : String(value)
}

function validDate (value: string) {
  if (!/^[1-9]\d{3}-\d{2}-\d{2}$/.test(value)) return false
  const date = new Date(`${value}T00:00:00Z`)
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value
}

export function valueError (type: DataType, value: CellValue): string {
  const parametersError = typeParametersError(type)
  if (parametersError) return parametersError
  if (value === null) return ''

  const numeric = numericText(value)
  if (isIntegerType(type.name)) {
    if (numeric === undefined || !/^-?\d+(?:\.0+)?$/.test(numeric)) return 'Une valeur entière est attendue.'
    const integer = BigInt(normalizeNumber(numeric))
    const [min, max] = integerRanges[type.name]
    if (integer < min || integer > max) return `Valeur hors capacité (${min} à ${max}).`
  } else if (type.name === 'NUMERIC') {
    if (numeric === undefined) return 'Une valeur décimale est attendue.'
    const [whole, fraction = ''] = normalizeNumber(numeric).replace('-', '').split('.')
    const digitsBefore = whole === '0' ? 0 : whole.length
    if (digitsBefore > type.precision! - type.scale! || fraction.length > type.scale!) {
      return `Au plus ${type.precision! - type.scale!} chiffre(s) avant la virgule et ${type.scale} après.`
    }
  } else if (type.name === 'CHAR' || type.name === 'VARCHAR') {
    if (typeof value !== 'string') return 'Une valeur textuelle est attendue.'
    if ([...value].length > type.length!) return `La longueur maximale est de ${type.length} caractère(s).`
  } else if (type.name === 'DATE') {
    if (typeof value !== 'string' || !validDate(value)) return 'Une date valide est attendue.'
  } else if (type.name === 'TIMESTAMP') {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}T(?:[01]\d|2[0-3]):[0-5]\d(?::[0-5]\d)?$/.test(value)
      || !validDate(value.slice(0, 10))) return 'Une date et une heure valides sont attendues.'
  } else if (typeof value !== 'boolean') {
    return 'Choisis Vrai ou Faux.'
  }
  return ''
}

export function parseInput (type: DataType, input: string) {
  let value: CellValue = input
  if (isIntegerType(type.name) || type.name === 'NUMERIC') {
    const raw = input.trim()
    const pattern = isIntegerType(type.name) ? /^[+-]?\d+$/ : /^[+-]?(?:\d+(?:[.,]\d+)?|[.,]\d+)$/
    if (pattern.test(raw)) {
      const normalized = normalizeNumber(raw)
      const integer = Number(normalized)
      value = Number.isSafeInteger(integer) && !normalized.includes('.') ? integer : { numeric: normalized }
    }
  } else if (type.name === 'BOOLEAN' && (input === 'true' || input === 'false')) {
    value = input === 'true'
  }
  return { value, error: valueError(type, value) }
}

export function inputValue (value: CellValue): string {
  if (value === null) return ''
  if (typeof value === 'object') return value.numeric.replace('.', ',')
  return String(value)
}

export function editorInputType (type?: DataType) {
  if (type?.name === 'DATE') return 'date'
  if (type?.name === 'TIMESTAMP') return 'datetime-local'
  return 'text'
}

export function editorInputMode (type?: DataType) {
  if (type?.name === 'NUMERIC') return 'decimal'
  if (type && isIntegerType(type.name)) return 'numeric'
  return undefined
}
