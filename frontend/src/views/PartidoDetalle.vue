<script setup>
import { ref, onMounted } from 'vue';
import { useRoute } from 'vue-router';
import { apiFetch } from '../services/api';

const route = useRoute();
const partido = ref(null);
const cargando = ref(true);
const error = ref('');

async function cargar() {
  try {
    partido.value = await apiFetch(`/partidos/${route.params.id}`);
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

function fecha(valor) {
  return new Date(valor).toLocaleString('es-CL');
}

onMounted(cargar);
</script>

<template>
  <main class="pagina">
    <router-link to="/calendario">← Volver al calendario</router-link>

    <p v-if="cargando">Cargando partido...</p>
    <p v-else-if="error" class="error">{{ error }}</p>

    <section v-else class="caja">
      <router-link :to="`/torneos/${partido.torneo.id}`">
        {{ partido.torneo.nombre }}
      </router-link>
      <h2>{{ partido.ronda }}</h2>
      <p>{{ fecha(partido.fechaHora) }} · {{ partido.estado.replace('_', ' ') }}</p>

      <p class="marcador">
        <router-link :to="`/equipos/${partido.equipoLocal.id}`">
          {{ partido.equipoLocal.nombre }}
        </router-link>
        <strong v-if="partido.resultado">
          {{ partido.resultado.puntajeLocal }} - {{ partido.resultado.puntajeVisitante }}
        </strong>
        <strong v-else>vs</strong>
        <router-link :to="`/equipos/${partido.equipoVisitante.id}`">
          {{ partido.equipoVisitante.nombre }}
        </router-link>
      </p>

      <p v-if="partido.resultado">
        {{ partido.resultado.ganador ? `Ganador: ${partido.resultado.ganador.nombre}` : 'Empate' }}
      </p>
      <p v-else>Todavía no hay resultado oficial.</p>
    </section>
  </main>
</template>

<style scoped>
.pagina {
  padding: 30px 20px;
}
a {
  color: #38bdf8;
}
.caja {
  max-width: 700px;
  margin: 20px auto;
  padding: 24px;
  background: #17243a;
  border-radius: 12px;
}
.marcador {
  margin: 20px 0;
  font-size: 22px;
}
.marcador strong {
  margin: 0 14px;
  color: #86efac;
}
.error {
  color: #fca5a5;
}
</style>