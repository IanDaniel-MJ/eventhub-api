
/**
 * ============================================================
 * EVENTHUB API
 * ============================================================
 *
 * EVH-81 / EVH-85:
 * Pruebas de validacion del Sprint 2.
 *
 * EVH-132 / EVH-135:
 * Pruebas de inscripciones del Sprint 3.
 *
 * OBJETIVO:
 * Verificar que los middlewares acepten datos correctos,
 * rechacen datos invalidos y manejen errores en ES/EN.
 *
 * COMANDO:
 * npm test
 *
 * TOTAL ESPERADO:
 * 32 pruebas anteriores + 12 pruebas nuevas = 44 pruebas.
 * ============================================================
 */


// ============================================================
// 1. IMPORTACION DE DEPENDENCIAS
// ============================================================

// Herramienta nativa de Node.js para pruebas automatizadas.
const test = require('node:test');

// Permite comprobar que los resultados sean los esperados.
const assert = require('node:assert/strict');


// ============================================================
// 2. IMPORTACION DE MIDDLEWARES
// ============================================================

// Middleware de validacion de asistentes.
const validateAttendee = require(
  '../src/middlewares/validateAttendee'
);

// EVH-135: Nuevo middleware de validacion de inscripciones.
const validateRegistration = require(
  '../src/middlewares/validateRegistration'
);

// Middlewares de validacion de eventos.
const {
  validateCreateEvent,
  validatePatchEvent,
  validateEventStatus
} = require('../src/middlewares/validateEvent');

// Middleware global encargado de procesar errores.
const errorHandler = require(
  '../src/middlewares/errorHandler'
);

// Funciones para verificar traducciones en espanol e ingles.
const {
  hasTranslation,
  translate
} = require('../src/utils/i18n');


// ============================================================
// 3. FUNCIONES AUXILIARES
// ============================================================

/**
 * ejecutarMiddleware()
 *
 * Simula una peticion de Express y captura el error
 * que el middleware envia mediante next().
 */
function ejecutarMiddleware(middleware, body) {

  let fueLlamado = false;
  let errorRecibido;

  // Simulacion de la peticion.
  const req = { body };

  // Simulacion de la respuesta.
  const res = {};

  // Ejecutar el middleware.
  middleware(req, res, (error) => {

    fueLlamado = true;
    errorRecibido = error;

  });

  // Verificar que se haya llamado a next().
  assert.equal(
    fueLlamado,
    true,
    'El middleware debe llamar a next()'
  );

  return errorRecibido;
}


/**
 * debeAceptar()
 *
 * Comprueba que una solicitud valida pueda continuar
 * sin generar errores.
 */
function debeAceptar(middleware, body) {

  const error = ejecutarMiddleware(middleware, body);

  assert.equal(
    error,
    undefined,
    'La solicitud valida no debe generar errores'
  );

}


/**
 * debeRechazar()
 *
 * Comprueba que una solicitud invalida genere:
 *
 * HTTP 400
 * VALIDATION_ERROR
 */
function debeRechazar(middleware, body) {

  const error = ejecutarMiddleware(middleware, body);

  assert.ok(
    error,
    'Se esperaba un error de validacion'
  );

  assert.equal(error.status, 400);

  assert.equal(error.code, 'VALIDATION_ERROR');

}


/**
 * comprobarErrorTraducido()
 *
 * Comprueba que los errores generados por el middleware
 * sean procesados correctamente por errorHandler.
 *
 * Tambien verifica:
 * - Estado HTTP 400.
 * - Codigo VALIDATION_ERROR.
 * - Idioma ES/EN.
 * - Clave de traduccion.
 * - Mensaje traducido.
 * - Timestamp.
 */
function comprobarErrorTraducido(
  middleware,
  body,
  lang,
  messageKey
) {

  let httpStatus;
  let respuestaJSON;
  let errorGenerado;
  let siguienteLlamado = false;

  // Almacena las cabeceras de la respuesta.
  const headers = {};

  // Peticion simulada con idioma.
  const req = {
    lang,
    body
  };

  // Metodos simulados de Express.
  const res = {

    set(nombre, valor) {

      headers[nombre] = valor;

      return this;

    },

    status(codigo) {

      httpStatus = codigo;

      return this;

    },

    json(datos) {

      respuestaJSON = datos;

      return this;

    }

  };

  // Ejecuta el middleware de validacion.
  middleware(req, res, (error) => {

    siguienteLlamado = true;

    errorGenerado = error;

    if (error) {

      errorHandler(
        error,
        req,
        res,
        () => {}
      );

    }

  });

  // Verifica que se haya ejecutado next().
  assert.equal(
    siguienteLlamado,
    true,
    'El middleware debe ejecutar next()'
  );

  // Debe existir un error de validacion.
  assert.ok(
    errorGenerado,
    'Se esperaba un error de validacion'
  );

  // Comprueba el estado HTTP.
  assert.equal(httpStatus, 400);

  // Comprueba el idioma de la respuesta.
  assert.equal(
    headers['Content-Language'],
    lang
  );

  // Comprueba que exista una respuesta JSON.
  assert.ok(
    respuestaJSON,
    'Se esperaba una respuesta JSON'
  );

  // Comprueba el objeto de error.
  assert.ok(
    respuestaJSON.error,
    'La respuesta debe contener la propiedad error'
  );

  // Estado dentro del JSON.
  assert.equal(
    respuestaJSON.error.status,
    400
  );

  // Codigo de error.
  assert.equal(
    respuestaJSON.error.code,
    'VALIDATION_ERROR'
  );

  // Clave de traduccion del error generado.
  assert.equal(
    errorGenerado.messageKey,
    messageKey,
    'La clave de traduccion no coincide'
  );

  // Verifica que exista la traduccion.
  assert.equal(
    hasTranslation(lang, messageKey),
    true,
    'No se encontro la traduccion solicitada'
  );

  // Obtiene la traduccion esperada.
  const mensajeEsperado = translate(
    lang,
    messageKey
  );

  // Compara el mensaje de la API.
  assert.equal(
    respuestaJSON.error.message,
    mensajeEsperado
  );

  // Verifica que el timestamp sea una cadena.
  assert.equal(
    typeof respuestaJSON.error.timestamp,
    'string'
  );

  // Verifica que sea una fecha interpretable.
  assert.ok(
    !Number.isNaN(
      Date.parse(respuestaJSON.error.timestamp)
    ),
    'La respuesta debe contener un timestamp valido'
  );

}


// ============================================================
// 4. DATOS VALIDOS PARA LAS PRUEBAS
// ============================================================

// Datos de un asistente valido.
const asistenteValido = {

  nombre: 'Carlos Perez',

  email: 'carlos@ejemplo.com',

  matricula: '2026630001',

  carrera: 'Ingenieria'

};


// Datos de un evento valido.
const eventoValido = {

  titulo: 'Conferencia de tecnologia',

  descripcion: 'Evento universitario',

  tipo: 'conferencia',

  // Fecha futura generada dinamicamente.
  fecha: new Date(
    Date.now() + 7 * 24 * 60 * 60 * 1000
  ).toISOString(),

  sede: 'Auditorio principal',

  cupo: 100,

  speakerId: 'ponente-123'

};


// ============================================================
// 5. EVH-82 - VALIDACION DE ASISTENTES
// TOTAL: 3 PRUEBAS
// ============================================================

// PRUEBA 1: Asistente valido.
test('EVH-82: acepta un asistente valido', () => {

  debeAceptar(
    validateAttendee,
    asistenteValido
  );

});


// PRUEBA 2: Campos obligatorios faltantes.
test('EVH-82: rechaza campos obligatorios faltantes', () => {

  debeRechazar(validateAttendee, {

    nombre: 'Carlos Perez',

    email: 'carlos@ejemplo.com'

  });

});


// PRUEBA 3: Correo invalido.
test('EVH-82: rechaza un correo invalido', () => {

  debeRechazar(validateAttendee, {

    ...asistenteValido,

    email: 'correo-invalido'

  });

});


// ============================================================
// 6. EVH-83 - CREACION DE EVENTOS
// TOTAL: 6 PRUEBAS
// ============================================================

// PRUEBA 4: Evento valido.
test('EVH-83: acepta un evento valido', () => {

  debeAceptar(
    validateCreateEvent,
    eventoValido
  );

});


// PRUEBA 5: Campos faltantes.
test('EVH-83: rechaza campos faltantes', () => {

  debeRechazar(validateCreateEvent, {

    ...eventoValido,

    titulo: ''

  });

});


// PRUEBA 6: Tipo invalido.
test('EVH-83: rechaza un tipo invalido', () => {

  debeRechazar(validateCreateEvent, {

    ...eventoValido,

    tipo: 'concierto'

  });

});


// PRUEBA 7: Cupo igual a cero.
test('EVH-83: rechaza cupo igual a cero', () => {

  debeRechazar(validateCreateEvent, {

    ...eventoValido,

    cupo: 0

  });

});


// PRUEBA 8: Fecha invalida.
test('EVH-83: rechaza una fecha invalida', () => {

  debeRechazar(validateCreateEvent, {

    ...eventoValido,

    fecha: '2026-02-30T10:00:00Z'

  });

});


// PRUEBA 9: Fecha pasada.
test('EVH-83: rechaza una fecha pasada', () => {

  debeRechazar(validateCreateEvent, {

    ...eventoValido,

    fecha: '2020-01-01T10:00:00Z'

  });

});


// ============================================================
// 7. EVH-84 - ACTUALIZACION PARCIAL DE EVENTOS (PATCH)
// TOTAL: 8 PRUEBAS
// ============================================================

// PRUEBA 10: Permite actualizar un titulo.
test('EVH-84: PATCH acepta un titulo valido', () => {

  debeAceptar(validatePatchEvent, {

    titulo: 'Nuevo titulo'

  });

});


// PRUEBA 11: Permite actualizar un cupo.
test('EVH-84: PATCH acepta un cupo valido', () => {

  debeAceptar(validatePatchEvent, {

    cupo: 50

  });

});


// PRUEBA 12: Rechaza un objeto vacio.
test('EVH-84: PATCH rechaza un objeto vacio', () => {

  debeRechazar(
    validatePatchEvent,
    {}
  );

});


// PRUEBA 13: No permite modificar estado desde PATCH.
test('EVH-84: PATCH rechaza modificar estado', () => {

  debeRechazar(validatePatchEvent, {

    estado: 'publicado'

  });

});


// PRUEBA 14: Tipo de evento invalido.
test('EVH-84: PATCH rechaza un tipo invalido', () => {

  debeRechazar(validatePatchEvent, {

    tipo: 'concierto'

  });

});


// PRUEBA 15: Campos desconocidos.
test('EVH-84: PATCH rechaza campos desconocidos', () => {

  debeRechazar(validatePatchEvent, {

    precio: 200

  });

});


// PRUEBA 16: Texto vacio.
test('EVH-84: PATCH rechaza texto vacio', () => {

  debeRechazar(validatePatchEvent, {

    titulo: '   '

  });

});


// PRUEBA 17: Cupo negativo.
test('EVH-84: PATCH rechaza cupo negativo', () => {

  debeRechazar(validatePatchEvent, {

    cupo: -10

  });

});


// ============================================================
// 8. EVH-84 - VALIDACION DE ESTADOS
// TOTAL: 7 PRUEBAS
// ============================================================

// PRUEBAS 18 A 21: Estados permitidos.
for (const estado of [

  'borrador',

  'publicado',

  'cerrado',

  'cancelado'

]) {

  test(`EVH-84: STATUS acepta ${estado}`, () => {

    debeAceptar(validateEventStatus, {

      estado

    });

  });

}


// PRUEBA 22: Estado invalido.
test('EVH-84: STATUS rechaza un estado invalido', () => {

  debeRechazar(validateEventStatus, {

    estado: 'activo'

  });

});


// PRUEBA 23: Estado faltante.
test('EVH-84: STATUS rechaza estado faltante', () => {

  debeRechazar(
    validateEventStatus,
    {}
  );

});


// PRUEBA 24: Campos adicionales.
test('EVH-84: STATUS rechaza campos adicionales', () => {

  debeRechazar(validateEventStatus, {

    estado: 'publicado',

    titulo: 'Nuevo titulo'

  });

});


// ============================================================
// 9. EVH-85 - PRUEBAS DE INTERNACIONALIZACION ES/EN
// TOTAL: 8 PRUEBAS
// ============================================================

for (const lang of ['es', 'en']) {

  // Correo invalido en asistentes.
  test(`EVH-85: asistente con correo invalido en ${lang}`, () => {

    comprobarErrorTraducido(
      validateAttendee,
      {
        ...asistenteValido,
        email: 'correo-invalido'
      },
      lang,
      'validation.attendee.emailInvalid'
    );

  });


  // Tipo de evento invalido.
  test(`EVH-85: tipo de evento invalido en ${lang}`, () => {

    comprobarErrorTraducido(
      validateCreateEvent,
      {
        ...eventoValido,
        tipo: 'concierto'
      },
      lang,
      'validation.event.invalidType'
    );

  });


  // Campo desconocido durante PATCH.
  test(`EVH-85: PATCH con campo desconocido en ${lang}`, () => {

    comprobarErrorTraducido(
      validatePatchEvent,
      {
        precio: 200
      },
      lang,
      'validation.event.unknownFields'
    );

  });


  // Estado invalido de evento.
  test(`EVH-85: estado de evento invalido en ${lang}`, () => {

    comprobarErrorTraducido(
      validateEventStatus,
      {
        estado: 'activo'
      },
      lang,
      'validation.event.invalidStatus'
    );

  });

}


// ============================================================
// 10. EVH-135 - VALIDACION DE INSCRIPCIONES
// STORY: EVH-132
// SPRINT 3
// TOTAL: 12 PRUEBAS NUEVAS
// ============================================================

/**
 * OBJETIVO:
 *
 * Comprobar el funcionamiento de validateRegistration.
 *
 * Se verifica:
 * - attendeeId obligatorio.
 * - attendeeId como cadena no vacia.
 * - Cuerpo JSON valido.
 * - Rechazo de campos desconocidos.
 * - Respuestas HTTP 400.
 * - Errores traducidos al espanol e ingles.
 *
 * Se reutilizan las funciones auxiliares anteriores.
 */


// ============================================================
// EVH-135 - PRUEBA 33
// INSCRIPCION VALIDA
// ============================================================

test('EVH-135: acepta attendeeId valido', () => {

  debeAceptar(validateRegistration, {

    attendeeId: 'asistente-123'

  });

});


// ============================================================
// EVH-135 - PRUEBA 34
// BODY VACIO
// ============================================================

test('EVH-135: rechaza body vacio', () => {

  debeRechazar(
    validateRegistration,
    {}
  );

});


// ============================================================
// EVH-135 - PRUEBA 35
// BODY INDEFINIDO
// ============================================================

test('EVH-135: rechaza body indefinido', () => {

  debeRechazar(
    validateRegistration,
    undefined
  );

});


// ============================================================
// EVH-135 - PRUEBA 36
// BODY NULL
// ============================================================

test('EVH-135: rechaza body null', () => {

  debeRechazar(
    validateRegistration,
    null
  );

});


// ============================================================
// EVH-135 - PRUEBA 37
// BODY TIPO ARREGLO
// ============================================================

test('EVH-135: rechaza body tipo arreglo', () => {

  debeRechazar(
    validateRegistration,
    []
  );

});


// ============================================================
// EVH-135 - PRUEBA 38
// ATTENDEEID CON ESPACIOS
// ============================================================

test('EVH-135: rechaza attendeeId con espacios', () => {

  debeRechazar(validateRegistration, {

    attendeeId: '   '

  });

});


// ============================================================
// EVH-135 - PRUEBA 39
// ATTENDEEID NUMERICO
// ============================================================

test('EVH-135: rechaza attendeeId numerico', () => {

  debeRechazar(validateRegistration, {

    attendeeId: 123

  });

});


// ============================================================
// EVH-135 - PRUEBA 40
// CAMPOS DESCONOCIDOS
// ============================================================

test('EVH-135: rechaza campos desconocidos', () => {

  debeRechazar(validateRegistration, {

    attendeeId: 'asistente-123',

    estado: 'activa'

  });

});


// ============================================================
// EVH-135 - PRUEBAS 41 A 44
// INTERNACIONALIZACION EN ESPANOL E INGLES
// ============================================================

/**
 * Se comprueban las dos claves de traduccion:
 *
 * validation.registration.attendeeIdRequired
 * validation.registration.unknownFields
 *
 * Cada una se prueba en:
 * - Espanol (es).
 * - Ingles (en).
 */

for (const lang of ['es', 'en']) {

  // Comprueba el mensaje cuando falta attendeeId.
  test(`EVH-135: attendeeId obligatorio en ${lang}`, () => {

    comprobarErrorTraducido(

      validateRegistration,

      {},

      lang,

      'validation.registration.attendeeIdRequired'

    );

  });


  // Comprueba el mensaje cuando hay campos desconocidos.
  test(`EVH-135: campos desconocidos en ${lang}`, () => {

    comprobarErrorTraducido(

      validateRegistration,

      {
        attendeeId: 'asistente-123',
        campoExtra: 'valor'
      },

      lang,

      'validation.registration.unknownFields'

    );

  });

}


// ============================================================
// FIN DEL ARCHIVO DE PRUEBAS
// ============================================================

/**
 * RESULTADOS ESPERADOS:
 *
 * EVH-82: 3 pruebas.
 * EVH-83: 6 pruebas.
 * EVH-84 PATCH: 8 pruebas.
 * EVH-84 STATUS: 7 pruebas.
 * EVH-85 ES/EN: 8 pruebas.
 * EVH-135: 12 pruebas.
 *
 * TOTAL: 44 PRUEBAS
 *
 * COMANDO:
 * npm test
 *
 * RESULTADO ESPERADO:
 *
 * tests 44
 * pass 44
 * fail 0
 *
 * NOTA:
 * Estas pruebas verifican los middlewares de forma
 * aislada y su integracion con el manejador de errores.
 */
