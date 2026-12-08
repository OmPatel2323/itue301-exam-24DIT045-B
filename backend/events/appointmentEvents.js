const EventEmitter = require('events');

class AppointmentEventEmitter extends EventEmitter {}

// Export a single shared instance across the application
const appointmentEvents = new AppointmentEventEmitter();

module.exports = appointmentEvents;
