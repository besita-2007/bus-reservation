const express = require("express");
const cors = require("cors");
require("dotenv").config();

const db = require("./db");

const app = express();
app.use(cors({
  origin: function(origin, callback) {
    // allow Vercel deployments, localhost, and the set FRONTEND_URL
    const allowed = [
      process.env.FRONTEND_URL,
      "http://localhost:3000",
    ].filter(Boolean);

    if (!origin || allowed.some(u => origin.startsWith(u)) || origin.endsWith(".vercel.app")) {
      callback(null, true);
    } else {
      callback(new Error("Not allowed by CORS"));
    }
  },
  credentials: true,
}));
app.use(express.json());

// Routes
app.use("/api/auth", require("./routes/auth"));
app.use("/api/bookings", require("./routes/bookings"));
const busRoutes = require("./routes/bus");

app.use("/api/bus", busRoutes);
app.use("/api/buses", require("./routes/bus"));

const PORT = process.env.PORT || 5000;

const start = async () => {
  try {
    await db.init();
    console.log("PostgreSQL connected and tables are ready");

    app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
  } catch (err) {
    console.error("Failed to initialize database:", err);
    process.exit(1);
  }
};

start();
