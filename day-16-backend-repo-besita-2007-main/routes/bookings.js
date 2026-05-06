const express = require("express");
const router = express.Router();
const Booking = require("../models/Booking");

// GET BOOKED SEATS for a bus on a date
router.get("/booked-seats", async (req, res) => {
  try {
    const { busId, date } = req.query;
    if (!busId || !date) return res.status(400).json({ error: "busId and date are required" });
    const seats = await Booking.getBookedSeats(busId, date);
    res.json({ bookedSeats: seats });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// CREATE BOOKING
router.post("/", async (req, res) => {
  try {
    const booking = await Booking.createBooking(req.body);
    res.status(201).json(booking);
  } catch (err) {
    const status = err.message.startsWith("Seats already booked") ? 409 : 500;
    res.status(status).json({ error: err.message });
  }
});

module.exports = router;
