<script setup>
import { ref, onMounted } from 'vue';
import { apiFetch } from '../services/api';
import TorneoForm from '../components/TorneoForm.vue';
import GestionTorneo from '../components/GestionTorneo.vue';

const torneos = ref([]);
const editando = ref(null);
const seleccionado = ref(null);
const versionForm = ref(0);
const cargando = ref(true);
const guardando = ref(false);
const mensaje = ref('');
const error = ref('');

async function cargar() {
  try {
    torneos.value = await apiFetch('/torneos');
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

async function guardar(datos) {
  mensaje.value = '';
  error.value = '';
  guardando.value = true;
  try {
    const url = editando.value ? `/torneos/${editando.value.id}` : '/torneos';
    await apiFetch(url, {
      method: editando.value ? 'PATCH' : 'POST',
      body: JSON.stringify(datos),
    });
    mensaje.value = 'Torneo guardado';
    editando.value = null;
    versionForm.value++; // limpia el formulario
    await cargar();
  } catch (err) {
    error.value = err.message;
  } finally {
    guardando.value = false;
  }
}

async function eliminar(torneo) {
  if (!window.confirm(`¿Eliminar el torneo "${torneo.nombre}"?`)) return;
  mensaje.value = '';
  error.value = '';
  try {
    await apiFetch(`/torneos/${torneo.id}`, { method: 'DELETE' });
    mensaje.value = 'Torneo eliminado';
    if (seleccionado.value?.id === torneo.id) seleccionado.value = null;
    if (editando.value?.id === torneo.id) editando.value = null;
    await cargar();
  } catch (err) {
    error.value = err.message;
  }
}

onMounted(cargar);
</script>

<template>
  <main class="admin">
    <router-link to="/torneos">← Volver a torneos</router-link>
    <h2>Administración</h2>

    <p v-if="mensaje" class="mensaje">{{ mensaje }}</p>
    <p v-if="error" class="error">{{ error }}</p>

    <TorneoForm
      :key="versionForm"
      :torneo="editando"
      :guardando="guardando"
      @guardar="guardar"
      @cancelar="editando = null"
    />

    <section class="caja">
      <h3>Torneos</h3>
      <p v-if="cargando">Cargando...</p>
      <p v-else-if="!torneos.length">No hay torneos.</p>
      <div v-for="t in torneos" :key="t.id" class="fila">
        <span>{{ t.nombre }} ({{ t.estado }})</span>
        <button @click="seleccionado = t">Gestionar</button>
        <button @click="editando = t">Editar</button>
        <button @click="eliminar(t)">Eliminar</button>
      </div>
    </section>

    <GestionTorneo v-if="seleccionado" :key="seleccionado.id" :torneo="seleccionado" />
  </main>
</template>

<style>
/* Sin "scoped": también da estilo a TorneoForm y GestionTorneo */
.admin {
  min-height: 100vh;
  padding: 30px 20px;
  background: #0b1120;
  color: #f8fafc;
}
.admin h2,
.admin h3,
.admin h4 {
  color: #f8fafc;
}
.admin a {
  color: #38bdf8;
}
.admin .caja {
  margin: 20px auto;
  padding: 20px;
  max-width: 800px;
  background: #17243a;
  border-radius: 12px;
}
.admin label {
  display: block;
  margin: 10px 0;
}
.admin input,
.admin select,
.admin button {
  margin: 4px;
  padding: 9px 12px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #0b1120;
  color: white;
}
.admin button {
  background: #0284c7;
  cursor: pointer;
}
.admin button:disabled {
  opacity: 0.5;
}
.admin .corto {
  width: 70px;
}
.admin .fila {
  padding: 10px 0;
  border-bottom: 1px solid #334155;
}
.admin .fila strong {
  margin-left: 12px;
}
.admin .mensaje {
  color: #86efac;
}
.admin .error {
  color: #fca5a5;
}
</style>