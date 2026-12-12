import { noConstraint, referenceConstraints, uniqueGroups } from '@/domain/constraints'
import type { ModelConstraints } from '@/domain/constraints'
import { fieldId, pokemonModel } from '@/domain/pokemonModel'
import type { TableName } from '@/domain/pokemonModel'
import type { TableAssessment } from '@/activities/types/assessment'

export function assessConstraints (table: TableName, constraints: ModelConstraints): TableAssessment {
  const expectedGroups = uniqueGroups(table, referenceConstraints)
  const groups = uniqueGroups(table, constraints)

  return Object.fromEntries(pokemonModel[table].map(field => {
    const id = fieldId(table, field)
    const actual = constraints[id] ?? noConstraint
    const expected = referenceConstraints[id] ?? noConstraint
    let message = ''

    if (typeof actual.unique === 'number' && groups.get(actual.unique)?.length === 1) {
      message = 'Ce groupe contient un seul champ. Vérifie les champs qui forment la combinaison.'
    } else if (actual.required !== expected.required) {
      message = 'Vérifie si la règle métier autorise une valeur absente pour ce champ.'
    } else if (typeof actual.unique === 'number' && typeof expected.unique === 'number') {
      const members = groups.get(actual.unique)
      const expectedMembers = expectedGroups.get(expected.unique)
      if (members?.join() !== expectedMembers?.join()) message = 'Vérifie quels champs doivent appartenir à la même combinaison.'
    } else if (actual.unique !== expected.unique) {
      message = 'Vérifie si l’unicité porte sur ce champ seul, sur une combinaison ou si elle est nécessaire.'
    }
    return [field.name, { level: message ? 'blocked' : 'adapted', message: message || 'Ce choix respecte le besoin métier.' }]
  }))
}
