const attendeesService = require('../services/attendees.service');

// GET /api/v1/attendees -> 200 OK
const getAllAttendees = (req, res, next) => {
  try {
    const attendees = attendeesService.getAllAttendees();
    return res.status(200).json(attendees);
  } catch (error) {
    return next(error);
  }
};

// POST /api/v1/attendees -> 201 Created + cabecera Location
const createAttendee = (req, res, next) => {
  try {
    const newAttendee = attendeesService.createAttendee(req.body);
    const location = `/api/v1/attendees/${newAttendee.id}`;

    res.set('Location', location);
    return res.status(201).json(newAttendee);
  } catch (error) {
    return next(error);
  }
};

// EVH-144: GET /api/v1/attendees/:id/registrations -> 200 OK
const getAttendeeRegistrations = (req, res, next) => {
  try {
    const { id } = req.params;
    const registrations = attendeesService.getAttendeeRegistrations(id);
    return res.status(200).json(registrations);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getAllAttendees,
  createAttendee,
  getAttendeeRegistrations,
};