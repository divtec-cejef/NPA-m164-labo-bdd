import assert from 'node:assert/strict'
import { after, test } from 'node:test'
import { createServer } from 'vite'

const vite = await createServer({
  envFile: false,
  appType: 'custom',
  server: { middlewareMode: true, hmr: false, ws: false, watch: null },
})
after(() => vite.close())

const { referenceTypes, referenceConstraints } = await vite.ssrLoadModule('/src/domain/constraints.ts')
const { assessConstraints } = await vite.ssrLoadModule('/src/activities/constraints/assessment.ts')
const { constraintDemonstration } = await vite.ssrLoadModule('/src/activities/constraints/guided.ts')
const { initialConstraintRecords } = await vite.ssrLoadModule('/src/activities/constraints/scenario.ts')
const { tableNames } = await vite.ssrLoadModule('/src/domain/pokemonModel.ts')
const { recordErrors, recordsRespectKeys, replaceSimulatedRecords, saveSimulatedRecord } = await vite.ssrLoadModule('/src/domain/records.ts')
const { loadConstraintsWork, saveConstraintsWork } = await vite.ssrLoadModule('/src/services/constraintsActivityStorage.ts')

const entry = (raw = '', isNull = false) => ({ raw, isNull })
const trainer = (nom, prenom) => ({ nom: entry(nom, nom === null), prenom: entry(prenom, prenom === null) })
const required = { required: true, unique: 'none' }
const group = number => ({ required: true, unique: number })

test('initialise le MLD typé et un jeu de données indépendant avec des clés cohérentes', () => {
  const records = initialConstraintRecords()
  assert.equal(Object.keys(referenceTypes).length, 28)
  assert.equal(recordsRespectKeys(records), true)
  records.Dresseur.pop()
  assert.equal(initialConstraintRecords().Dresseur.length, 3)
  for (const table of tableNames) {
    assert(Object.values(assessConstraints(table, referenceConstraints)).every(item => item.level === 'adapted'))
    const sample = initialConstraintRecords()
    for (const record of sample[table]) {
      assert.deepEqual(recordErrors(table, record, referenceTypes, sample, referenceConstraints), {})
    }
  }
})

test('distingue NULL, chaîne vide et unicité individuelle facultative', () => {
  const records = initialConstraintRecords()
  const save = (input, constraints) => saveSimulatedRecord('Dresseur', input, referenceTypes, records, undefined, constraints)
  assert.equal(save(trainer(null, 'Léa'), { 'Dresseur.nom': required }).success, false)
  assert.equal(save(trainer('', 'Luc'), { 'Dresseur.nom': required }).success, true)
  const unique = { 'Dresseur.nom': { required: false, unique: 'individual' } }
  assert.equal(save(trainer(null, 'Lou'), unique).success, true)
  assert.equal(save(trainer(null, 'Léo'), unique).success, true)
  assert.equal(save(trainer('', 'Lina'), unique).success, false)
})

test('contrôle une unicité composite et accepte un numéro de groupe équivalent', () => {
  const records = initialConstraintRecords()
  const constraints = { 'Dresseur.nom': group(7), 'Dresseur.prenom': group(7) }
  const save = (input, id) => saveSimulatedRecord('Dresseur', input, referenceTypes, records, id, constraints)
  const thomas = save(trainer('Dupont', 'Thomas'))
  assert.equal(thomas.success, true)
  assert.equal(save(trainer('Dupont', 'Marie')).success, true)
  assert.equal(save(trainer('Martin', 'Thomas')).success, true)
  assert.equal(save(trainer('Dupont', 'Thomas')).success, false)
  assert.equal(save(trainer('Dupont', 'Thomas'), thomas.record.id).success, true)
  assert.equal(save(trainer('Dupont', null)).success, false)
  assert.equal(assessConstraints('Dresseur', constraints).nom.level, 'adapted')
  assert.equal(assessConstraints('Dresseur', { 'Dresseur.nom': group(7) }).nom.level, 'blocked')
  assert.equal(assessConstraints('Dresseur', {
    'Dresseur.nom': { required: true, unique: 'individual' },
    'Dresseur.prenom': { required: true, unique: 'individual' },
  }).nom.level, 'blocked')
})

test('accepte les répétitions d’une combinaison facultative contenant NULL', () => {
  const records = initialConstraintRecords()
  const constraints = {
    'Dresseur.nom': { required: true, unique: 1 },
    'Dresseur.prenom': { required: false, unique: 1 },
  }
  const save = input => saveSimulatedRecord('Dresseur', input, referenceTypes, records, undefined, constraints)
  assert.equal(save(trainer('Dupont', null)).success, true)
  assert.equal(save(trainer('Dupont', null)).success, true)
  assert.equal(save(trainer('Dupont', '')).success, true)
  assert.equal(save(trainer('Dupont', '')).success, false)
})

test('conserve les lignes devenues incompatibles et protège les références', () => {
  const records = initialConstraintRecords()
  const allowed = saveSimulatedRecord('Individu', {}, referenceTypes, records, undefined, {})
  assert.equal(allowed.success, true)
  const constraints = { 'Individu.fk_espece': required }
  assert.match(recordErrors('Individu', allowed.record, referenceTypes, records, constraints).fk_espece, /obligatoire/)
  const count = records.Individu.length
  assert.equal(saveSimulatedRecord('Individu', {}, referenceTypes, records, undefined, constraints).success, false)
  assert.equal(records.Individu.length, count)
  assert.match(replaceSimulatedRecords('Espece', records.Espece.slice(1), records), /utilise encore une clé/)
  assert.equal(records.Espece.length, 3)
  const link = { pfk_attaque: entry('number:1'), pfk_espece: entry('number:1') }
  assert.equal(saveSimulatedRecord('Attaque_Espece', link, referenceTypes, records).success, false)
})

test('rejoue les démonstrations sur des données temporaires cohérentes', () => {
  const accepted = name => constraintDemonstration(name).map(demo => demo.results.map(result => result.accepted))
  assert.deepEqual(accepted('presence'), [[true]])
  assert.deepEqual(accepted('mandatory'), [[false]])
  assert.deepEqual(accepted('unique'), [[true, true], [true, false]])
  assert.deepEqual(accepted('uniqueNull'), [[true, false, true, true]])
  assert.deepEqual(accepted('identifier'), [[false, true, false]])
  assert.deepEqual(accepted('composite'), [[true, true, true, true], [true, false, false, false], [true, true, true, false]])
  assert.deepEqual(accepted('references'), [[true, false]])
  const [presence] = constraintDemonstration('presence')
  assert.equal(presence.table, 'Espece')
  assert(presence.columns.includes('nom_officiel'))
  assert.equal(presence.results[0].values.nom_officiel, null)
})

test('signale les données d’exemple en imposant à tort une unicité individuelle', () => {
  const records = initialConstraintRecords()
  const constraints = { 'Dresseur.nom': { required: true, unique: 'individual' } }
  for (const record of records.Dresseur.slice(0, 2)) {
    assert.match(recordErrors('Dresseur', record, referenceTypes, records, constraints).nom, /existe déjà/)
  }
  assert.equal(records.Dresseur.length, 3)
})

test('restaure la 4.2 indépendamment de la 4.1 et rejette les sauvegardes incohérentes', () => {
  const previous = Object.getOwnPropertyDescriptor(globalThis, 'localStorage')
  const storage = new Map([['labo:activity:4.1', 'mon travail en 4.1']])
  Object.defineProperty(globalThis, 'localStorage', {
    configurable: true,
    value: { getItem: key => storage.get(key) ?? null, setItem: (key, value) => storage.set(key, value) },
  })
  try {
    assert.deepEqual(loadConstraintsWork(), {})
    const work = { constraints: { 'Dresseur.nom': group(7) }, records: initialConstraintRecords(),
      checked: ['Dresseur'], guided: { step: 1, frame: 0, finished: false } }
    assert.equal(saveConstraintsWork(work), true)
    assert.deepEqual(loadConstraintsWork().work, work)
    assert.equal(storage.get('labo:activity:4.1'), 'mon travail en 4.1')
    storage.set('labo:activity:4.2', JSON.stringify({ version: 1, work: {
      ...work, guided: { step: 4, frame: 2, tested: true, finished: false },
    } }))
    assert.deepEqual(loadConstraintsWork().work, { ...work, guided: { step: 4, frame: 0, finished: false } })
    storage.set('labo:activity:4.2', JSON.stringify({ version: 2, work: {
      ...work, guided: { step: 0, frame: 1, finished: false },
    } }))
    assert.deepEqual(loadConstraintsWork().work, { ...work, guided: { step: 0, frame: 1, finished: false } })
    work.constraints['Dresseur.pk_dresseur'] = required
    saveConstraintsWork(work)
    assert.match(loadConstraintsWork().error, /incompatible/)
  } finally {
    if (previous) Object.defineProperty(globalThis, 'localStorage', previous)
    else delete globalThis.localStorage
  }
})
