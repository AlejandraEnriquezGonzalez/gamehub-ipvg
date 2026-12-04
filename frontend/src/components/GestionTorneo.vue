<script setup>
import { ref, computed, onMounted } from 'vue';
import { apiFetch } from '../services/api';

const props = defineProps({
  torneo: { type: Object, required: true },
});

const inscripciones = ref([]);
const partidos = ref([]);
const marcadores = ref({});
const partidoVacio = () => ({ equipoLocalId: '', equipoVisitanteId: '', fechaHora: '', ronda: '' });
const nuevo = ref(partidoVacio());
const mensaje = ref('');
const error = ref('');
const ocupado = ref(false);

const aceptados = computed(() =>
  inscripciones.value.filter((i) => i.estado === 'aceptada').map((i) => i.equipo),
);

async function cargar() {
  const [lista, calendario] = await Promise.all([
    apiFetch(`/inscripciones?torneoId=${props.torneo.id}`),
    apiFetch(`/partidos?torneoId=${props.torneo.id}`),
  ]);
  for (const p of calendario) marcadores.value[p.id] ??= { local: 0, visitante: 0 };
  inscripciones.value = lista;
  partidos.value = calendario;
}

// Ejecuta una acción, muestra el resultado y recarga los datos
async function ejecutar(accion, texto) {
  mensaje.value = '';
  error.value = '';
  ocupado.value = true;
  try {
    await accion();
    mensaje.value = texto;
    await cargar();
  } catch (err) {
    error.value = err.message;
  } finally {
    ocupado.value = false;
  }
}

function cambiarEstado(inscripcion, estado) {
  ejecutar(
    () =>
      apiFetch(`/inscripciones/${inscripcion.id}/estado`, {
        method: 'PATCH',
        body: JSON.stringify({ estado }),
      }),
    `Inscripción ${estado}`,
  );
}

function programar() {
  ejecutar(async () => {
    await apiFetch('/partidos', {
      method: 'POST',
      body: JSON.stringify({ torneoId: props.torneo.id, ...nuevo.value }),
    });
    nuevo.value = partidoVacio();
  }, 'Partido programado');
}

function registrar(partido) {
  const { local, visitante } = marcadores.value[partido.id];
  if (!window.confirm(`¿Registrar el resultado oficial ${local} - ${visitante}?`)) return;

  ejecutar(
    () =>
      apiFetch('/resultados', {
        method: 'POST',
        body: JSON.stringify({
          partidoId: partido.id,
          puntajeLocal: local,
          puntajeVisitante: visitante,
        }),
      }),
    'Resultado registrado',
  );
}

function eliminarPartido(partido) {
  if (!window.confirm(`¿Eliminar el partido de ${partido.ronda}?`)) return;
  ejecutar(
    () => apiFetch(`/partidos/${partido.id}`, { method: 'DELETE' }),
    'Partido eliminado',
  );
}

onMounted(() => ejecutar(async () => {}, ''));
</script>

<template>
  <section class="caja">
    <h3>Gestionar: {{ torneo.nombre }}</h3>
    <p v-if="mensaje" class="mensaje">{{ mensaje }}</p>
    <p v-if="error" class="error">{{ error }}</p>

    <h4>Inscripciones</h4>
    <p v-if="!inscripciones.length">No hay inscripciones.</p>
    <div v-for="i in inscripciones" :key="i.id" class="fila">
      <span>{{ i.equipo.nombre }} ({{ i.estado }})</span>
      <button v-if="i.estado !== 'aceptada'" :disabled="ocupado" @click="cambiarEstado(i, 'aceptada')">
        Aceptar
      </button>
      <button v-if="i.estado !== 'rechazada'" :disabled="ocupado" @click="cambiarEstado(i, 'rechazada')">
        Rechazar
      </button>
    </div>

    <h4>Programar partido</h4>
    <form @submit.prevent="programar">
      <select v-model="nuevo.equipoLocalId" required>
        <option value="" disabled>Equipo local</option>
        <option v-for="e in aceptados" :key="e.id" :value="e.id">{{ e.nombre }}</option>
      </select>
      <select v-model="nuevo.equipoVisitanteId" required>
        <option value="" disabled>Equipo visitante</option>
        <option v-for="e in aceptados" :key="e.id" :value="e.id">{{ e.nombre }}</option>
      </select>
      <input v-model="nuevo.fechaHora" type="datetime-local" required />
      <input v-model="nuevo.ronda" placeholder="Ronda (ej: Fecha 2)" required />
      <button type="submit" :disabled="ocupado">Programar</button>
    </form>

    <h4>Partidos y resultados</h4>
    <p v-if="!partidos.length">No hay partidos.</p>
    <div v-for="p in partidos" :key="p.id" class="fila">
      <span>
        {{ p.ronda }}: {{ p.equipoLocal.nombre }} vs {{ p.equipoVisitante.nombre }}
      </span>

      <strong v-if="p.resultado">
        {{ p.resultado.puntajeLocal }} - {{ p.resultado.puntajeVisitante }}
      </strong>

      <template v-else-if="p.estado !== 'cancelado'">
        <input v-model.number="marcadores[p.id].local" type="number" min="0" class="corto" />
        <input v-model.number="marcadores[p.id].visitante" type="number" min="0" class="corto" />
        <button :disabled="ocupado" @click="registrar(p)">Registrar resultado</button>
        <button :disabled="ocupado" @click="eliminarPartido(p)">Eliminar</button>
      </template>
    </div>
  </section>
</template>