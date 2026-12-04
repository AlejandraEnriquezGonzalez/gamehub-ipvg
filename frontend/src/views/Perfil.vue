<script setup>
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../services/api';

const router = useRouter();

const usuario = ref({
  nombre: '',
  alias: '',
  correo: '',
});

const cargando = ref(true);
const guardando = ref(false);
const mensaje = ref('');
const error = ref('');

async function cargarPerfil() {
  try {
    const datos = await apiFetch('/usuarios/perfil');

    usuario.value = {
      nombre: datos.nombre || '',
      alias: datos.alias || '',
      correo: datos.correo || '',
    };
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

async function guardarPerfil() {
  mensaje.value = '';
  error.value = '';

  guardando.value = true;

  try {
    const datos = await apiFetch('/usuarios/perfil', {
      method: 'PATCH',
      body: JSON.stringify(usuario.value),
    });

    usuario.value = {
      nombre: datos.nombre,
      alias: datos.alias,
      correo: datos.correo,
    };

    const usuarioGuardado = JSON.parse(
      localStorage.getItem('usuario') || '{}'
    );

    localStorage.setItem(
      'usuario',
      JSON.stringify({ ...usuarioGuardado, ...datos })
    );

    mensaje.value = '¡Perfil actualizado correctamente!';
  } catch (err) {
    error.value = err.message;
  } finally {
    guardando.value = false;
  }
}

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  router.push('/login');
}

onMounted(cargarPerfil);
</script>

<template>
  <main class="contenedor">
    <section class="perfil">
      <header>
        <h1>Mi perfil</h1>
        <p>Consulta y actualiza tus datos personales.</p>
      </header>

      <p v-if="cargando">Cargando perfil...</p>

      <form v-else @submit.prevent="guardarPerfil">
        <label>
          Nombre completo
          <input v-model="usuario.nombre" type="text" required minlength="3" maxlength="100" />
        </label>

        <label>
          Alias
          <input v-model="usuario.alias" type="text" required minlength="3" maxlength="50" />
        </label>

        <label>
          Correo electrónico
          <input v-model="usuario.correo" type="email" required maxlength="150" />
        </label>

        <p v-if="mensaje" class="exito">{{ mensaje }}</p>
        <p v-if="error" class="error">{{ error }}</p>

        <button type="submit" :disabled="guardando">
          {{ guardando ? 'Guardando...' : 'Guardar cambios' }}
        </button>
      </form>

      <button class="secundario" @click="router.push('/equipos')">
        Volver a mis equipos
      </button>

      <button class="salir" @click="cerrarSesion">
        Cerrar sesión
      </button>
    </section>
  </main>
</template>

<style scoped>
.contenedor {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 25px;
  background: #101827;
  color: #f8fafc;
  font-family: Arial, sans-serif;
}

.perfil {
  width: 100%;
  max-width: 480px;
  padding: 35px;
  background: #1e293b;
  border: 1px solid #334155;
  border-radius: 15px;
}

header {
  margin-bottom: 28px;
}

header p {
  color: #aab5c5;
}

form {
  display: flex;
  flex-direction: column;
  gap: 18px;
}

label {
  display: flex;
  flex-direction: column;
  gap: 8px;
  color: #cbd5e1;
}

input {
  padding: 12px;
  border: 1px solid #475569;
  border-radius: 7px;
  background: #101827;
  color: white;
}

button {
  padding: 12px;
  border: none;
  border-radius: 7px;
  background: #6366f1;
  color: white;
  cursor: pointer;
}

button:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

.secundario {
  width: 100%;
  margin-top: 18px;
  background: #334155;
}

.salir {
  width: 100%;
  margin-top: 10px;
  background: #991b1b;
}

.exito {
  color: #4ade80;
}

.error {
  color: #f87171;
}
</style>