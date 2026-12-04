# GameHub IPVG – Torneos de videojuegos y eSports

## 1. Descripción del problema
En el IPVG las inscripciones, equipos, enfrentamientos y resultados de los torneos se coordinan de manera informal. Esto dificulta controlar cupos, evitar inscripciones duplicadas, registrar resultados oficiales y mantener un ranking. GameHub IPVG resuelve esto con una aplicación web.

## 2. Integrantes
- Alejandra Enríquez (Integrante 1)
- Claudio Palma (Integrante 2)

## 3. Tecnologías
- **Frontend:** Vue 3, Vite, Vue Router, fetch
- **Backend:** NestJS, TypeORM, class-validator, JWT, bcrypt, Swagger
- **Base de datos:** MySQL
- **Pruebas:** Vitest
- **Control de versiones:** Git y GitHub

## 4. Arquitectura
```
Vue 3 (SPA, :5173)  --HTTP/JSON-->  API NestJS (:3000)  --TypeORM-->  MySQL
```
- `backend/src`: un módulo por recurso (auth, usuarios, equipos, torneos, inscripciones, partidos, resultados, ranking), con controller, service, DTO y entidades.
- `frontend/src`: `views` (pantallas), `components` (reutilizables), `router` y `services/api.js`.

## 5. Modelo de datos
```mermaid
erDiagram
  USUARIO ||--o{ EQUIPO : "es capitan"
  USUARIO }o--o{ EQUIPO : "integra"
  EQUIPO ||--o{ INSCRIPCION : tiene
  TORNEO ||--o{ INSCRIPCION : recibe
  TORNEO ||--o{ PARTIDO : contiene
  EQUIPO ||--o{ PARTIDO : "juega (local o visitante)"
  PARTIDO ||--o| RESULTADO : tiene
  USUARIO ||--o{ RESULTADO : registra
```
La relación de integrantes usa la tabla `equipo_integrantes`.

## 6. Roles y permisos
| Acción | Visitante | Estudiante | Administrador |
|---|---|---|---|
| Consultar torneos, partidos, resultados y ranking (API) | Sí | Sí | Sí |
| Perfil, crear equipos e inscribirlos | No | Sí | Sí |
| Editar o eliminar un equipo y sus integrantes | No | Solo su capitán | Sí |
| Crear, editar y eliminar torneos | No | No | Sí |
| Aceptar o rechazar inscripciones | No | No | Sí |
| Programar partidos y registrar resultados | No | No | Sí |

En el navegador todas las pantallas, salvo login y registro, requieren iniciar sesión.

### Reglas de negocio
- Un equipo no puede inscribirse dos veces en el mismo torneo.
- No se supera el cupo máximo ni se aceptan inscripciones cerradas.
- Un partido enfrenta dos equipos distintos con inscripción aceptada.
- Hay un solo resultado por partido; no hay empates en eliminación directa.
- El ranking se calcula desde los resultados: 3 puntos por victoria, 1 por empate y 0 por derrota. Desempate por diferencia, puntos a favor y nombre.

## 7. Instalación y ejecución
Requisitos: Node.js, MySQL 8 y Git.

```bash
git clone https://github.com/AlejandraEnriquezGonzalez/gamehub-ipvg.git
cd gamehub-ipvg
```

### Base de datos
```bash
mysql -u root -p -e "CREATE DATABASE gamehub_ipvg_nueva CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;"
mysql -u root -p --default-character-set=utf8mb4 gamehub_ipvg_nueva -e "source gamehub_ipvg_nueva.sql"
```
Las consultas de verificación están en `consultas-verificacion.sql`.

### Backend
```bash
cd backend
npm install
# copiar .env.example como .env y completar los valores
npm run start:dev
```

### Frontend (en otra terminal)
```bash
cd frontend
npm install
npm run dev
```
Abrir `http://localhost:5173`.

### Usuario administrador
Registrar un usuario en la aplicación, cambiar su rol y volver a iniciar sesión:
```sql
UPDATE usuarios SET rol = 'admin' WHERE correo = 'correo-registrado@example.com';
```

## 8. Variables de entorno (`backend/.env.example`)
| Variable | Descripción |
|---|---|
| `DB_HOST`, `DB_PORT` | Servidor MySQL |
| `DB_USERNAME`, `DB_PASSWORD` | Credenciales de MySQL |
| `DB_DATABASE` | `gamehub_ipvg_nueva` |
| `JWT_SECRET` | Clave para firmar los tokens |

El archivo `.env` no se publica.

## 9. Endpoints principales
| Método y ruta | Acceso |
|---|---|
| `POST /usuarios/registro`, `POST /auth/login` | Público |
| `GET`, `PATCH /usuarios/perfil` | Autenticado |
| `GET`, `POST /equipos`; `GET /equipos/:id` | Autenticado |
| `PATCH`, `DELETE /equipos/:id` | Capitán o admin |
| `POST /equipos/:id/integrantes`; `DELETE /equipos/:id/integrantes/:usuarioId` | Capitán o admin |
| `GET /torneos`, `GET /torneos/:id`, `GET /torneos/:id/ranking` | Público |
| `POST /torneos`; `PATCH`, `DELETE /torneos/:id` | Admin |
| `GET /inscripciones`, `GET /inscripciones/:id` | Público |
| `POST /inscripciones` | Autenticado |
| `PATCH /inscripciones/:id/estado`; `DELETE /inscripciones/:id` | Admin |
| `GET /partidos`, `GET /partidos/:id` | Público |
| `POST /partidos`; `PATCH`, `DELETE /partidos/:id` | Admin |
| `GET /resultados`, `GET /resultados/:id` | Público |
| `POST /resultados`; `PATCH /resultados/:id` | Admin |

Filtros: torneos (`search`, `videojuego`, `estado`, `modalidad`), partidos (`torneoId`, `equipoId`, `estado`, `desde`, `hasta`).

## 10. Swagger
Con el backend corriendo: `http://localhost:3000/docs`. Para endpoints protegidos, iniciar sesión en `POST /auth/login`, copiar `access_token` y pegarlo en **Authorize**.

## 11. Metodología y distribución del trabajo
El trabajo se dividió por módulos, cada integrante en su rama (`desarrollo-Alejandra`, `desarrollo-Claudio`) con integración a `main` mediante Pull Request. No se mantuvo un tablero Kanban en una herramienta; el avance se registra aquí.

| Tarea | Responsable | Estado |
|---|---|---|
| Estructura, entidades y configuración | Alejandra | Terminado |
| Autenticación, roles y usuarios | Alejandra | Terminado |
| Equipos (base) y vistas de registro, login, perfil y equipos | Alejandra | Terminado |
| Torneos e inscripciones | Claudio | Terminado |
| Partidos, resultados y ranking | Claudio | Terminado |
| Protección de endpoints de torneos | Claudio | Terminado |
| Integrantes y detalle de equipo | Claudio | Terminado |
| Vistas de torneos, calendario, detalles y administración | Claudio | Terminado |
| Documentación y datos de prueba | Claudio y Alejandra | Terminado |

## 12. Aportes de cada integrante
- **Alejandra:** estructura inicial, entidades, autenticación JWT, guards de roles, usuarios, equipos base y primeras vistas (login, registro, perfil, equipos, torneos y calendario).
- **Claudio:** configuración de Swagger y validación, torneos, inscripciones, partidos, resultados, ranking, protección de endpoints, integrantes de equipo, vistas de torneos, calendario, detalles y administración, y pruebas automáticas.

## 13. Pruebas
### Automáticas
`cd backend && npm test`: 37 pruebas en 14 archivos. Cubren reglas de inscripción, partidos, resultados, ranking, torneos y equipos.

### Manuales
| # | Caso | Resultado esperado | Estado |
|---|---|---|---|
| P01 | Login correcto | 201 y token | OK |
| P02 | Login incorrecto | 401 | OK |
| P03 | Crear torneo sin token | 401 | OK |
| P04 | Crear torneo como admin | 201 | OK |
| P05 | Inscribir, aceptar, programar, registrar y ver ranking | Ranking actualizado | OK |
| P06 | Búsqueda y filtros combinados | Lista filtrada | OK |
| P07 | Crear, editar y eliminar torneo | Pide confirmación | OK |
| P08 | Eliminar torneo con inscripciones | Rechazado con mensaje | OK |
| P09 | Integrantes y detalle de equipo | Se gestionan | OK |
| P10 | Estudiante intenta crear torneo | 403 | OK |
| P11 | Inscripción duplicada | 409 | OK |
| P12 | Superar el cupo máximo | 400 | OK |
| P13 | Inscripción con plazo cerrado | 400 | OK |
| P14 | Datos inválidos (cupo 1) | 400 | OK |
| P15 | ID inexistente (`/torneos/999`) | 404 y mensaje | OK |
| P16 | Reiniciar la API | Los datos persisten | OK |
| P17 | Frontend con el backend apagado | Mensaje de error y Reintentar | OK |

## 14. Problemas encontrados y solución
| Problema | Solución |
|---|---|
| Los endpoints de administración no exigían token | Guards de JWT y rol con el decorador `@SoloAdmin()` |
| El administrador de un resultado se enviaba en el cuerpo | Se obtiene del token |
| Eliminar un torneo con datos daba error 500 | Se responde 409 con un mensaje claro |
| Los estilos de la plantilla de Vite encimaban títulos | Se reemplazó `style.css` |
| Botones de navegación repetidos | Menú único en `NavBar.vue` |

## 15. Uso de herramientas de inteligencia artificial

### Alejandra Enríquez – ChatGPT (OpenAI)
**Tareas en las que se utilizó:**
- Comprensión de conceptos relacionados con el desarrollo de una API REST con NestJS y la conexión con MySQL mediante TypeORM.
- Apoyo en la implementación y revisión de las operaciones de registro, consulta, edición y eliminación de equipos.
- Depuración de errores y mejora de las validaciones de los datos.
- Orientación para desarrollar la interfaz con Vue.js y documentar el proyecto en el README.

**Tipo de apoyo recibido:** explicación de conceptos, generación y revisión de fragmentos de código, depuración de errores, orientación técnica y revisión de documentación.

**Parte afectada:** `backend/src`, `frontend/src`, `consultas-verificacion.sql`.

**Revisión realizada por la estudiante:** las propuestas obtenidas se revisaron y adaptaron a la estructura del proyecto. Se realizaron pruebas de las funcionalidades, se verificó la persistencia de los registros en MySQL y se comprobaron las validaciones implementadas. Los cambios se incorporaron progresivamente según los resultados de las pruebas.

### Claudio Palma – Claude (Claude Code, Anthropic)
**Tareas en las que se utilizó:**
- Orientación para configurar el entorno e integrar las ramas del repositorio.
- Apoyo en la implementación y revisión de código del backend: partidos, resultados, ranking, protección de endpoints e integrantes de equipo.
- Apoyo en la implementación y revisión de código del frontend: vistas de torneos, calendario, detalles y administración, componentes, menú y rutas.
- Depuración de errores.

**Tipo de apoyo recibido:**explicación de conceptos, generación y revisión de fragmentos de código, depuración de errores, orientación técnica y revisión de documentación.

**Parte afectada:** `backend/src`, `frontend/src`, `consultas-verificacion.sql`.

**Revisión realizada por el estudiante:** las propuestas obtenidas se revisaron y adaptaron a la estructura del proyecto. Se realizaron pruebas de las funcionalidades, se verificó la persistencia de los registros en MySQL y se comprobaron las validaciones implementadas. Los cambios se incorporaron progresivamente según los resultados de las pruebas.

