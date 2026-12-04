<script setup>
import { ref, onMounted } from 'vue';
import { apiFetch } from '../services/api';

const partidos = ref([]);
const cargando = ref(true);
const error = ref('');

const filtroEstado = ref('');
const filtroTorneo = ref('');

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

const torneos = () => {
  return [...new Map(
    partidos.value
      .filter(p => p.torneo)
      .map(p => [p.torneo.id, p.torneo])
  ).values()];
};

function fechaFormateada(fecha) {
  return new Date(fecha).toLocaleDateString('es-CL', {
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  });
}

function horaFormateada(fecha) {
  return new Date(fecha).toLocaleTimeString('es-CL', {
    hour: '2-digit',
    minute: '2-digit',
  });
}

function partidosFiltrados() {
  return partidos.value.filter(partido => {
    const coincideEstado =
      !filtroEstado.value || partido.estado === filtroEstado.value;

    const coincideTorneo =
      !filtroTorneo.value ||
      String(partido.torneo?.id) === filtroTorneo.value;

    return coincideEstado && coincideTorneo;
  });
}

onMounted(cargarPartidos);
</script>

<template>
  <main class="contenedor">
    <header class="encabezado">
      <div>
        <h1>Calendario de partidos</h1>
        <p>Consulta los próximos encuentros de los torneos GameHub.</p>
      </div>

      <button @click="cargarPartidos">Actualizar</button>
    </header>

    <section class="filtros">
      <label>
        Estado:
        <select v-model="filtroEstado">
          <option value="">Todos</option>
          <option value="programado">Programado</option>
          <option value="en_curso">En curso</option>
          <option value="finalizado">Finalizado</option>
          <option value="cancelado">Cancelado</option>
        </select>
      </label>

      <label>
        Torneo:
        <select v-model="filtroTorneo">
          <option value="">Todos los torneos</option>
          <option
            v-for="torneo in torneos()"
            :key="torneo.id"
            :value="String(torneo.id)"
          >
            {{ torneo.nombre }}
          </option>
        </select>
      </label>
    </section>

    <p v-if="cargando" class="mensaje">Cargando partidos...</p>

    <p v-else-if="error" class="error">{{ error }}</p>

    <section v-else-if="partidosFiltrados().length === 0" class="vacio">
      <h2>Aún no hay partidos programados</h2>
      <p>
        Cuando se programen encuentros en los torneos, aparecerán aquí
        con sus fechas, horarios y equipos participantes.
      </p>
    </section>

    <section v-else class="lista">
      <article
        v-for="partido in partidosFiltrados()"
        :key="partido.id"
        class="partido"
      >
        <div class="torneo">
          {{ partido.torneo?.nombre || 'Torneo' }}
        </div>

        <div class="equipos">
          <strong>{{ partido.equipoLocal?.nombre || 'Equipo local' }}</strong>
          <span>VS</span>
          <strong>{{ partido.equipoVisitante?.nombre || 'Equipo visitante' }}</strong>
        </div>

        <div class="detalles">
          <span>{{ fechaFormateada(partido.fechaHora) }}</span>
          <span>{{ horaFormateada(partido.fechaHora) }}</span>
          <span>{{ partido.ronda }}</span>
          <span class="estado">{{ partido.estado }}</span>
        </div>
      </article>
    </section>
  </main>
</template>

<style scoped>
.contenedor {
  min-height: 100vh;
  padding: 35px;
  background: #101827;
  color: #f8fafc;
  font-family: Arial, sans-serif;
}

.encabezado {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
  margin-bottom: 30px;
}

h1 {
  margin-bottom: 8px;
}

.encabezado p,
.vacio p {
  color: #aab5c5;
}

button {
  padding: 11px 20px;
  border: none;
  border-radius: 8px;
  background: #6366f1;
  color: white;
  cursor: pointer;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 30px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #cbd5e1;
}

select {
  padding: 10px;
  min-width: 180px;
  border: 1px solid #334155;
  border-radius: 7px;
  background: #1e293b;
  color: white;
}

.vacio,
.partido {
  padding: 25px;
  border: 1px solid #334155;
  border-radius: 12px;
  background: #1e293b;
}

.vacio {
  text-align: center;
}

.lista {
  display: grid;
  gap: 18px;
}

.torneo {
  margin-bottom: 20px;
  color: #a5b4fc;
  font-weight: bold;
}

.equipos {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 25px;
  text-align: center;
}

.equipos span {
  color: #818cf8;
  font-weight: bold;
}

.detalles {
  display: flex;
  justify-content: center;
  flex-wrap: wrap;
  gap: 18px;
  margin-top: 22px;
  color: #cbd5e1;
  font-size: 14px;
}

.estado {
  color: #a5b4fc;
}

.mensaje {
  color: #cbd5e1;
}

.error {
  color: #f87171;
}

@media (max-width: 600px) {
  .contenedor {
    padding: 20px;
  }

  .encabezado {
    align-items: flex-start;
    flex-direction: column;
  }
}
</style>
