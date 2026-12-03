
<script setup>
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../services/api';

const router = useRouter();

const nombre = ref('');
const alias = ref('');
const correo = ref('');
const password = ref('');

const error = ref('');
const mensaje = ref('');
const cargando = ref(false);

async function registrar() {
  error.value = '';
  mensaje.value = '';
  cargando.value = true;

  try {
    await apiFetch('/usuarios/registro', {
      method: 'POST',
      body: JSON.stringify({
        nombre: nombre.value,
        alias: alias.value,
        correo: correo.value,
        password: password.value,
      }),
    });

    mensaje.value = '¡Cuenta creada correctamente! Ahora puedes iniciar sesión.';

    setTimeout(() => {
      router.push('/login');
    }, 1500);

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
      <p class="subtitle">Únete a la comunidad eSports</p>

      <h2>Crear cuenta</h2>

      <form @submit.prevent="registrar">
        <label>Nombre completo</label>
        <input v-model="nombre" type="text" maxlength="100" required />

        <label>Alias de jugador</label>
        <input v-model="alias" type="text" maxlength="50" required />

        <label>Correo electrónico</label>
        <input v-model="correo" type="email" maxlength="150" required />

        <label>Contraseña</label>
        <input
          v-model="password"
          type="password"
          minlength="8"
          maxlength="72"
          placeholder="Mínimo 8 caracteres"
          required
        />

        <p v-if="error" class="error">{{ error }}</p>
        <p v-if="mensaje" class="success">{{ mensaje }}</p>

        <button type="submit" :disabled="cargando">
          {{ cargando ? 'Registrando...' : 'Registrarme' }}
        </button>
      </form>

      <p class="register-link">
        ¿Ya tienes cuenta?
        <router-link to="/login">Inicia sesión</router-link>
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
  max-width: 450px;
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

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 20px;
}

input {
  padding: 12px;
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

.success {
  color: #72e6a1;
}

.register-link {
  margin-top: 20px;
  text-align: center;
}

a {
  color: #65a8ff;
}
</style>
