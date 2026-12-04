import { createRouter, createWebHistory } from 'vue-router';

import Login from '../views/Login.vue';
import Registro from '../views/Registro.vue';
import Equipos from '../views/Equipos.vue';
import Torneos from '../views/Torneos.vue';
import TorneoDetalle from '../views/TorneoDetalle.vue';
import Calendario from '../views/Calendario.vue';
import Perfil from '../views/Perfil.vue';
import Admin from '../views/Admin.vue';

const routes = [
  { path: '/', redirect: '/login' },
  { path: '/login', component: Login },
  { path: '/registro', component: Registro },
  { path: '/equipos', component: Equipos },
  { path: '/torneos', component: Torneos },
  { path: '/torneos/:id', component: TorneoDetalle },
  { path: '/calendario', component: Calendario },
  { path: '/perfil', component: Perfil },
  { path: '/admin', component: Admin, meta: { soloAdmin: true } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

// Solo un administrador entra a /admin (el backend también lo verifica)
router.beforeEach((to) => {
  const usuario = JSON.parse(localStorage.getItem('usuario') || 'null');
  if (to.meta.soloAdmin && usuario?.rol !== 'admin') return '/torneos';
});

export default router;