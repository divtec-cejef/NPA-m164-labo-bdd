import type { DataType } from './dataTypes'

export const tableNames = ['Dresseur', 'Individu', 'Espece', 'Element', 'Attaque', 'Attaque_Espece'] as const
export type TableName = typeof tableNames[number]

export interface ModelField {
  name: string
  reference?: TableName
  key?: 'PK' | 'FK' | 'PFK'
  type: DataType
  constraints?: readonly ('M' | 'UID' | 'UID-1')[]
}

function primaryKey (name: string): ModelField {
  return { name, key: 'PK', type: { name: 'INTEGER' } }
}

function foreignKey (name: string, reference: TableName, options: { composite?: boolean, mandatory?: boolean } = {}): ModelField {
  return {
    name,
    reference,
    key: options.composite ? 'PFK' : 'FK',
    type: { name: 'INTEGER' },
    constraints: options.mandatory ? ['M'] : undefined,
  }
}

function textField (name: string, length: number, constraints?: ModelField['constraints']): ModelField {
  return { name, type: { name: 'VARCHAR', length }, constraints }
}

function quantity (name: string): ModelField {
  return { name, type: { name: 'INTEGER' } }
}

function weight (name: string): ModelField {
  return { name, type: { name: 'NUMERIC', precision: 5, scale: 2 } }
}

export const pokemonModel: Record<TableName, readonly ModelField[]> = {
  Dresseur: [primaryKey('pk_dresseur'), textField('nom', 50, ['UID-1']), textField('prenom', 50, ['UID-1']), quantity('age')],
  Individu: [
    primaryKey('pk_individu'), foreignKey('fk_espece', 'Espece', { mandatory: true }), foreignKey('fk_dresseur', 'Dresseur'),
    textField('nom', 20), { name: 'sexe', type: { name: 'CHAR', length: 1 } }, quantity('taille'), weight('poids'),
    quantity('niveau'), quantity('pv'),
  ],
  Espece: [
    primaryKey('pk_espece'), foreignKey('fk_type_principal', 'Element', { mandatory: true }),
    foreignKey('fk_type_secondaire', 'Element'), textField('numero', 5, ['UID']), textField('nom_officiel', 50, ['UID']),
    textField('generation', 5, ['M']), quantity('taille_moyenne'), weight('poids_moyen'),
  ],
  Element: [primaryKey('pk_element'), textField('nom', 50, ['UID'])],
  Attaque: [primaryKey('pk_attaque'), foreignKey('fk_type', 'Element', { mandatory: true }), textField('nom', 50, ['UID'])],
  Attaque_Espece: [
    foreignKey('pfk_attaque', 'Attaque', { composite: true }),
    foreignKey('pfk_espece', 'Espece', { composite: true }),
  ],
}

export function primaryField (table: TableName) {
  return pokemonModel[table].find(field => field.key === 'PK')
}

export function fieldId (table: TableName, field: ModelField) {
  return `${table}.${field.name}`
}

export const relationships = tableNames.flatMap(table => pokemonModel[table].flatMap(field =>
  field.reference ? [{ table, field, target: field.reference, primary: primaryField(field.reference)! }] : [],
))
