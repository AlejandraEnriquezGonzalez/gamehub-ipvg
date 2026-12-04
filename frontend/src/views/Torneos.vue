<script setup>
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { apiFetch } from '../services/api';

const router = useRouter();

const torneos = ref([]);
const equipos = ref([]);
const equiposSeleccionados = reactive({});
const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

const busqueda = ref('');
const estadoFiltro = ref('');
const modalidadFiltro = ref('');

const cargando = ref(false);
const mensaje = ref('');
const error = ref('');
const inscribiendo = ref({});

async function cargarDatos() {
  cargando.value = true;
  error.value = '';

  try {
    if (!localStorage.getItem('token') || !usuario) {
      router.push('/login');
      return;
    }

    const [listaTorneos, listaEquipos] = await Promise.all([
      apiFetch('/torneos'),
      apiFetch('/equipos'),
    ]);

    torneos.value = listaTorneos;

    equipos.value = listaEquipos.filter(
      (equipo) => equipo.capitan?.id === usuario.id &&
        equipo.estado === 'activo'
    );
  } catch (err) {
    error.value = err.message;
  } finally {
    cargando.value = false;
  }
}

async function inscribirse(torneoId, equipoId) {
  if (inscribiendo.value[torneoId]) return;

  mensaje.value = '';
  error.value = '';
  inscribiendo.value[torneoId] = true;

  try {
    await apiFetch('/inscripciones', {
      method: 'POST',
      body: JSON.stringify({
        torneoId,
        equipoId,
      }),
    });

    mensaje.value = '¡Solicitud de inscripción enviada! Está pendiente de aprobación.';
  } catch (err) {
    error.value = err.message;
  } finally {
    inscribiendo.value[torneoId] = false;
  }
}

const torneosFiltrados = () => {
  return torneos.value.filter((torneo) => {
    const texto = busqueda.value.toLowerCase();

    const coincideTexto =
      torneo.nombre.toLowerCase().includes(texto) ||
      torneo.videojuego.toLowerCase().includes(texto);

    const coincideEstado =
      !estadoFiltro.value || torneo.estado === estadoFiltro.value;

    const coincideModalidad =
      !modalidadFiltro.value || torneo.modalidad === modalidadFiltro.value;

    return coincideTexto && coincideEstado && coincideModalidad;
  });
};

function cerrarSesion() {
  localStorage.removeItem('token');
  localStorage.removeItem('usuario');
  router.push('/login');
}

onMounted(cargarDatos);
</script>

<template>
  <main class="pagina">
    <header class="encabezado">
      <div>
        <h1>GameHub <span>IPVG</span></h1>
        <p>Explora y participa en torneos de videojuegos</p>
      </div>

      <nav>
        <button @click="router.push('/equipos')">Mis equipos</button>
        <button class="salir" @click="cerrarSesion">Cerrar sesión</button>
      </nav>
    </header>

    <section class="contenido">
      <h2>Catálogo de torneos</h2>
      <p class="subtitulo">Encuentra tu próximo desafío.</p>

      <div class="filtros">
        <input
          v-model="busqueda"
          placeholder="Buscar torneo o videojuego..."
        />

        <select v-model="estadoFiltro">
          <option value="">Todos los estados</option>
          <option value="proximo">Próximo</option>
          <option value="en_curso">En curso</option>
          <option value="finalizado">Finalizado</option>
          <option value="cancelado">Cancelado</option>
        </select>

        <select v-model="modalidadFiltro">
          <option value="">Todas las modalidades</option>
          <option value="eliminacion_directa">Eliminación directa</option>
          <option value="liga">Liga</option>
        </select>
      </div>

      <p v-if="mensaje" class="mensaje">{{ mensaje }}</p>
      <p v-if="error" class="error">{{ error }}</p>
      <p v-if="cargando">Cargando torneos...</p>

      <div v-else-if="torneosFiltrados().length" class="lista">
        <article
          v-for="torneo in torneosFiltrados()"
          :key="torneo.id"
          class="tarjeta"
        >
          <div class="tarjeta-superior">
            <span class="juego">{{ torneo.videojuego }}</span>
            <span class="estado">{{ torneo.estado.replace('_', ' ') }}</span>
          </div>

          <h3>{{ torneo.nombre }}</h3>

          <p>
            <strong>Modalidad:</strong>
            {{ torneo.modalidad.replace('_', ' ') }}
          </p>

          <p>
            <strong>Inicio:</strong>
            {{ new Date(torneo.fechaInicio).toLocaleString('es-CL') }}
          </p>

          <p>
            <strong>Cierre de inscripción:</strong>
            {{ new Date(torneo.cierreInscripcion).toLocaleString('es-CL') }}
          </p>

          <p><strong>Cupo máximo:</strong> {{ torneo.cupoMaximo }} equipos</p>

          <div v-if="torneo.estado === 'proximo'">
            <label>Selecciona tu equipo:</label>

            <label>Selecciona tu equipo:</label>

                <select v-model.number="equiposSeleccionados[torneo.id]">
                <option :value="undefined">Seleccionar equipo</option>
                <option
                    v-for="equipo in equipos"
                    :key="equipo.id"
                    :value="equipo.id"
                >
                    {{ equipo.nombre }}
                </option>
                </select>

                <button
                class="inscribir"
                :disabled="!equiposSeleccionados[torneo.id] || inscribiendo[torneo.id]"
                @click="inscribirse(torneo.id, equiposSeleccionados[torneo.id])"
                >
                {{ inscribiendo[torneo.id] ? 'Enviando...' : 'Inscribir equipo' }}
                </button>
          </div>

          <p v-else class="no-disponible">
            Este torneo no está recibiendo inscripciones.
          </p>
        </article>
      </div>

      <p v-else-if="!cargando" class="vacio">
        No se encontraron torneos.
      </p>

      <p v-if="equipos.length === 0 && !cargando" class="subtitulo">
        No tienes equipos activos disponibles. Puedes crear uno en Mis equipos.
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

.encabezado h1 {
  margin: 0;
  font-size: 28px;
}

.encabezado h1 span {
  color: #38bdf8;
}

.encabezado p,
.subtitulo {
  color: #94a3b8;
}

nav {
  display: flex;
  gap: 10px;
}

button {
  padding: 11px 16px;
  border: 0;
  border-radius: 8px;
  cursor: pointer;
  font-weight: bold;
}

.salir {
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
  gap: 12px;
  margin: 25px 0;
  flex-wrap: wrap;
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

.tarjeta {
  background: #17243a;
  border: 1px solid #334155;
  border-radius: 14px;
  padding: 22px;
}

.tarjeta h3 {
  font-size: 21px;
  margin: 18px 0;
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

.tarjeta label {
  display: block;
  margin: 18px 0 8px;
}

.tarjeta select {
  width: 100%;
}

.inscribir {
  width: 100%;
  margin-top: 12px;
  background: #0284c7;
  color: white;
}

.inscribir:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

.no-disponible,
.vacio {
  color: #94a3b8;
}

.mensaje {
  color: #86efac;
}

.error {
  color: #fca5a5;
}

@media (max-width: 650px) {
  .encabezado {
    flex-direction: column;
    align-items: flex-start;
  }

  nav {
    flex-wrap: wrap;
  }

  .filtros {
    flex-direction: column;
  }
}
</style>