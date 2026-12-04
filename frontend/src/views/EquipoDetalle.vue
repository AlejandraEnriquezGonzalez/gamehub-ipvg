<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { apiFetch } from '../services/api';

const route = useRoute();
const router = useRouter();
const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
const url = `/equipos/${route.params.id}`;

const equipo = ref(null);
const form = ref({ nombre: '', juegoPreferido: '', estado: 'activo' });
const alias = ref('');
const cargando = ref(true);
const errorCarga = ref('');
const error = ref('');
const mensaje = ref('');

const puedeGestionar = computed(
  () => usuario?.rol === 'admin' || equipo.value?.capitan?.id === usuario?.id,
);

async function cargar() {
  try {
    const datos = await apiFetch(url);
    equipo.value = datos;
    form.value = {
      nombre: datos.nombre,
      juegoPreferido: datos.juegoPreferido,
      estado: datos.estado,
    };
  } catch (err) {
    errorCarga.value = err.message;
  } finally {
    cargando.value = false;
  }
}

async function ejecutar(accion, texto) {
  error.value = '';
  mensaje.value = '';
  try {
    await accion();
    mensaje.value = texto;
    await cargar();
  } catch (err) {
    error.value = err.message;
  }
}

function guardar() {
  ejecutar(
    () => apiFetch(url, { method: 'PATCH', body: JSON.stringify(form.value) }),
    'Equipo actualizado',
  );
}

function agregar() {
  ejecutar(async () => {
    await apiFetch(`${url}/integrantes`, {
      method: 'POST',
      body: JSON.stringify({ alias: alias.value.trim() }),
    });
    alias.value = '';
  }, 'Integrante agregado');
}

function quitar(integrante) {
  if (!window.confirm(`¿Quitar a ${integrante.nombre} del equipo?`)) return;
  ejecutar(
    () => apiFetch(`${url}/integrantes/${integrante.id}`, { method: 'DELETE' }),
    'Integrante eliminado',
  );
}

async function eliminarEquipo() {
  if (!window.confirm(`¿Eliminar el equipo "${equipo.value.nombre}"?`)) return;
  error.value = '';
  try {
    await apiFetch(url, { method: 'DELETE' });
    router.push('/equipos');
  } catch (err) {
    error.value = err.message;
  }
}

onMounted(cargar);
</script>

<template>
  <main class="pagina">
    <router-link to="/equipos">← Volver a equipos</router-link>

    <p v-if="cargando">Cargando equipo...</p>
    <p v-else-if="errorCarga" class="error">{{ errorCarga }}</p>

    <template v-else>
      <h2>{{ equipo.nombre }}</h2>
      <p>{{ equipo.juegoPreferido }} · {{ equipo.estado }}</p>
      <p v-if="mensaje" class="mensaje">{{ mensaje }}</p>
      <p v-if="error" class="error">{{ error }}</p>

      <section class="caja">
        <h3>Integrantes</h3>
        <p><strong>Capitán:</strong> {{ equipo.capitan.nombre }}</p>
        <p v-if="!equipo.integrantes.length">Aún no hay otros integrantes.</p>
        <p v-for="i in equipo.integrantes" :key="i.id">
          {{ i.nombre }} ({{ i.alias }})
          <button v-if="puedeGestionar" @click="quitar(i)">Quitar</button>
        </p>

        <form v-if="puedeGestionar" @submit.prevent="agregar">
          <input v-model="alias" placeholder="Alias del usuario" required maxlength="50" />
          <button type="submit">Agregar integrante</button>
        </form>
      </section>

      <section v-if="puedeGestionar" class="caja">
        <h3>Editar equipo</h3>
        <form @submit.prevent="guardar">
          <input v-model="form.nombre" required maxlength="100" />
          <input v-model="form.juegoPreferido" required maxlength="100" />
          <select v-model="form.estado">
            <option value="activo">Activo</option>
            <option value="inactivo">Inactivo</option>
          </select>
          <button type="submit">Guardar</button>
          <button type="button" @click="eliminarEquipo">Eliminar equipo</button>
        </form>
      </section>
    </template>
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
  padding: 20px;
  background: #17243a;
  border-radius: 12px;
}
input,
select,
button {
  margin: 5px;
  padding: 9px 12px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #0b1120;
  color: white;
}
button {
  background: #0284c7;
  cursor: pointer;
}
.mensaje {
  color: #86efac;
}
.error {
  color: #fca5a5;
}
</style>