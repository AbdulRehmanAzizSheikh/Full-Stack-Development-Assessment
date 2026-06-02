// backend/config/db.js
import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

// Cloud database ki single connection string use kar rahe hain
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: {
    rejectUnauthorized: false, // Neon cloud par connect karne ke liye yeh line SQL me lazmi hoti hai
  },
});

// Connection test karne ke liye
pool.connect((err, client, release) => {
  if (err) {
    return console.error("❌ Cloud Database connection error:", err.stack);
  }
  console.log("🎉 Cloud PostgreSQL Database connected successfully!");
  release();
});

export default pool;
