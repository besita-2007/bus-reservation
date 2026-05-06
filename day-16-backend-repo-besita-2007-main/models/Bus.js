const db = require("../db");

const insertMany = async (buses) => {
  if (!Array.isArray(buses) || buses.length === 0) return [];

  const values = [];
  const placeholders = buses
    .map((bus, index) => {
      const base = index * 5;
      values.push(bus.number, bus.from, bus.to, bus.seats, bus.price);
      return `($${base + 1}, $${base + 2}, $${base + 3}, $${base + 4}, $${base + 5})`;
    })
    .join(",");

  const result = await db.query(
    `INSERT INTO buses (number, from_location, to_location, seats, price)
     VALUES ${placeholders}
     RETURNING *`,
    values
  );

  return result.rows;
};

const findByRoute = async (from, to) => {
  const result = await db.query(
    `SELECT * FROM buses WHERE from_location ILIKE $1 AND to_location ILIKE $2`,
    [from, to]
  );
  return result.rows;
};

const findById = async (id) => {
  const result = await db.query(
    `SELECT * FROM buses WHERE id = $1`,
    [id]
  );
  return result.rows[0];
};

module.exports = {
  insertMany,
  findByRoute,
  findById,
};
