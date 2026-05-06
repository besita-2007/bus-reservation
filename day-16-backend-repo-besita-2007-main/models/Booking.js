const db = require("../db");

const createBooking = async (booking) => {
  const { userId, busId, seats, from, to, date, totalPrice } = booking;

  // Check for already booked seats on the same bus and date
  const conflict = await db.query(
    `SELECT seats FROM bookings WHERE bus_id = $1 AND date = $2`,
    [busId, date]
  );

  const bookedSeats = conflict.rows.flatMap(r => r.seats);

  const overlap = seats.filter(s => bookedSeats.includes(s));
  if (overlap.length > 0) {
    throw new Error(`Seats already booked: ${overlap.join(", ")}`)
  }

  const result = await db.query(
    `INSERT INTO bookings (user_id, bus_id, seats, from_city, to_city, date, total_price)
     VALUES ($1, $2, $3, $4, $5, $6, $7)
     RETURNING *`,
    [userId, busId, seats, from, to, date, totalPrice]
  );

  return result.rows[0];
};

const getBookedSeats = async (busId, date) => {
  const result = await db.query(
    `SELECT seats FROM bookings WHERE bus_id = $1 AND date = $2`,
    [busId, date]
  );
  return result.rows.flatMap(r => r.seats);
};

module.exports = {
  createBooking,
  getBookedSeats,
};
