<script setup>
import { ref, watch } from 'vue';

const props = defineProps({
  torneo: { type: Object, default: null }, // null = crear
  guardando: { type: Boolean, default: false },
});
const emit = defineEmits(['guardar', 'cancelar']);

const vacio = () => ({
  nombre: '',
  videojuego: '',
  modalidad: 'liga',
  fechaInicio: '',
  cierreInscripcion: '',
  cupoMaximo: 8,
  estado: 'proximo',
});
const form = ref(vacio());

// Convierte la fecha de la API al formato local que usa datetime-local
function paraInput(valor) {
  const d = new Date(valor);
  d.setMinutes(d.getMinutes() - d.getTimezoneOffset());
  return d.toISOString().slice(0, 16);
}

watch(
  () => props.torneo,
  (t) => {
    form.value = t
      ? {
          nombre: t.nombre,
          videojuego: t.videojuego,
          modalidad: t.modalidad,
          fechaInicio: paraInput(t.fechaInicio),
          cierreInscripcion: paraInput(t.cierreInscripcion),
          cupoMaximo: t.cupoMaximo,
          estado: t.estado,
        }
      : vacio();
  },
  { immediate: true },
);
</script>

<template>
  <form class="caja" @submit.prevent="emit('guardar', { ...form })">
    <h3>{{ torneo ? 'Editar torneo' : 'Crear torneo' }}</h3>

    <label>Nombre <input v-model="form.nombre" required maxlength="100" /></label>
    <label>Videojuego <input v-model="form.videojuego" required maxlength="80" /></label>
    <label>
      Modalidad
      <select v-model="form.modalidad">
        <option value="liga">Liga</option>
        <option value="eliminacion_directa">Eliminación directa</option>
      </select>
    </label>
    <label>Inicio <input v-model="form.fechaInicio" type="datetime-local" required /></label>
    <label>
      Cierre de inscripción
      <input v-model="form.cierreInscripcion" type="datetime-local" required />
    </label>
    <label>Cupo máximo <input v-model.number="form.cupoMaximo" type="number" min="2" required /></label>
    <label>
      Estado
      <select v-model="form.estado">
        <option value="proximo">Próximo</option>
        <option value="en_curso">En curso</option>
        <option value="finalizado">Finalizado</option>
        <option value="cancelado">Cancelado</option>
      </select>
    </label>

    <button type="submit" :disabled="guardando">
      {{ guardando ? 'Guardando...' : 'Guardar' }}
    </button>
    <button v-if="torneo" type="button" @click="emit('cancelar')">Cancelar</button>
  </form>
</template>