// 1. Env variables ko load karna
import express from "express";
import dotenv from "dotenv";
import pool from "./config/db.js";
import authRoutes from "./routes/authRoutes.js";

dotenv.config();
const app = express();
const PORT = process.env.PORT;

// 2. Middlewares (JSON aur URL data parhne ke liye)
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// 3. Testing Route (Sirf check karne ke liye ke server chal raha hai)
app.get("/", (req, res) => {
  res.json({ message: "Bismillah! Backend server chal raha hai." });
});

// Baqi middlewares ke neeche yeh line add karo
app.use("/api/auth", authRoutes);

// 4. Server ko port par listen karwana
export default app;
