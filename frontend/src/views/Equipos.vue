<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../services/api';

const router = useRouter();

const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

const equipos = ref([]);
const nombre = ref('');
const juegoPreferido = ref('');
const error = ref('');
const mensaje = ref('');
const cargando = ref(false);

async function cargarEquipos() {
  try {
    equipos.value = await apiFetch('/equipos');
  } catch (err) {
    error.value = err.message;
  }
}

async function crearEquipo() {
  error.value = '';
  mensaje.value = '';
  cargando.value = true;

  try {
    await apiFetch('/equipos', {
      method: 'POST',
      body: JSON.stringify({
        nombre: nombre.value,
        capitanId: Number(usuario.id),
        juegoPreferido: juegoPreferido.value,
      }),
    });

    mensaje.value = '¡Equipo creado correctamente!';
    nombre.value = '';
    juegoPreferido.value = '';

    await cargarEquipos();
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  router.push('/login');
}

onMounted(() => {
  if (!localStorage.getItem('token') || !usuario) {
    router.push('/login');
    return;
  }

  cargarEquipos();
});
</script>

<template>
  <main class="dashboard">
    <header>
      <div>
        <h1>GAMEHUB <span>IPVG</span></h1>
        <p>Bienvenido, {{ usuario?.nombre }}</p>
      </div>

      <div class="acciones">
        <button class="perfil-btn" @click="router.push('/perfil')">
            Mi perfil
        </button>

        <button class="logout" @click="cerrarSesion">
            Cerrar sesión
        </button>
    </div>
    </header>

    <section class="content">
      <h2>Gestión de equipos</h2>
      <p>¡Crea tu equipo y prepárate para competir!</p>

      <div class="form-card">
        <h3>Crear nuevo equipo</h3>

        <form @submit.prevent="crearEquipo">
          <label>Nombre del equipo</label>
          <input
            v-model="nombre"
            type="text"
            maxlength="100"
            placeholder="Ej: GameHub Team"
            required
          />

          <label>Juego preferido</label>
          <select v-model="juegoPreferido" required>
            <option value="" disabled>Selecciona un juego</option>
            <option>Valorant</option>
            <option>League of Legends</option>
            <option>Counter-Strike 2</option>
            <option>Fortnite</option>
            <option>Rocket League</option>
            <option>Otro</option>
          </select>

          <p v-if="error" class="error">{{ error }}</p>
          <p v-if="mensaje" class="success">{{ mensaje }}</p>

          <button type="submit" :disabled="cargando">
            {{ cargando ? 'Creando...' : 'Crear equipo' }}
          </button>
        </form>
      </div>

      <section class="teams">
        <h3>Equipos registrados</h3>

        <div v-if="equipos.length === 0" class="empty">
          Todavía no hay equipos registrados.
        </div>

        <article
          v-for="equipo in equipos"
          :key="equipo.id"
          class="team-card"
        >
          <h3>{{ equipo.nombre }}</h3>
          <p>Juego: {{ equipo.juegoPreferido }}</p>
          <p>Capitán: {{ equipo.capitan?.nombre || 'Sin información' }}</p>
          <p>Estado: {{ equipo.estado }}</p>
        </article>
      </section>
    </section>
  </main>
</template>

<style scoped>
.dashboard {
  min-height: 100vh;
  background: #101426;
  color: white;
}

header {
  padding: 20px 7%;
  background: #1c2440;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

header h1 {
  color: #65a8ff;
  margin: 0;
}

header h1 span {
  color: white;
}

header p {
  color: #aab6d3;
}

.content {
  max-width: 950px;
  margin: auto;
  padding: 35px 20px;
}

.content h2 {
  color: #65a8ff;
}

.form-card,
.team-card {
  background: #1c2440;
  padding: 25px;
  border-radius: 12px;
  margin-top: 20px;
}

.form-card {
  max-width: 500px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

input,
select {
  padding: 12px;
  border: 1px solid #465274;
  border-radius: 7px;
  background: #111a30;
  color: white;
}

button {
  padding: 12px;
  border: none;
  border-radius: 7px;
  background: #3985f6;
  color: white;
  font-weight: bold;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
}

.logout {
  background: #d94d5c;
}

.teams {
  margin-top: 35px;
}

.team-card {
  border-left: 4px solid #3985f6;
}

.error {
  color: #ff8585;
}

.success {
  color: #72e6a1;
}

.empty {
  color: #aab6d3;
  padding: 20px;
}
.acciones {
  display: flex;
  align-items: center;
  gap: 12px;
}

.perfil-btn {
  background: #3985f6;
}

.logout {
  background: #d94d5c;
}

@media (max-width: 500px) {
  header {
    flex-wrap: wrap;
    gap: 12px;
  }

  .acciones {
    width: 100%;
  }
}
</style>
