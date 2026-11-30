const express = require('express');
const attendeesController = require('../controllers/attendees.controller');
const validateAttendee = require('../middlewares/validateAttendee');

const router = express.Router();

// GET /api/v1/attendees
router.get('/', attendeesController.getAllAttendees);

// POST /api/v1/attendees
router.post('/', validateAttendee, attendeesController.createAttendee);

module.exports = router;