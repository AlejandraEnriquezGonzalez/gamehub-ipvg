<script setup>
import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../services/api';
import TorneoCard from '../components/TorneoCard.vue';

const router = useRouter();
const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

const torneos = ref([]);
const equipos = ref([]);
const filtros = ref({ busqueda: '', videojuego: '', estado: '', modalidad: '' });

const cargando = ref(false);
const errorCarga = ref('');
const mensaje = ref('');
const errorAccion = ref('');
const torneoEnviando = ref(null);

// Opciones del filtro, sacadas de los torneos existentes
const videojuegos = computed(() =>
  [...new Set(torneos.value.map((t) => t.videojuego))].sort(),
);

// Búsqueda y filtros se combinan entre sí
const torneosFiltrados = computed(() => {
  const { busqueda, videojuego, estado, modalidad } = filtros.value;
  const texto = busqueda.trim().toLowerCase();

  return torneos.value.filter(
    (t) =>
      (t.nombre.toLowerCase().includes(texto) ||
        t.videojuego.toLowerCase().includes(texto)) &&
      (!videojuego || t.videojuego === videojuego) &&
      (!estado || t.estado === estado) &&
      (!modalidad || t.modalidad === modalidad),
  );
});

const hayFiltros = computed(() => Object.values(filtros.value).some(Boolean));

function limpiarFiltros() {
  filtros.value = { busqueda: '', videojuego: '', estado: '', modalidad: '' };
}

async function cargarDatos() {
  cargando.value = true;
  errorCarga.value = '';

  try {
    const [listaTorneos, listaEquipos] = await Promise.all([
      apiFetch('/torneos'),
      apiFetch('/equipos'),
    ]);

    torneos.value = listaTorneos;
    // Solo los equipos activos donde el usuario es capitán
    equipos.value = listaEquipos.filter(
      (e) => e.capitan?.id === usuario.id && e.estado === 'activo',
    );
  } catch (err) {
    errorCarga.value = err.message;
  } finally {
    cargando.value = false;
  }
}

async function inscribir({ torneoId, equipoId }) {
  mensaje.value = '';
  errorAccion.value = '';
  torneoEnviando.value = torneoId;

  try {
    await apiFetch('/inscripciones', {
      method: 'POST',
      body: JSON.stringify({ torneoId, equipoId }),
    });
    mensaje.value = 'Solicitud enviada. Queda pendiente de aprobación.';
  } catch (err) {
    errorAccion.value = err.message;
  } finally {
    torneoEnviando.value = null;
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
  cargarDatos();
});
</script>

<template>
  <main class="pagina">
    <header class="encabezado">
      <div>
        <h1>GameHub <span>IPVG</span></h1>
        <p>Explora y participa en torneos de videojuegos</p>
      </div>

      <nav>
        <button v-if="usuario?.rol === 'admin'" @click="router.push('/admin')">
          Administración
        </button>
        <button @click="router.push('/equipos')">Mis equipos</button>
        <button @click="router.push('/calendario')">Calendario</button>
        <button class="secundario" @click="cerrarSesion">Cerrar sesión</button>
      </nav>
    </header>

    <section class="contenido">
      <h2>Catálogo de torneos</h2>

      <div class="filtros">
        <input v-model="filtros.busqueda" placeholder="Buscar torneo o videojuego..." />

        <select v-model="filtros.videojuego">
          <option value="">Todos los videojuegos</option>
          <option v-for="juego in videojuegos" :key="juego" :value="juego">
            {{ juego }}
          </option>
        </select>

        <select v-model="filtros.estado">
          <option value="">Todos los estados</option>
          <option value="proximo">Próximo</option>
          <option value="en_curso">En curso</option>
          <option value="finalizado">Finalizado</option>
          <option value="cancelado">Cancelado</option>
        </select>

        <select v-model="filtros.modalidad">
          <option value="">Todas las modalidades</option>
          <option value="eliminacion_directa">Eliminación directa</option>
          <option value="liga">Liga</option>
        </select>

        <button v-show="hayFiltros" class="secundario" @click="limpiarFiltros">
          Limpiar filtros
        </button>
      </div>

      <p v-if="mensaje" class="mensaje">{{ mensaje }}</p>
      <p v-if="errorAccion" class="error">{{ errorAccion }}</p>

      <p v-if="cargando">Cargando torneos...</p>

      <div v-else-if="errorCarga">
        <p class="error">{{ errorCarga }}</p>
        <button class="secundario" @click="cargarDatos">Reintentar</button>
      </div>

      <p v-else-if="!torneosFiltrados.length" class="vacio">
        No se encontraron torneos.
      </p>

      <div v-else class="lista">
        <TorneoCard
          v-for="torneo in torneosFiltrados"
          :key="torneo.id"
          :torneo="torneo"
          :equipos="equipos"
          :enviando="torneoEnviando === torneo.id"
          @inscribir="inscribir"
        />
      </div>

      <p v-if="!cargando && !errorCarga && !equipos.length" class="vacio">
        Para inscribirte necesitas ser capitán de un equipo activo.
      </p>
    </section>
  </main>
</template>

<style scoped>
.pagina {
  min-height: 100vh;
  background: #0b1120;
  color: #f8fafc;
  font-family: Arial, sans-serif;
}

.encabezado {
  padding: 25px 7%;
  background: #111c32;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 20px;
}

h1 {
  margin: 0;
  font-size: 28px;
  color: #f8fafc;
}

h1 span {
  color: #38bdf8;
}

h2 {
  color: #f8fafc;
}

.encabezado p,
.vacio {
  color: #94a3b8;
}

nav {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

button {
  padding: 11px 16px;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
}

.secundario {
  background: #334155;
  color: white;
}

.contenido {
  max-width: 1100px;
  margin: auto;
  padding: 40px 20px;
}

.filtros {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin: 25px 0;
}

input,
select {
  padding: 12px;
  border: 1px solid #334155;
  border-radius: 8px;
  background: #17243a;
  color: white;
}

.filtros input {
  flex: 1;
  min-width: 220px;
}

.lista {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}

.mensaje {
  color: #86efac;
}

.error {
  color: #fca5a5;
}

@media (max-width: 650px) {
  .encabezado,
  .filtros {
    flex-direction: column;
    align-items: stretch;
  }
}
</style>