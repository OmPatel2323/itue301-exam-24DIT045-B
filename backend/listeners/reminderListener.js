const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

appointmentEvents.on('appointment-booked', async (payload) => {
  try {
    const { appointmentNo, doctorName, date, timeSlot } = payload;
    console.log(
      `[REMINDER] start [${new Date().toISOString()}] Sending SMS reminder for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`
    );

    // Simulate 2-second SMS gateway call
    await delay(2000);

    console.log(
      `[REMINDER] done [${new Date().toISOString()}] SMS reminder sent for ${appointmentNo}`
    );
  } catch (err) {
    console.error(`[REMINDER] error [${new Date().toISOString()}]:`, err.message);
  }
});
