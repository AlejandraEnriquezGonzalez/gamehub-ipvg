<script setup>
import { computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';

const route = useRoute();
const router = useRouter();

// Se vuelve a leer cada vez que cambia la ruta
const usuario = computed(() => {
  route.fullPath;
  return JSON.parse(localStorage.getItem('usuario') || 'null');
});

const visible = computed(
  () => usuario.value && !['/login', '/registro'].includes(route.path),
);

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  router.push('/login');
}
</script>

<template>
  <nav v-if="visible" class="menu">
    <router-link to="/torneos">Torneos</router-link>
    <router-link to="/calendario">Calendario</router-link>
    <router-link to="/equipos">Mis equipos</router-link>
    <router-link to="/perfil">Mi perfil</router-link>
    <router-link v-if="usuario.rol === 'admin'" to="/admin">Administración</router-link>
    <button @click="cerrarSesion">Cerrar sesión</button>
  </nav>
</template>

<style scoped>
.menu {
  display: flex;
  flex-wrap: wrap;
  justify-content: center;
  align-items: center;
  gap: 18px;
  padding: 14px;
  background: #020617;
}

a {
  color: #cbd5e1;
  text-decoration: none;
}

a.router-link-active {
  color: #38bdf8;
  font-weight: bold;
}

button {
  padding: 8px 14px;
  border: 0;
  border-radius: 8px;
  background: #334155;
  color: white;
  cursor: pointer;
}
</style>