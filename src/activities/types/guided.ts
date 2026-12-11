import type { DataType } from '@/domain/dataTypes'
import type { TableName } from '@/domain/pokemonModel'

type GuideTarget = 'model' | 'form' | 'records' | 'assessment'

export interface GuidedField {
  id: string
  part: 'structure' | 'type' | 'row'
}

export type GuidedExample =
  | { kind: 'field', table: TableName, name: string, key?: 'PK', type?: DataType }
  | { kind: 'values', cases: { type: DataType, input: string }[] }
  | { kind: 'record' }
  | { kind: 'keys', matching: boolean }

export interface GuidedFrame {
  text: string
  target?: GuideTarget
  task?: 'trainerKey' | 'trainerNames' | 'trainerAge' | 'trainerForm'
  table?: TableName
  field?: GuidedField
  example?: GuidedExample
}

interface GuidedStep {
  title: string
  frames: GuidedFrame[]
}

const integer: DataType = { name: 'INTEGER' }
const shortText: DataType = { name: 'VARCHAR', length: 30 }
const weight: DataType = { name: 'NUMERIC', precision: 5, scale: 2 }

export const guidedSteps: GuidedStep[] = [
  {
    title: 'Observer le modèle',
    frames: [
      {
        text: 'Observe les champs du MLD de départ. Que manque-t-il pour savoir quelles valeurs chacun peut accepter ?',
        table: 'Dresseur', target: 'model',
      },
      {
        text: 'Lis la première ligne de Dresseur. Le nom pk_dresseur désigne le champ. Le sigle PK indique son rôle de clé primaire, qui identifie chaque enregistrement de la table.',
        table: 'Dresseur', target: 'model', field: { id: 'Dresseur.pk_dresseur', part: 'structure' },
        example: { kind: 'field', table: 'Dresseur', name: 'pk_dresseur', key: 'PK' },
      },
      {
        text: 'Le type s’affiche à droite du nom du champ, à la place du tiret. Dans cet exemple, VARCHAR(30) accepte un texte allant jusqu’à 30 caractères.',
        table: 'Dresseur', target: 'model', field: { id: 'Dresseur.nom', part: 'type' },
        example: { kind: 'field', table: 'Dresseur', name: 'nom', type: shortText },
      },
    ],
  },
  {
    title: 'Construire la table Dresseur',
    frames: [
      {
        text: 'Prépare la table Dresseur pour son formulaire. Observe la clé, le nom, le prénom et l’âge.',
        table: 'Dresseur', target: 'model',
      },
      {
        text: 'Clique sur pk_dresseur dans le MLD et choisis un type entier. La base de données générera la valeur de cette clé à chaque nouvel enregistrement.',
        table: 'Dresseur', target: 'model', task: 'trainerKey', field: { id: 'Dresseur.pk_dresseur', part: 'type' },
      },
      {
        text: 'Pour le deuxième champ, nom, utilise cette fois le panneau Configuration. Choisis un type de texte variable et une longueur, puis fais de même pour prenom. Les deux éditeurs, le champ dans le MLD et le panneau Configuration, modifient les mêmes types.',
        table: 'Dresseur', target: 'model', task: 'trainerNames', field: { id: 'Dresseur.nom', part: 'type' },
      },
      {
        text: 'Choisis un type entier pour age dans l’éditeur de ton choix. Un âge comme 17 peut servir à comparer des valeurs ou à calculer une moyenne.',
        table: 'Dresseur', target: 'model', task: 'trainerAge', field: { id: 'Dresseur.age', part: 'type' },
      },
      {
        text: 'Essaie le formulaire de l’application. Saisis une valeur ou clique sur Enregistrer pour poursuivre. Pour observer un refus, essaie par exemple de saisir « dix-sept » dans le champ Âge.',
        table: 'Dresseur', target: 'form', task: 'trainerForm',
      },
      {
        text: 'Dans les données enregistrées, chaque ligne représente un dresseur. Les valeurs saisies occupent les colonnes correspondantes et la base de données génère automatiquement la valeur de la clé primaire.',
        table: 'Dresseur', target: 'records',
        example: { kind: 'record' },
      },
    ],
  },
  {
    title: 'Comparer les longueurs de texte',
    frames: [
      {
        text: 'Un code de pays comme CH comporte deux lettres. Un nom de famille comme Morel ou Ben Amar peut avoir une longueur différente. Le premier a une taille fixe, le second une taille variable.',
      },
      {
        text: 'CHAR(2) convient au code de deux lettres. VARCHAR(20) accepte les deux noms et fixe une limite de 20 caractères, espaces compris.',
        example: { kind: 'values', cases: [
          { type: { name: 'CHAR', length: 2 }, input: 'CH' },
          { type: { name: 'VARCHAR', length: 20 }, input: 'Morel' },
          { type: { name: 'VARCHAR', length: 20 }, input: 'Ben Amar' },
        ] },
      },
    ],
  },
  {
    title: 'Préserver les codes',
    frames: [
      {
        text: 'Dans la table Espece, 00025 désigne un Pokémon dans le Pokédex. Avec un entier, la base garde 25. Si les zéros font partie du code à afficher, un type textuel garde 00025.',
        table: 'Espece', target: 'model', field: { id: 'Espece.numero', part: 'row' },
        example: { kind: 'values', cases: [
          { type: integer, input: '00025' }, { type: { name: 'VARCHAR', length: 10 }, input: '00025' },
        ] },
      },
      {
        text: 'Un code peut aussi évoluer. Si un numéro de facture devient FAC-2028-00001, un type textuel assez long peut encore l’enregistrer. Demande-toi si la valeur sert à calculer une quantité ou à reconnaître quelque chose.',
        example: { kind: 'values', cases: [
          { type: integer, input: 'FAC-2028-00001' }, { type: { name: 'VARCHAR', length: 15 }, input: 'FAC-2028-00001' },
        ] },
      },
    ],
  },
  {
    title: 'Choisir la capacité utile',
    frames: [
      {
        text: 'Un poids peut comporter des décimales. Dans NUMERIC(5,2), combien de chiffres restent disponibles avant la virgule ?',
        table: 'Individu', target: 'model', field: { id: 'Individu.poids', part: 'row' },
      },
      {
        text: 'NUMERIC(5,2) réserve cinq chiffres au total, dont deux après la virgule. Avec trois chiffres avant la virgule, 999,99 tient dans le champ et 1000 dépasse sa capacité.',
        table: 'Individu', target: 'model', field: { id: 'Individu.poids', part: 'type' },
        example: { kind: 'values', cases: [{ type: weight, input: '999,99' }, { type: weight, input: '1000' }] },
      },
      {
        text: 'TINYINT signé accepte les entiers jusqu’à 127. Pour enregistrer 128, il faut un type plus large, comme SMALLINT.',
        example: { kind: 'values', cases: [
          { type: { name: 'TINYINT' }, input: '128' }, { type: { name: 'SMALLINT' }, input: '128' },
        ] },
      },
      {
        text: 'D’autres types répondent à d’autres besoins. DATE garde une date, TIMESTAMP ajoute une heure et BOOLEAN représente un choix vrai ou faux.',
        example: { kind: 'values', cases: [
          { type: { name: 'DATE' }, input: '2026-12-11' },
          { type: { name: 'TIMESTAMP' }, input: '2026-12-11T09:15' },
          { type: { name: 'BOOLEAN' }, input: 'true' },
        ] },
      },
    ],
  },
  {
    title: 'Relier deux tables',
    frames: [
      {
        text: 'Dans Individu, le champ fk_dresseur renvoie à la clé primaire de Dresseur. Que se passe-t-il si les deux champs ont des types différents ?',
        table: 'Individu', target: 'model', field: { id: 'Individu.fk_dresseur', part: 'structure' },
      },
      {
        text: 'Dans ce modèle, les deux champs de la relation doivent avoir le même type entier. Voici d’abord une paire incompatible.',
        example: { kind: 'keys', matching: false },
      },
      {
        text: 'En choisissant le même type pour les deux clés, la référence devient compatible. Le formulaire d’Individu permet alors de choisir un dresseur existant.',
        table: 'Individu', target: 'form', field: { id: 'Individu.fk_dresseur', part: 'type' },
        example: { kind: 'keys', matching: true },
      },
    ],
  },
  {
    title: 'À toi de jouer',
    frames: [
      {
        text: 'Choisis une table à terminer. Observe les valeurs enregistrées et consulte la description des champs ou la fiche des types au besoin.',
        target: 'model',
      },
    ],
  },
  {
    title: 'Valider une table',
    frames: [
      {
        text: 'Clique sur Contrôler cette table. Regarde les icônes dans le MLD, ouvre les explications des champs signalés et corrige les choix bloquants. Un choix fonctionnel avec avertissement permet de valider la table.',
        target: 'assessment',
      },
      {
        text: 'Pour terminer le tutoriel, valide au moins une table. Tu peux ensuite poursuivre l’exercice avec les autres tables pour obtenir un MLD entièrement validé.',
        target: 'assessment',
      },
    ],
  },
]

export const instructorGuide = [
  ['Pourquoi ne pas mettre VARCHAR partout ?', 'Faire essayer un âge saisi comme texte, puis discuter du tri, des comparaisons et des calculs.'],
  ['Un code composé de chiffres doit-il être un entier ?', 'Faire prédire le résultat pour 00001, puis révéler FAC-2028-00001. Relier l’exemple au numéro de Pokédex.'],
  ['Quand choisir CHAR ou VARCHAR ?', 'Comparer un code de longueur fixe à un nom. Faire tester une longueur trop courte.'],
  ['Que signifie NUMERIC(5,2) ?', 'Faire essayer 999,99, puis une valeur de capacité supérieure. Faire compter les chiffres avant et après la virgule.'],
  ['Quel type choisir pour une clé étrangère ?', 'Comparer une FK et sa PK de référence. Faire provoquer une incompatibilité, puis la corriger.'],
] as const
