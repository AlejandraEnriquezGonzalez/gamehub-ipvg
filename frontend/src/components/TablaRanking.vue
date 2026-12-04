<script setup>
defineProps({
  posiciones: { type: Array, required: true },
});
</script>

<template>
  <p v-if="!posiciones.length">Todavía no hay equipos aceptados.</p>

  <table v-else>
    <thead>
      <tr>
        <th>#</th>
        <th>Equipo</th>
        <th>PJ</th>
        <th>G</th>
        <th>E</th>
        <th>P</th>
        <th>Dif</th>
        <th>Pts</th>
      </tr>
    </thead>
    <tbody>
      <tr v-for="fila in posiciones" :key="fila.equipoId">
        <td>{{ fila.posicion }}</td>
        <td>{{ fila.equipo }}</td>
        <td>{{ fila.jugados }}</td>
        <td>{{ fila.ganados }}</td>
        <td>{{ fila.empatados }}</td>
        <td>{{ fila.perdidos }}</td>
        <td>{{ fila.diferencia }}</td>
        <td><strong>{{ fila.puntos }}</strong></td>
      </tr>
    </tbody>
  </table>
</template>

<style scoped>
table {
  width: 100%;
  border-collapse: collapse;
  background: #17243a;
}

th,
td {
  padding: 10px;
  border-bottom: 1px solid #334155;
}

th {
  color: #38bdf8;
}
</style>