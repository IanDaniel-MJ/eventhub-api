
const ApiError = require('../utils/ApiError');

// ============================================================
// EVH-132 - VALIDACION DE INSCRIPCIONES
// EVH-133 - Validacion de attendeeId y campos permitidos
// EVH-134 - Errores mediante ApiError e internacionalizacion
// ============================================================

// Middleware encargado de validar los datos de una inscripcion
// antes de permitir que se registre en un evento.
const validateRegistration = (req, res, next) => {

  // Obtiene los datos enviados en el cuerpo de la peticion.
  const body = req.body;

  // ==========================================================
  // 1. VALIDAR QUE EL BODY SEA UN OBJETO JSON VALIDO
  // ==========================================================

  // No se permiten cuerpos vacios, arreglos ni otros tipos.
  if (
    !body ||
    typeof body !== 'object' ||
    Array.isArray(body)
  ) {
    return next(
      new ApiError(
        400,
        'VALIDATION_ERROR',
        'El campo attendeeId es obligatorio y debe ser un texto no vacio.',
        {
          messageKey: 'validation.registration.attendeeIdRequired'
        }
      )
    );
  }

  // ==========================================================
  // 2. VALIDAR EL CAMPO OBLIGATORIO attendeeId
  // ==========================================================

  // attendeeId debe existir, ser string y no estar vacio.
  if (
    typeof body.attendeeId !== 'string' ||
    !body.attendeeId.trim()
  ) {
    return next(
      new ApiError(
        400,
        'VALIDATION_ERROR',
        'El campo attendeeId es obligatorio y debe ser un texto no vacio.',
        {
          messageKey: 'validation.registration.attendeeIdRequired'
        }
      )
    );
  }

  // ==========================================================
  // 3. RECHAZAR CAMPOS ADICIONALES NO PERMITIDOS
  // ==========================================================

  // El unico campo permitido es attendeeId.
  const allowedFields = ['attendeeId'];

  const unknownFields = Object.keys(body).filter(
    (field) => !allowedFields.includes(field)
  );

  if (unknownFields.length > 0) {
    return next(
      new ApiError(
        400,
        'VALIDATION_ERROR',
        'La inscripcion contiene campos no permitidos.',
        {
          messageKey: 'validation.registration.unknownFields'
        }
      )
    );
  }

  // ==========================================================
  // 4. CONTINUAR SI LOS DATOS SON CORRECTOS
  // ==========================================================

  next();
};

// Exporta el middleware para utilizarlo en las rutas.
module.exports = validateRegistration;
