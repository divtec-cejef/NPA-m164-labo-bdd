<template>
  <div class="model-diagram">
    <p class="scroll-hint">Fais défiler le schéma horizontalement pour voir toutes les entités.</p>
    <div class="diagram-scroll" tabindex="0" aria-label="Schéma du MCD Pokémon">
      <div class="diagram conceptual-diagram">
        <article
          v-for="{ name, area, attributes } in entities" :key="name" class="model-table"
          :class="{ 'species-entity': area === 'Espece' }" :style="{ gridArea: area }"
        >
          <header class="model-table-header"><strong>{{ name }}</strong></header>
          <ul class="model-fields">
            <li v-for="attribute in attributes" :key="attribute" class="attribute">{{ attribute }}</li>
          </ul>
        </article>
        <div v-for="association in associations" :key="association.position" :class="['association', association.position]" aria-hidden="true">
          <span class="cardinality start">{{ association.from.cardinality }}</span>
          <span class="association-name">{{ association.name }}</span>
          <span class="cardinality end">{{ association.to.cardinality }}</span>
        </div>
      </div>
    </div>
    <details class="association-list">
      <summary>Associations et cardinalités</summary>
      <ul>
        <li v-for="{ position, name, from, to } in associations" :key="position">
          {{ from.entity }} ({{ from.cardinality }}) — {{ name }} — {{ to.entity }} ({{ to.cardinality }})
        </li>
      </ul>
    </details>
  </div>
</template>

<script setup lang="ts">
import { pokemonModel } from '@/domain/pokemonModel'

const entityAreas = ['Dresseur', 'Individu', 'Espece', 'Attaque', 'Element'] as const
const entities = entityAreas.map(area => ({
  name: area === 'Element' ? 'Type' : area,
  area,
  attributes: pokemonModel[area].filter(field => !field.key).map(field => field.name),
}))

const associations = [
  {
    position: 'ownership',
    name: 'Posséder',
    from: { entity: 'Dresseur', cardinality: '0..1' },
    to: { entity: 'Individu', cardinality: '0..*' },
  },
  {
    position: 'species',
    name: 'Est un',
    from: { entity: 'Individu', cardinality: '0..*' },
    to: { entity: 'Espece', cardinality: '1..1' },
  },
  {
    position: 'principal-type',
    name: 'Est de type (principal)',
    from: { entity: 'Espece', cardinality: '0..*' },
    to: { entity: 'Type', cardinality: '1..1' },
  },
  {
    position: 'secondary-type',
    name: 'Est de type (secondaire)',
    from: { entity: 'Espece', cardinality: '0..*' },
    to: { entity: 'Type', cardinality: '0..1' },
  },
  {
    position: 'attack-type',
    name: 'Utilise un type',
    from: { entity: 'Attaque', cardinality: '0..*' },
    to: { entity: 'Type', cardinality: '1..1' },
  },
  {
    position: 'known-attacks',
    name: 'Connaître',
    from: { entity: 'Espece', cardinality: '0..*' },
    to: { entity: 'Attaque', cardinality: '1..*' },
  },
]
</script>

<style scoped src="./pokemonDiagram.css"></style>

<style scoped>
.conceptual-diagram {
  --gap: 110px;
  --row-gap: 90px;
  --first-row: 14rem;
  --species-bottom: 12rem;
  --species-connector-height: calc(var(--second-row) - var(--species-bottom));
  min-inline-size: 800px;
  grid-template-rows: var(--first-row) auto;
  grid-template-areas: "Dresseur Individu Espece" "Attaque . Element";
}

@container (max-width: 821px) {
  .scroll-hint { display: block; }
}

.species-entity { min-height: var(--species-bottom); }

.attribute {
  display: flex;
  align-items: center;
  min-height: 30px;
  padding: 3px 9px;
  border-top: 1px solid var(--labo-line);
  font-size: .76rem;
  font-weight: 620;
}

.association {
  position: absolute;
  color: var(--labo-ink);
  font-size: .72rem;
  line-height: 1.2;
}

.cardinality, .association-name {
  position: absolute;
  padding: 2px 4px;
  border-radius: 3px;
  background: var(--labo-diagram);
}

.cardinality { font-weight: 750; }
.association-name { text-align: center; }

.ownership, .species, .attack-type {
  top: 1.2rem;
  width: var(--gap);
  border-top: 2px solid var(--connector);
}

.ownership, .attack-type { left: var(--column); }
.species { left: calc(var(--column) * 2 + var(--gap)); }
.attack-type { top: calc(var(--second-row) + 1.2rem); width: calc(var(--column) + var(--gap) * 2); }

.ownership .start, .species .start, .attack-type .start { top: -20px; left: 2px; }
.ownership .end, .species .end, .attack-type .end { top: -20px; right: 2px; }
.ownership .association-name, .species .association-name, .attack-type .association-name {
  top: 3px;
  left: 50%;
  transform: translateX(-50%);
  white-space: nowrap;
}

.principal-type, .secondary-type {
  top: var(--species-bottom);
  height: var(--species-connector-height);
  border-left: 2px solid var(--connector);
}

.principal-type { right: 92px; }
.secondary-type { right: 9px; }
.principal-type .cardinality, .secondary-type .cardinality { right: 3px; }
.principal-type .start, .secondary-type .start { top: 2px; }
.principal-type .end, .secondary-type .end { bottom: 2px; }
.principal-type .association-name, .secondary-type .association-name {
  top: 50%;
  right: 3px;
  width: 76px;
  transform: translateY(-50%);
}

.known-attacks {
  top: var(--species-bottom);
  right: calc(var(--column) - 14px);
  left: calc(var(--column) / 2);
  height: var(--species-connector-height);
  background:
    linear-gradient(var(--connector), var(--connector)) top right / 2px 50% no-repeat,
    linear-gradient(var(--connector), var(--connector)) center / 100% 2px no-repeat,
    linear-gradient(var(--connector), var(--connector)) bottom left / 2px 50% no-repeat;
}

.known-attacks .start { top: 2px; right: 5px; }
.known-attacks .end { bottom: 2px; left: 5px; }
.known-attacks .association-name { top: 50%; left: 50%; transform: translate(-50%, -50%); }

.association-list { margin-top: 10px; color: var(--labo-muted); font-size: .8rem; }
.association-list summary { cursor: pointer; color: var(--labo-accent); font-weight: 650; }
.association-list ul { margin: 6px 0 0 18px; }
</style>
