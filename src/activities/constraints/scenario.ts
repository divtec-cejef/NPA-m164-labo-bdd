import type { TableName } from '@/domain/pokemonModel'

export const businessRules: Record<TableName, string> = {
  Dresseur: 'Chaque dresseur fournit son nom et son prénom. Deux dresseurs peuvent partager un nom ou un prénom, mais la paire doit distinguer chaque dresseur. L’âge peut être inconnu.',
  Individu: 'Un individu peut être sauvage. Son nom, son sexe, sa taille, son poids, son niveau et ses points de vie peuvent être inconnus.',
  Espece: 'Une espèce possède un numéro de Pokédex et un nom officiel. Chacun permet de distinguer l’espèce. Sa génération est connue. Les mesures moyennes peuvent manquer.',
  Element: 'Chaque élément est identifié par un nom distinct.',
  Attaque: 'Chaque attaque a un nom qui la distingue.',
  Attaque_Espece: 'Chaque paire attaque-espèce figure une seule fois.',
}
