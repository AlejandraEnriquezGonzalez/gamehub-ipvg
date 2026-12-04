<script setup>
import { ref, computed } from 'vue';

// Datos que llegan desde la vista padre
const props = defineProps({
  torneo: { type: Object, required: true },
  equipos: { type: Array, default: () => [] },
  enviando: { type: Boolean, default: false },
});

// La tarjeta no llama a la API: avisa al padre
const emit = defineEmits(['inscribir']);

const equipoId = ref('');

const aceptaInscripciones = computed(
  () =>
    props.torneo.estado === 'proximo' &&
    new Date(props.torneo.cierreInscripcion) > new Date(),
);

function formatear(texto) {
  return texto.replaceAll('_', ' ');
}

function fecha(valor) {
  return new Date(valor).toLocaleString('es-CL');
}

function inscribir() {
  emit('inscribir', { torneoId: props.torneo.id, equipoId: equipoId.value });
}
</script>

<template>
  <article class="tarjeta">
    <div class="tarjeta-superior">
      <span class="juego">{{ torneo.videojuego }}</span>
      <span class="estado">{{ formatear(torneo.estado) }}</span>
    </div>

    <h3>{{ torneo.nombre }}</h3>
    <p><strong>Modalidad:</strong> {{ formatear(torneo.modalidad) }}</p>
    <p><strong>Inicio:</strong> {{ fecha(torneo.fechaInicio) }}</p>
    <p><strong>Cierre de inscripción:</strong> {{ fecha(torneo.cierreInscripcion) }}</p>
    <p><strong>Cupo máximo:</strong> {{ torneo.cupoMaximo }} equipos</p>

    <router-link :to="`/torneos/${torneo.id}`" class="detalle">
      Ver detalle y ranking
    </router-link>

    <div v-if="aceptaInscripciones && equipos.length">
      <label>Selecciona tu equipo:</label>
      <select v-model="equipoId">
        <option value="">Seleccionar equipo</option>
        <option v-for="equipo in equipos" :key="equipo.id" :value="equipo.id">
          {{ equipo.nombre }}
        </option>
      </select>
      <button :disabled="!equipoId || enviando" @click="inscribir">
        {{ enviando ? 'Enviando...' : 'Inscribir equipo' }}
      </button>
    </div>

    <p v-else-if="!aceptaInscripciones" class="no-disponible">
      Este torneo no está recibiendo inscripciones.
    </p>
  </article>
</template>

<style scoped>
.tarjeta {
  background: #17243a;
  border: 1px solid #334155;
  border-radius: 14px;
  padding: 22px;
}

.tarjeta h3 {
  font-size: 21px;
  margin: 18px 0;
  color: #f8fafc;
}

.tarjeta p {
  color: #cbd5e1;
  line-height: 1.5;
}

.tarjeta-superior {
  display: flex;
  justify-content: space-between;
  gap: 10px;
}

.juego {
  color: #38bdf8;
  font-weight: bold;
}

.estado {
  color: #86efac;
  text-transform: capitalize;
}

label {
  display: block;
  margin: 18px 0 8px;
}

select,
button {
  width: 100%;
  padding: 12px;
  border-radius: 8px;
}

select {
  border: 1px solid #334155;
  background: #0b1120;
  color: white;
}

button {
  margin-top: 12px;
  border: 0;
  background: #0284c7;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

button:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.no-disponible {
  margin-top: 12px;
}

.detalle {
  display: inline-block;
  margin-top: 14px;
  color: #38bdf8;
  font-weight: bold;
}
</style>