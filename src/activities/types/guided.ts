import type { DataType } from '@/domain/dataTypes'
import type { TableName } from '@/domain/pokemonModel'

type GuideTarget = 'model' | 'form' | 'records' | 'assessment'

export interface GuidedField {
  id: string
  part: 'structure' | 'type' | 'row'
  previewType?: DataType
}

export type GuidedExample =
  | { kind: 'values', cases: { type: DataType, input: string }[] }
  | { kind: 'record' }
  | { kind: 'keys', foreignType: DataType, primaryType: DataType }

export interface GuidedFrame {
  text: string
  note?: { title: 'Attention' | 'Astuce' | 'À retenir', text: string }
  assignments?: { name: string, label: string, type: DataType }[]
  target?: GuideTarget
  task?: 'trainerKey' | 'trainerFields' | 'trainerForm'
  table?: TableName
  fields?: GuidedField[]
  example?: GuidedExample
}

interface GuidedStep {
  title: string
  frames: GuidedFrame[]
}

const integer: DataType = { name: 'INTEGER' }
const shortText: DataType = { name: 'VARCHAR', length: 30 }
const weight: DataType = { name: 'NUMERIC', precision: 5, scale: 2 }

function trainerKeyExample (foreignType: DataType): Pick<GuidedFrame, 'fields' | 'example'> {
  return {
    fields: [
      { id: 'Individu.fk_dresseur', part: 'type', previewType: foreignType },
      { id: 'Dresseur.pk_dresseur', part: 'type', previewType: integer },
    ],
    example: { kind: 'keys', foreignType, primaryType: integer },
  }
}

export const guidedSteps: GuidedStep[] = [
  {
    title: 'Observer le modèle',
    frames: [
      {
        text: 'Observe les champs du MLD de départ. Que manque-t-il pour savoir quelles valeurs chacun peut accepter ?',
        table: 'Dresseur', target: 'model',
      },
      {
        text: 'Il manque le type. Sur la ligne pk_dresseur, PK indique que le champ est la clé primaire. On indique son type à droite du nom du champ. Ici, la clé est un entier, INTEGER.',
        table: 'Dresseur', target: 'model', fields: [{ id: 'Dresseur.pk_dresseur', part: 'structure', previewType: integer }],
      },
      {
        text: 'Dans la même colonne, le champ nom peut prendre le type VARCHAR(30). Il accepte un texte de longueur variable, jusqu’à 30 caractères.',
        table: 'Dresseur', target: 'model', fields: [{ id: 'Dresseur.nom', part: 'type', previewType: shortText }],
      },
    ],
  },
  {
    title: 'Construire la table Dresseur',
    frames: [
      {
        text: 'À toi de construire la table Dresseur. Clique sur pk_dresseur dans le MLD et choisis un type entier. La base de données générera la valeur de cette clé à chaque nouvel enregistrement.',
        table: 'Dresseur', target: 'model', task: 'trainerKey', fields: [{ id: 'Dresseur.pk_dresseur', part: 'type' }],
      },
      {
        text: 'Utilise le panneau Configuration pour attribuer les types suivants aux trois champs. Un âge comme 17 peut servir à comparer des valeurs ou à calculer une moyenne.',
        table: 'Dresseur', target: 'model', task: 'trainerFields',
        assignments: [
          { name: 'nom', label: 'Nom', type: shortText },
          { name: 'prenom', label: 'Prénom', type: shortText },
          { name: 'age', label: 'Âge', type: integer },
        ],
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
        text: 'CHAR(2) convient à un code de pays à deux lettres comme CH. VARCHAR(20) accepte des noms de longueurs différentes, comme Morel et Ben Amar, jusqu’à 20 caractères, espaces compris.',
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
        note: { title: 'Attention', text: 'Pour calculer avec des valeurs entières, préfère un type entier comme INTEGER. Pour conserver un code tel qu’il a été saisi, choisis un type textuel.' },
        table: 'Espece', target: 'model', fields: [{ id: 'Espece.numero', part: 'row' }],
        example: { kind: 'values', cases: [
          { type: integer, input: '00025' }, { type: { name: 'VARCHAR', length: 10 }, input: '00025' },
        ] },
      },
      {
        text: 'Un numéro de facture peut évoluer de 00001 à FAC-2028-00001. Un VARCHAR assez long peut accueillir les deux formats.',
        note: { title: 'Astuce', text: 'Si la valeur est un code et qu’elle ne sert à aucun calcul, préfère VARCHAR. Tu pourras accueillir des lettres ou des tirets plus tard sans changer le type.' },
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
        text: 'NUMERIC(5,2) réserve cinq chiffres au total, dont deux après la virgule. Avec trois chiffres avant la virgule, 999,99 tient dans le champ et 1000 dépasse sa capacité.',
        table: 'Individu', target: 'model', fields: [{ id: 'Individu.poids', part: 'type' }],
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
        text: 'Dans Individu, fk_dresseur renvoie à la clé primaire de Dresseur. Dans ce modèle, deux clés de types différents ne permettent pas de relier les lignes. Donne le même type à la clé étrangère et à la clé primaire.',
        table: 'Individu', target: 'model',
        ...trainerKeyExample({ name: 'VARCHAR', length: 10 }),
      },
      {
        text: 'Les deux clés ont maintenant le même type. Le formulaire d’Individu permet de choisir un dresseur existant.',
        note: { title: 'À retenir', text: 'INTEGER est un choix simple pour les clés primaires techniques. Reprends le même type pour toutes les clés étrangères qui y font référence.' },
        table: 'Individu', target: 'form',
        ...trainerKeyExample(integer),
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
