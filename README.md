# EventHub API

API RESTful para la gestión integral de eventos académicos, desarrollada con **Node.js** y **Express** bajo arquitectura por capas, almacenamiento en memoria con datos semilla, seguridad mediante **JWT + 2FA**, control de tráfico con **Rate Limiting**, soporte simultáneo **Español / Inglés (`i18n`)**, gestión de inscripciones con control de cupo y módulo de estadísticas.

> **Release actual:** `v1.0.0` — Entrega Final / Cierre de Sprint 3 (Infraestructura base + i18n ES/EN, Seguridad JWT/2FA y Rate Limiting, Ponentes, Asistentes, Eventos con máquina de estados, Inscripciones con control de cupo y cancelación en cascada, Estadísticas `/stats`, 56 pruebas unitarias/dominio y Suite consolidada de Postman con 58 peticiones / 60 aserciones).

---

## Stack Tecnológico

* **Runtime:** Node.js (CommonJS)
* **Framework:** Express `^5.3.0`
* **Seguridad:** `bcryptjs`, `jsonwebtoken`, `crypto` nativo (UUID v4 y OTP de 6 dígitos), `express-rate-limit`
* **Internacionalización:** Motor `i18n` nativo por petición (`Accept-Language` con pesos `q` y `?lang=es|en`)
* **Pruebas automatizadas:** `node:test` (**56 pruebas** de validadores, i18n, reglas de negocio y estadísticas) y Postman Collection Runner (**58 peticiones / 60 pruebas HTTP**)
* **Configuración y desarrollo:** `dotenv`, `nodemon`

---

## Estructura del Proyecto

```text
eventhub-api/
├── postman/
│   ├── EventHub_API.postman_collection.json     # Suite consolidada v1.0.0 (8 carpetas, 58 peticiones, 60 tests)
│   └── EventHub_Local.postman_environment.json  # Entorno Local (baseUrl y variables encadenadas)
├── src/
│   ├── controllers/          # Controladores HTTP (health, auth, speakers, attendees, events, registrations, stats)
│   ├── data/                 # Almacén en memoria (index.js, auth.store.js, seed.json)
│   ├── locales/              # Diccionarios bilingües (es.json, en.json)
│   ├── middlewares/          # logger, i18n, rateLimiter, authenticate, validadores, notFound, errorHandler
│   ├── routes/               # Enrutadores de Express (/api/v1/*)
│   ├── services/             # Lógica de negocio y reglas de dominio
│   ├── utils/                # ApiError, idGenerator, i18n
│   ├── app.js                # Configuración de Express y cadena de middlewares
│   └── server.js             # Punto de entrada y carga de variables de entorno
├── tests/
│   ├── validation.middlewares.test.js           # 44 pruebas unitarias de validadores e i18n ES/EN
│   └── registrations.stats.test.js              # 12 pruebas de dominio (inscripciones, cascada y estadísticas)
├── .env.example
└── package.json