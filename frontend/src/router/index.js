
import { createRouter, createWebHistory } from 'vue-router';

import Login from '../views/Login.vue';
import Registro from '../views/Registro.vue';
import Equipos from '../views/Equipos.vue';
import Torneos from '../views/Torneos.vue';
import Calendario from '../views/Calendario.vue';
import Perfil from '../views/Perfil.vue';
import TorneoDetalle from '../views/TorneoDetalle.vue';

const routes = [
  {
    path: '/',
    redirect: '/login',
  },
  {
    path: '/login',
    component: Login,
  },
  {
    path: '/registro',
    component: Registro,
  },
  {
    path: '/equipos',
    component: Equipos,
  },
  {
    path: '/torneos',
    component: Torneos,
  },
  {
    path: '/torneos/:id',
    component: TorneoDetalle,
  },
  {
    path: '/calendario',
    component: Calendario,
  },
  {
    path: '/perfil',
    component: Perfil,
  },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});

export default router;
