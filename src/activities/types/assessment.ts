import { isIntegerType, typeParametersError, valueError } from '@/domain/dataTypes'
import type { DataType } from '@/domain/dataTypes'
import { fieldId, pokemonModel, primaryField, relationships } from '@/domain/pokemonModel'
import type { ModelField, TableName } from '@/domain/pokemonModel'
import { keyTypesMatch } from '@/domain/records'
import type { ModelTypes } from '@/domain/records'
import { initialRecords } from './scenario'

export type FeedbackLevel = 'adapted' | 'warning' | 'blocked'
interface Feedback {
  level: FeedbackLevel
  message: string
}

export type TableAssessment = Record<string, Feedback>

const scenario = initialRecords()
const adapted: Feedback = { level: 'adapted', message: 'Ce choix répond au besoin.' }
const warn = (message: string): Feedback => ({ level: 'warning', message })
const block = (message: string): Feedback => ({ level: 'blocked', message })

function checkText (field: ModelField, type: DataType) {
  if (type.name !== 'CHAR' && type.name !== 'VARCHAR') {
    return block('Ce champ contient du texte. Les lettres et, dans un code, les zéros initiaux doivent être conservés.')
  }
  const length = type.length!
  if (field.name === 'sexe') {
    if (length > 5) return block('La capacité est trop grande pour un code d’un caractère.')
    return length === 1 ? adapted : warn('Cette capacité fonctionne, mais le code tient sur un seul caractère.')
  }
  const isCode = field.name === 'numero' || field.name === 'generation'
  const [min, preferredMin, preferredMax, max] = isCode ? [3, 5, 10, 20] : [15, 20, 50, 100]
  if (length < min) return block('La capacité est trop courte pour les valeurs attendues.')
  if (length > max) return block('La capacité dépasse la plage pertinente pour ce champ.')
  if (type.name === 'CHAR') return warn('La longueur fixe convient techniquement. La longueur des valeurs peut varier.')
  return length >= preferredMin && length <= preferredMax ? adapted : warn('La capacité fonctionne. Réexamine sa taille pour ce champ.')
}

function checkField (table: TableName, field: ModelField, types: ModelTypes): Feedback {
  const type = types[fieldId(table, field)]
  const parametersError = typeParametersError(type)
  if (!type || parametersError) return block(parametersError)

  if (field.key) {
    if (!isIntegerType(type.name)) return block('Utilise un type entier pour cet identifiant technique.')
    if (scenario[table].some(record => valueError(type, record.values[field.name]))) {
      return block('Le type ne couvre pas les identifiants du scénario.')
    }
    if (field.reference) {
      const primary = primaryField(field.reference)!
      const target = types[fieldId(field.reference, primary)]
      if (!keyTypesMatch(type, target)) {
        return block(`Vérifie que cette clé et ${field.reference}.${primary.name} ont le même type entier.`)
      }
    }
    return type.name === 'INTEGER' || type.name === 'SMALLINT'
      ? adapted
      : warn(type.name === 'BIGINT' ? 'La capacité est largement supérieure aux besoins du scénario.' : 'La capacité convient au scénario, avec une faible marge de croissance.')
  }

  if (field.type.name === 'NUMERIC') {
    if (type.name !== 'NUMERIC' || type.scale! < 2 || type.precision! - type.scale! < 3) {
      return block('Ce champ doit conserver une mesure exacte comme 999,99.')
    }
    return type.scale === 2 && type.precision! - type.scale <= 4
      ? adapted
      : warn('La mesure peut être enregistrée. Cette précision ou cette échelle est plus grande que nécessaire.')
  }

  if (field.type.name === 'INTEGER') {
    if (!isIntegerType(type.name) && (type.name !== 'NUMERIC' || type.scale !== 0)) {
      return block('Ce champ représente une quantité entière.')
    }
    if (scenario[table].some(record => valueError(type, record.values[field.name]))) {
      return block('La capacité est insuffisante pour les valeurs du scénario.')
    }
    return type.name === 'INTEGER' || type.name === 'SMALLINT' ? adapted : warn('Le type accepte les valeurs. Compare sa capacité à celle d’un entier usuel.')
  }

  return checkText(field, type)
}

export function assessTable (table: TableName, types: ModelTypes): TableAssessment {
  return Object.fromEntries(pokemonModel[table].map(field => [field.name, checkField(table, field, types)]))
}

export function affectedTables (table: TableName, field: ModelField) {
  // Un contrôle de clé étrangère dépend du type de la clé primaire cible.
  const dependent = field.key === 'PK'
    ? relationships.filter(relation => relation.target === table && relation.primary.name === field.name).map(relation => relation.table)
    : []
  return [table, ...new Set(dependent)]
}
