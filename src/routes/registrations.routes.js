const express = require('express');
const registrationsController = require('../controllers/registrations.controller');

const router = express.Router();

// EVH-160: Cancelar una inscripción por ID
router.delete('/:id', registrationsController.cancelRegistration);

module.exports = router;