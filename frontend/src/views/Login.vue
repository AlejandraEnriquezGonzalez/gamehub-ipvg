
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../services/api';

const router = useRouter();

const correo = ref('');
const password = ref('');
const error = ref('');
const cargando = ref(false);

async function iniciarSesion() {
  error.value = '';
  cargando.value = true;

  try {
    const respuesta = await apiFetch('/auth/login', {
      method: 'POST',
      body: JSON.stringify({
        correo: correo.value,
        password: password.value,
      }),
    });

    localStorage.setItem('token', respuesta.access_token);
    localStorage.setItem('usuario', JSON.stringify(respuesta.usuario));

    router.push('/equipos');
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}
</script>

<template>
  <main class="auth-container">
    <section class="auth-card">
      <h1>GAMEHUB <span>IPVG</span></h1>
      <p class="subtitle">Torneos de videojuegos y eSports</p>

      <h2>Iniciar sesión</h2>
      <p>Ingresa a tu cuenta para continuar</p>

      <form @submit.prevent="iniciarSesion">
        <label>Correo electrónico</label>
        <input
          v-model="correo"
          type="email"
          placeholder="correo@ejemplo.com"
          required
        />

        <label>Contraseña</label>
        <input
          v-model="password"
          type="password"
          placeholder="Ingresa tu contraseña"
          required
        />

        <p v-if="error" class="error">{{ error }}</p>

        <button type="submit" :disabled="cargando">
          {{ cargando ? 'Ingresando...' : 'Ingresar' }}
        </button>
      </form>

      <p class="register-link">
        ¿No tienes cuenta?
        <router-link to="/registro">Regístrate aquí</router-link>
      </p>
    </section>
  </main>
</template>

<style scoped>
.auth-container {
  min-height: 100vh;
  display: flex;
  justify-content: center;
  align-items: center;
  padding: 20px;
  background: #101426;
}

.auth-card {
  width: 100%;
  max-width: 420px;
  padding: 35px;
  background: #1c2440;
  border-radius: 14px;
  color: white;
}

h1 {
  text-align: center;
  color: #65a8ff;
}

h1 span {
  color: white;
}

.subtitle {
  text-align: center;
  color: #aab6d3;
}

h2 {
  margin-top: 30px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 12px;
  margin-top: 25px;
}

input {
  padding: 13px;
  border: 1px solid #465274;
  border-radius: 7px;
  background: #111a30;
  color: white;
}

button {
  padding: 13px;
  margin-top: 12px;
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

.error {
  color: #ff8585;
}

.register-link {
  margin-top: 25px;
  text-align: center;
}

a {
  color: #65a8ff;
}
</style>
