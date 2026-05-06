import { useParams, useNavigate } from "react-router-dom";
import { useState, useEffect } from "react";
import "./SeatSelection.css";

function SeatSelection() {
  const { busId } = useParams();
  const navigate = useNavigate();

  const [bus, setBus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selectedSeats, setSelectedSeats] = useState([]);
  const [bookedSeats, setBookedSeats] = useState([]);

  const from = localStorage.getItem("searchFrom") || "Unknown";
  const to = localStorage.getItem("searchTo") || "Unknown";
  const date = localStorage.getItem("searchDate") || "Unknown";

  useEffect(() => {
    const fetchData = async () => {
      try {
        const busRes = await fetch("/bus-data.json");
        const busData = await busRes.json();
        const found = busData.buses.find(b => b.id === parseInt(busId));
        setBus(found || null);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }

      // fetch booked seats separately so backend being slow/down doesn't break the page
      try {
        const bookedRes = await fetch(`${process.env.REACT_APP_API_URL || ""}/api/bookings/booked-seats?busId=${busId}&date=${date}`);
        if (bookedRes.ok && bookedRes.headers.get("content-type")?.includes("application/json")) {
          const bookedData = await bookedRes.json();
          setBookedSeats((bookedData.bookedSeats || []).map(Number));
        }
      } catch {
        // backend unavailable, seats will show as all available
      }
    };

    fetchData();
  }, [busId, date]);

  const toggleSeat = (seat) => {
    if (bookedSeats.includes(seat)) return;
    setSelectedSeats(prev =>
      prev.includes(seat) ? prev.filter(s => s !== seat) : [...prev, seat]
    );
  };

  const continueBooking = () => {
    if (selectedSeats.length === 0) {
      alert("Please select at least one seat");
      return;
    }

    const bookingId = Date.now().toString();
    localStorage.setItem(
      `booking-${bookingId}`,
      JSON.stringify({
        bus,
        from,
        to,
        date,
        selectedSeats,
        totalPrice: selectedSeats.length * (bus.price || 500),
      })
    );

    navigate(`/passenger/${bookingId}`);
  };

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;
  if (!bus) return <div>No bus found</div>;

  return (
    <div className="seat-container">
      <h2>Select Seats</h2>

      <div className="seats-grid">
        {Array.from({ length: bus.seats }, (_, i) => i + 1).map(seat => {
          const isBooked = bookedSeats.includes(seat);
          const isSelected = selectedSeats.includes(seat);
          return (
            <div
              key={seat}
              className={`seat ${isBooked ? "booked" : isSelected ? "selected" : ""}`}
              onClick={() => toggleSeat(seat)}
              title={isBooked ? "Already booked" : ""}
            >
              {seat}
            </div>
          );
        })}
      </div>

      <div className="seat-legend">
        <span className="seat booked" style={{ pointerEvents: "none" }}></span> Booked &nbsp;
        <span className="seat selected" style={{ pointerEvents: "none" }}></span> Selected &nbsp;
        <span className="seat" style={{ pointerEvents: "none" }}></span> Available
      </div>

      <button className="next-btn" onClick={continueBooking}>
        Continue
      </button>
    </div>
  );
}

export default SeatSelection;
