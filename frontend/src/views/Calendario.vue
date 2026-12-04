<script setup>
import { ref, computed, onMounted } from 'vue';
import { apiFetch } from '../services/api';

const partidos = ref([]);
const cargando = ref(true);
const error = ref('');
const filtros = ref({ equipo: '', torneo: '', estado: '', desde: '' });

const torneos = computed(() => [
  ...new Map(partidos.value.map((p) => [p.torneo.id, p.torneo])).values(),
]);

// La búsqueda por equipo y los filtros se combinan
const partidosFiltrados = computed(() => {
  const { equipo, torneo, estado, desde } = filtros.value;
  const texto = equipo.trim().toLowerCase();

  return partidos.value.filter(
    (p) =>
      `${p.equipoLocal.nombre} ${p.equipoVisitante.nombre}`
        .toLowerCase()
        .includes(texto) &&
      (!torneo || p.torneo.id === torneo) &&
      (!estado || p.estado === estado) &&
      (!desde || new Date(p.fechaHora) >= new Date(`${desde}T00:00`)),
  );
});

async function cargarPartidos() {
  cargando.value = true;
  error.value = '';
  try {
    partidos.value = await apiFetch('/partidos');
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

function fecha(valor) {
  return new Date(valor).toLocaleString('es-CL');
}

onMounted(cargarPartidos);
</script>

<template>
  <main class="pagina">
    <h2>Calendario y resultados</h2>

    <div class="filtros">
      <input v-model="filtros.equipo" placeholder="Buscar equipo..." />

      <select v-model="filtros.torneo">
        <option value="">Todos los torneos</option>
        <option v-for="t in torneos" :key="t.id" :value="t.id">{{ t.nombre }}</option>
      </select>

      <select v-model="filtros.estado">
        <option value="">Todos los estados</option>
        <option value="programado">Programado</option>
        <option value="en_curso">En curso</option>
        <option value="finalizado">Finalizado</option>
        <option value="cancelado">Cancelado</option>
      </select>

      <label>Desde <input v-model="filtros.desde" type="date" /></label>
    </div>

    <p v-if="cargando">Cargando partidos...</p>

    <div v-else-if="error">
      <p class="error">{{ error }}</p>
      <button @click="cargarPartidos">Reintentar</button>
    </div>

    <p v-else-if="!partidosFiltrados.length">No se encontraron partidos.</p>

    <template v-else>
      <article v-for="p in partidosFiltrados" :key="p.id" class="partido">
        <router-link :to="`/torneos/${p.torneo.id}`">{{ p.torneo.nombre }}</router-link>
        <p class="detalle">{{ p.ronda }} · {{ fecha(p.fechaHora) }}</p>
        <p class="marcador">
          {{ p.equipoLocal.nombre }}
          <strong v-if="p.resultado">
            {{ p.resultado.puntajeLocal }} - {{ p.resultado.puntajeVisitante }}
          </strong>
          <strong v-else>vs</strong>
          {{ p.equipoVisitante.nombre }}
        </p>
        <p class="detalle">{{ p.estado.replace('_', ' ') }}</p>
        <router-link :to="`/partidos/${p.id}`">Ver detalle del partido</router-link>
      </article>
    </template>
  </main>
</template>

<style scoped>
.pagina {
  max-width: 900px;
  margin: auto;
  padding: 30px 20px;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  gap: 12px;
  margin: 25px 0;
}

input,
select,
button {
  padding: 10px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #17243a;
  color: white;
}

.partido {
  margin-bottom: 14px;
  padding: 16px;
  border: 1px solid #334155;
  border-radius: 10px;
  background: #17243a;
}

a {
  color: #38bdf8;
}

.marcador {
  font-size: 20px;
}

.marcador strong {
  margin: 0 12px;
  color: #86efac;
}

.detalle {
  color: #94a3b8;
}

.error {
  color: #fca5a5;
}
</style>