# EventHub API

API RESTful para la gestión de eventos académicos, desarrollada con **Node.js** y **Express** bajo arquitectura por capas, almacenamiento en memoria con datos semilla, seguridad mediante **JWT + 2FA**, control de tráfico con **Rate Limiting** y soporte simultáneo **Español / Inglés (`i18n`)**.

> **Release actual:** `v0.2.0` — Cierre de Sprint 2 (Infraestructura base + i18n ES/EN, Seguridad JWT/2FA y Rate Limiting, Módulos de Ponentes, Asistentes y Eventos con filtros, paginación y transiciones de estado, pruebas unitarias y Colección consolidada de Postman).

---

## Stack Tecnológico

* **Runtime:** Node.js (CommonJS)
* **Framework:** Express `^5.3.0`
* **Seguridad:** `bcryptjs`, `jsonwebtoken`, `crypto` nativo (UUID v4 y OTP de 6 dígitos), `express-rate-limit`
* **Internacionalización:** Motor `i18n` nativo por petición (`Accept-Language` y `?lang=es|en`)
* **Pruebas:** `node:test` (32 pruebas unitarias de validadores e i18n) y Postman Collection Runner (41 pruebas HTTP automatizadas)
* **Configuración y desarrollo:** `dotenv`, `nodemon`

---

## Estructura del Proyecto

```text
eventhub-api/
├── postman/
│   ├── EventHub_API.postman_collection.json     # Colección consolidada (41 pruebas)
│   └── EventHub_Local.postman_environment.json  # Entorno Local (baseUrl y tokens)
├── src/
│   ├── controllers/          # Controladores HTTP (health, auth, speakers, attendees, events)
│   ├── data/                 # Almacén en memoria (index.js, auth.store.js, seed.json)
│   ├── locales/              # Diccionarios bilingües (es.json, en.json)
│   ├── middlewares/          # logger, i18n, rateLimiter, authenticate, validadores, notFound, errorHandler
│   ├── routes/               # Enrutadores de Express (/api/v1/*)
│   ├── services/             # Lógica de negocio y reglas de dominio
│   ├── utils/                # ApiError, idGenerator, i18n
│   ├── app.js                # Configuración de Express y cadena de middlewares
│   └── server.js             # Punto de entrada y carga de variables de entorno
├── tests/
│   └── validation.middlewares.test.js           # 32 pruebas unitarias (node:test)
├── .env.example
└── package.json
```

---

## Instalación, Ejecución y Pruebas

1. **Instalar dependencias y configurar `.env`:**
   ```bash
   git clone <URL-del-repositorio>
   cd eventhub-api
   npm install
   ```
   Copia `.env.example` a `.env`:
   ```env
   PORT=3000
   NODE_ENV=development
   RATE_LIMIT_WINDOW_MS=60000
   RATE_LIMIT_MAX=60
   AUTH_RATE_LIMIT_MAX=10
   JWT_SECRET=eventhub_super_secret_key_2026
   JWT_EXPIRES_IN=1h
   ```

2. **Iniciar el servidor:**
   * Desarrollo: `npm run dev`
   * Producción: `npm start`
   * Disponible en `http://localhost:3000`.

3. **Ejecutar pruebas unitarias:**
   ```bash
   npm test
   ```

---

## Soporte Bilingüe Simultáneo (Español / Inglés)

Cada petición negocia su idioma de forma independiente sin duplicar rutas ni reiniciar el servidor:

1. **Por parámetro de consulta (máxima prioridad):** `?lang=en` o `?lang=es` (ej. `GET /api/v1/health?lang=en`).
2. **Por cabecera HTTP estándar:** `Accept-Language: en-US,en;q=0.9` o `Accept-Language: es`.
3. **Por defecto:** `es` (español).

Todas las respuestas incluyen las cabeceras `Content-Language` (`es` o `en`) y `Vary: Accept-Language`. Los códigos máquina (`error.code`) y nombres de campos JSON se mantienen estables, mientras los textos legibles (`message` y `error.message`) se traducen automáticamente desde `src/locales/es.json` y `src/locales/en.json`.

---

## Endpoints Disponibles (`/api/v1`)

### Salud y Autenticación (Públicos)

| Método | Ruta | Acceso | Descripción | Códigos HTTP |
| :--- | :--- | :---: | :--- | :--- |
| `GET` | `/api/v1/health` | Público | Estado del servicio, mensaje traducido, idioma, `uptime` y versión. | `200`, `429` |
| `POST` | `/api/v1/auth/register` | Público (10/min) | Registra usuario con contraseña hasheada (`bcryptjs`). | `201`, `400`, `409`, `429` |
| `POST` | `/api/v1/auth/login` | Público (10/min) | Valida credenciales, genera OTP de 6 dígitos (5 min) y `tempToken`. | `200`, `400`, `401`, `429` |
| `POST` | `/api/v1/auth/verify-2fa` | Público (10/min) | Valida OTP de un solo uso y emite `accessToken` JWT (`Bearer`). | `200`, `400`, `401`, `429` |

### Gestión de Ponentes (Protegido con `Bearer <accessToken>`)

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/speakers` | Lista todos los ponentes en memoria. | `200`, `401`, `429` |
| `GET` | `/api/v1/speakers/:id` | Consulta un ponente por UUID. | `200`, `401`, `404`, `429` |
| `POST` | `/api/v1/speakers` | Registra un ponente nuevo (`Location`). | `201`, `400`, `401`, `409`, `429` |
| `PUT` | `/api/v1/speakers/:id` | Reemplaza los datos de un ponente existente. | `200`, `400`, `401`, `404`, `409`, `429` |
| `DELETE` | `/api/v1/speakers/:id` | Elimina un ponente si no tiene eventos asociados. | `204`, `401`, `404`, `409`, `429` |

### Gestión de Asistentes (Protegido con `Bearer <accessToken>`)

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/attendees` | Lista todos los asistentes registrados en memoria. | `200`, `401`, `429` |
| `POST` | `/api/v1/attendees` | Registra un asistente validando matrícula y correo únicos (`Location`). | `201`, `400`, `401`, `409`, `429` |

### Gestión de Eventos (Protegido con `Bearer <accessToken>`)

| Método | Ruta | Descripción | Códigos HTTP |
| :--- | :--- | :--- | :--- |
| `GET` | `/api/v1/events` | Lista eventos con filtros (`tipo`, `estado`, `desde`, `hasta`) y paginación (`page`, `limit`). | `200`, `400`, `401`, `429` |
| `GET` | `/api/v1/events/:id` | Consulta un evento con su ponente (`speaker`) y `cupoDisponible`. | `200`, `401`, `404`, `429` |
| `POST` | `/api/v1/events` | Crea un evento en estado `borrador` validando fecha futura y `speakerId` (`Location`). | `201`, `400`, `401`, `404`, `429` |
| `PATCH` | `/api/v1/events/:id` | Actualiza parcialmente campos permitidos (bloqueado en `cerrado`/`cancelado`). | `200`, `400`, `401`, `404`, `409`, `429` |
| `PATCH` | `/api/v1/events/:id/status` | Ejecuta transiciones válidas (`borrador → publicado/cancelado`, `publicado → cerrado/cancelado`) y cancela inscripciones vinculadas. | `200`, `400`, `401`, `404`, `409`, `429` |
| `DELETE` | `/api/v1/events/:id` | Elimina un evento únicamente cuando su estado es `borrador`. | `204`, `401`, `404`, `409`, `429` |

---

## Formato Estándar de Errores

```json
{
  "error": {
    "status": 409,
    "code": "INVALID_STATUS_TRANSITION",
    "message": "The requested status transition is not allowed for this event.",
    "timestamp": "2026-11-30T13:00:00.000Z"
  }
}
```

**Códigos de error:** `VALIDATION_ERROR` (`400`), `INVALID_CREDENTIALS`, `TOKEN_MISSING`, `TOKEN_INVALID`, `TOKEN_EXPIRED`, `INVALID_2FA_CODE`, `EXPIRED_2FA_CODE` (`401`), `ROUTE_NOT_FOUND`, `SPEAKER_NOT_FOUND`, `EVENT_NOT_FOUND`, `ATTENDEE_NOT_FOUND` (`404`), `DUPLICATE_EMAIL`, `DUPLICATE_MATRICULA`, `USER_ALREADY_EXISTS`, `SPEAKER_HAS_EVENTS`, `EVENT_NOT_EDITABLE`, `EVENT_NOT_DELETABLE`, `INVALID_STATUS_TRANSITION` (`409`), `RATE_LIMIT_EXCEEDED` (`429`), `INTERNAL_SERVER_ERROR` (`500`).

---

## Pruebas en Postman (Collection Runner)

1. Importa `postman/EventHub_API.postman_collection.json` y `postman/EventHub_Local.postman_environment.json`.
2. Selecciona el entorno **`EventHub Local`** y ejecuta la colección completa desde el **Collection Runner** (`01 - Health` → `02 - Auth` → `03 - Speakers` → `04 - Attendees` → `05 - Events` → `06 - Internacionalización (ES/EN)`).
3. Todas las variables (`tempToken`, `otpCode`, `accessToken`, `speakerId`, `attendeeId`, `eventId`, `draftEventId`) se encadenan automáticamente. Si ejecutas el Runner dos veces dentro del mismo minuto, reinicia el servidor (`npm run dev`) para restablecer el contador del Rate Limiter (60 req/min).

---

## Flujo de Trabajo y Equipo

* **GitFlow:** ramas protegidas `main` (`v0.1.0`, `v0.2.0`) y `develop`; 1 historia de JIRA = 1 rama `feature/EVH-XX-*` = 1 Pull Request aprobado.
* **Integrantes:** Ian, Cristian, Yare, Mariana e Isaac.