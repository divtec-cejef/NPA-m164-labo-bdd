<template>
  <div class="type-reference">
    <v-table density="compact">
      <thead><tr><th scope="col">Type</th><th scope="col">Usage et capacité</th><th scope="col">Exemple</th></tr></thead>
      <tbody>
        <tr><th scope="row">CHAR(n)</th><td>Texte de longueur fixe. La longueur n est positive et vaut au plus {{ parameterLimits.CHAR }}.</td><td><code>CHAR(5)</code><br>Code <code>CH-01</code></td></tr>
        <tr><th scope="row">VARCHAR(n)</th><td>Texte de longueur variable, jusqu’à n caractères. La limite dans cette activité est de {{ parameterLimits.VARCHAR }}.</td><td><code>VARCHAR(40)</code><br>Nom d’une ville</td></tr>
        <tr v-for="(range, name) in integerRanges" :key="name">
          <th scope="row">{{ name }}</th>
          <td>Valeurs entières de {{ range[0].toLocaleString('fr-CH') }} à {{ range[1].toLocaleString('fr-CH') }}.</td>
          <td>{{ integerExamples[name] }}</td>
        </tr>
        <tr>
          <th scope="row">NUMERIC(p,s)</th>
          <td>
            Nombre décimal exact. p donne le nombre total de chiffres et s le nombre de chiffres après la virgule.
            Dans cette activité, p va de 1 à {{ parameterLimits.precision }} et s de 0 à p, au maximum {{ parameterLimits.scale }}.
          </td>
          <td><code>NUMERIC(5,2)</code> accepte <code>999,99</code>.</td>
        </tr>
        <tr><th scope="row">DATE</th><td>Date sans heure.</td><td><code>2026-03-12</code></td></tr>
        <tr><th scope="row">TIMESTAMP</th><td>Date et heure.</td><td><code>2026-03-12 09:15</code></td></tr>
        <tr><th scope="row">BOOLEAN</th><td>Valeur logique, vraie ou fausse.</td><td>Carte active</td></tr>
      </tbody>
    </v-table>
  </div>
</template>

<script setup lang="ts">
import { integerRanges, parameterLimits } from '@/domain/dataTypes'

const integerExamples = {
  TINYINT: 'Nombre de tentatives',
  SMALLINT: 'Nombre de places',
  INTEGER: 'Identifiant de dossier',
  BIGINT: 'Compteur à grande capacité',
}
</script>

<style scoped>
.type-reference th { white-space: nowrap; text-align: start; }
.type-reference td { min-width: 110px; }
</style>
