/**
 * ============================================================
 * EVENTHUB API
 * STORY: EVH-162
 * TAREA: EVH-163
 *
 * SERVICIO DE ESTADÍSTICAS GENERALES
 * ============================================================
 */

const {
  getAllEvents,
  getAllSpeakers,
  getAllAttendees,
  getAllRegistrations,
  getActiveRegistrationsByEventId
} = require('../data');

const roundToTwo = (value) => Number(value.toFixed(2));

// EVH-163: Calcula dinámicamente las estadísticas generales de EventHub
const getStats = () => {
  const events = getAllEvents();
  const speakers = getAllSpeakers();
  const attendees = getAllAttendees();
  const registrations = getAllRegistrations();

  const totalEventos = events.length;
  const totalPonentes = speakers.length;
  const totalAsistentes = attendees.length;

  const totalInscripcionesActivas = registrations.filter(
    (reg) => String(reg.estado || '').trim().toLowerCase() !== 'cancelada'
  ).length;

  const eventosPorTipo = {
    conferencia: 0,
    taller: 0,
    seminario: 0
  };

  const eventosPorEstado = {
    borrador: 0,
    publicado: 0,
    cerrado: 0,
    cancelado: 0
  };

  let sumaOcupacion = 0;
  let eventosConCupo = 0;

  const eventosConMetricas = events.map((event) => {
    if (Object.prototype.hasOwnProperty.call(eventosPorTipo, event.tipo)) {
      eventosPorTipo[event.tipo] += 1;
    }

    if (Object.prototype.hasOwnProperty.call(eventosPorEstado, event.estado)) {
      eventosPorEstado[event.estado] += 1;
    }

    const inscritosActivos = getActiveRegistrationsByEventId(event.id).length;
    const ocupacionRaw =
      event.cupo > 0 ? (inscritosActivos / event.cupo) * 100 : 0;

    if (event.cupo > 0) {
      sumaOcupacion += ocupacionRaw;
      eventosConCupo += 1;
    }

    return {
      id: event.id,
      titulo: event.titulo,
      tipo: event.tipo,
      estado: event.estado,
      cupo: event.cupo,
      inscritosActivos,
      porcentajeOcupacion: roundToTwo(ocupacionRaw)
    };
  });

  const ocupacionPromedio =
    eventosConCupo > 0 ? roundToTwo(sumaOcupacion / eventosConCupo) : 0;

  const topEventos = [...eventosConMetricas]
    .sort((a, b) => {
      if (b.inscritosActivos !== a.inscritosActivos) {
        return b.inscritosActivos - a.inscritosActivos;
      }
      return b.porcentajeOcupacion - a.porcentajeOcupacion;
    })
    .slice(0, 3);

  return {
    totalEventos,
    totalPonentes,
    totalAsistentes,
    totalInscripcionesActivas,
    eventosPorTipo,
    eventosPorEstado,
    ocupacionPromedio,
    topEventos
  };
};

module.exports = {
  getStats
};