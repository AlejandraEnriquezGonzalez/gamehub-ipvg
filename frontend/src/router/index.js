import { createRouter, createWebHistory } from 'vue-router';

import Login from '../views/Login.vue';
import Registro from '../views/Registro.vue';
import Equipos from '../views/Equipos.vue';
import EquipoDetalle from '../views/EquipoDetalle.vue';
import Torneos from '../views/Torneos.vue';
import TorneoDetalle from '../views/TorneoDetalle.vue';
import Calendario from '../views/Calendario.vue';
import PartidoDetalle from '../views/PartidoDetalle.vue';
import Perfil from '../views/Perfil.vue';
import Admin from '../views/Admin.vue';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/registro', component: Registro },
  { path: '/equipos', component: Equipos },
  { path: '/equipos/:id', component: EquipoDetalle },
  { path: '/torneos', component: Torneos },
  { path: '/torneos/:id', component: TorneoDetalle },
  { path: '/calendario', component: Calendario },
  { path: '/partidos/:id', component: PartidoDetalle },
  { path: '/perfil', component: Perfil },
  { path: '/admin', component: Admin, meta: { soloAdmin: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

const rutasPublicas = ['/login', '/registro'];

// Sin sesión solo se puede entrar al login y al registro
router.beforeEach((to) => {
  const token = localStorage.getItem('token');
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');

  if (!rutasPublicas.includes(to.path) && !token) return '/login';
  if (to.meta.soloAdmin && usuario?.rol !== 'admin') return '/torneos';
});

export default router;