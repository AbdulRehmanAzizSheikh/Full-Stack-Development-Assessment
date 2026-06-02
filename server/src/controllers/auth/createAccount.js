import pool from "../../config/db.js";
import bcrypt from "bcrypt";

// 1. REGISTER USER
const createAccount = async (req, res) => {
  const { name, username, email, password } = req.body;

  // Validation: Check agar saari fields aayi hain
  if (!name || !username || !email || !password) {
    return res.status(400).json({ message: "Saari fields lazmi hain bhai!" });
  }

  try {
    // Check agar email ya username pehle se exist to nahi karta
    const userExists = await pool.query(
      "SELECT * FROM users WHERE email = $1 OR username = $2",
      [email, username],
    );

    if (userExists.rows.length > 0) {
      return res
        .status(400)
        .json({ message: "Email ya Username pehle se register hai." });
    }

    // Password ko secure (hash) karna
    const saltRounds = 10;
    const hashedPassword = await bcrypt.hash(password, saltRounds);

    // Database me user insert karna
    const newUser = await pool.query(
      "INSERT INTO users (name, username, email, password) VALUES ($1, $2, $3, $4) RETURNING id, name, username, email",
      [name, username, email, hashedPassword],
    );

    res.status(201).json({
      message: "User successfully register ho gaya! 🎉",
      user: newUser.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Server me koi masla aya hai." });
  }
};

export default createAccount;
