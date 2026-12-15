/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-162
 * TAREA: EVH-164
 *
 * CONTROLADOR DE ESTADÍSTICAS
 * ============================================================
 */

const statsService = require('../services/stats.service');

// GET /api/v1/stats
const getStats = (req, res, next) => {
  try {
    const stats = statsService.getStats();
    return res.status(200).json(stats);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getStats
};