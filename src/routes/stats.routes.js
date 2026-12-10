/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-162
 * TAREA: EVH-164
 *
 * RUTAS DE ESTADÍSTICAS
 * ============================================================
 */

const express = require('express');
const statsController = require('../controllers/stats.controller');

const router = express.Router();

// GET /api/v1/stats
router.get('/', statsController.getStats);

module.exports = router;