<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { apiFetch } from '../services/api';
import TablaRanking from '../components/TablaRanking.vue';

const route = useRoute();

const torneo = ref(null);
const partidos = ref([]);
const posiciones = ref([]);
const pestana = ref('ranking');
const cargando = ref(true);
const error = ref('');

async function cargarDetalle() {
  cargando.value = true;
  error.value = '';

  try {
    // El id viene de la ruta dinámica /torneos/:id
    const id = route.params.id;
    const [datos, lista, ranking] = await Promise.all([
      apiFetch(`/torneos/${id}`),
      apiFetch(`/partidos?torneoId=${id}`),
      apiFetch(`/torneos/${id}/ranking`),
    ]);
    torneo.value = datos;
    partidos.value = lista;
    posiciones.value = ranking.posiciones;
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

function fecha(valor) {
  return new Date(valor).toLocaleString('es-CL');
}

function formatear(texto) {
  return texto.replaceAll('_', ' ');
}

onMounted(cargarDetalle);
</script>

<template>
  <main class="pagina">
    <router-link to="/torneos">← Volver a torneos</router-link>

    <p v-if="cargando">Cargando torneo...</p>

    <div v-else-if="error">
      <p class="error">{{ error }}</p>
      <button @click="cargarDetalle">Reintentar</button>
    </div>

    <template v-else>
      <h2>{{ torneo.nombre }}</h2>
      <p>
        {{ torneo.videojuego }} · {{ formatear(torneo.modalidad) }} ·
        {{ formatear(torneo.estado) }}
      </p>
      <p>Inicio: {{ fecha(torneo.fechaInicio) }} · Cupo: {{ torneo.cupoMaximo }} equipos</p>

      <div class="pestanas">
        <button :class="{ activa: pestana === 'ranking' }" @click="pestana = 'ranking'">
          Ranking
        </button>
        <button :class="{ activa: pestana === 'partidos' }" @click="pestana = 'partidos'">
          Partidos y resultados
        </button>
      </div>

      <section v-show="pestana === 'ranking'">
        <TablaRanking :posiciones="posiciones" />
      </section>

      <section v-show="pestana === 'partidos'">
        <p v-if="!partidos.length">Todavía no hay partidos programados.</p>

        <article v-for="partido in partidos" :key="partido.id" class="partido">
          <p class="ronda">{{ partido.ronda }} · {{ fecha(partido.fechaHora) }}</p>
          <p class="marcador">
            {{ partido.equipoLocal.nombre }}
            <strong v-if="partido.resultado">
              {{ partido.resultado.puntajeLocal }} - {{ partido.resultado.puntajeVisitante }}
            </strong>
            <strong v-else>vs</strong>
            {{ partido.equipoVisitante.nombre }}
          </p>
          <p class="ronda">{{ formatear(partido.estado) }}</p>
        </article>
      </section>
    </template>
  </main>
</template>

<style scoped>
.pagina {
  min-height: 100vh;
  padding: 30px 20px;
  background: #0b1120;
  color: #f8fafc;
}

h2 {
  margin-top: 20px;
  color: #f8fafc;
}

a {
  color: #38bdf8;
}

.pestanas {
  display: flex;
  justify-content: center;
  gap: 10px;
  margin: 25px 0;
}

button {
  padding: 10px 16px;
  border: 0;
  border-radius: 8px;
  background: #334155;
  color: white;
  cursor: pointer;
}

button.activa {
  background: #0284c7;
}

.partido {
  margin-bottom: 14px;
  padding: 16px;
  border: 1px solid #334155;
  border-radius: 10px;
  background: #17243a;
}

.marcador {
  font-size: 20px;
}

.marcador strong {
  margin: 0 12px;
  color: #86efac;
}

.ronda {
  color: #94a3b8;
}

.error {
  color: #fca5a5;
}
</style>