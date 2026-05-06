import { useParams, useNavigate } from "react-router-dom";
import { useEffect, useState } from "react";

function PassengerDetails() {
  const { bookingId } = useParams();
  const navigate = useNavigate();

  const [booking, setBooking] = useState(null);
  const [passengers, setPassengers] = useState([]);

  useEffect(() => {
    const data = JSON.parse(localStorage.getItem(`booking-${bookingId}`));
    if (!data) {
      navigate("/searchbus");
      return;
    }
    setBooking(data);
    setPassengers(
      data.selectedSeats.map(seat => ({ seatNumber: seat, name: "", age: "", gender: "" }))
    );
  }, [bookingId, navigate]);

  const handleChange = (index, field, value) => {
    const updated = [...passengers];
    updated[index][field] = value;
    setPassengers(updated);
  };

  const submitDetails = async () => {
    const allFilled = passengers.every(p => p.name && p.age && p.gender);
    if (!allFilled) {
      alert("Please fill in all passenger details");
      return;
    }

    const user = JSON.parse(localStorage.getItem("user") || "{}");
    if (!user.id || typeof user.id !== "number") {
      alert("Please log in before confirming a booking.");
      navigate("/login");
      return;
    }

    try {
      const res = await fetch(`${process.env.REACT_APP_API_URL || ""}/api/bookings`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          userId: user.id,
          busId: booking.bus.id,
          seats: booking.selectedSeats,
          from: booking.from,
          to: booking.to,
          date: booking.date,
          totalPrice: booking.totalPrice,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        alert(data.error || "Booking failed");
        return;
      }

      alert("Booking successful!");
      navigate("/");
    } catch (err) {
      alert("Network error: " + err.message);
    }
  };

  if (!booking) return null;

  return (
    <div>
      <h2>Passenger Details</h2>

      {passengers.map((p, i) => (
        <div key={p.seatNumber} className="passenger-card">
          <h4>Seat {p.seatNumber}</h4>

          <input
            placeholder="Name"
            value={p.name}
            onChange={e => handleChange(i, "name", e.target.value)}
          />

          <input
            placeholder="Age"
            value={p.age}
            onChange={e => handleChange(i, "age", e.target.value)}
          />

          <select
            value={p.gender}
            onChange={e => handleChange(i, "gender", e.target.value)}
          >
            <option value="">Gender</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
      ))}

      <button onClick={submitDetails}>Confirm Booking</button>
    </div>
  );
}

export default PassengerDetails;
