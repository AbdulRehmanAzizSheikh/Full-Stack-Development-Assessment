import passport from "passport";
import { Strategy as LocalStrategy } from "passport-local";
import bcrypt from "bcrypt";
import pool from "./db.js";

// Passport ko Local Strategy batana (Email aur Password login ke liye)
passport.use(
  new LocalStrategy(
    {
      usernameField: "email", // By default passport username dhoondta hai, hum email use kar rahe hain
      passwordField: "password",
    },
    async (email, password, done) => {
      try {
        // Database se email check karna
        const result = await pool.query(
          "SELECT * FROM users WHERE email = $1",
          [email],
        );

        if (result.rows.length === 0) {
          return done(null, false, {
            message: "Email not found.",
          });
        }

        const user = result.rows[0];

        // Password verify karna
        const isMatch = await bcrypt.compare(password, user.password);
        if (!isMatch) {
          return done(null, false, {
            message: "Incorrect password.",
          });
        }

        // Agar sab sahi hai to user object return kar do
        return done(null, user);
      } catch (error) {
        return done(error);
      }
    },
  ),
);

// Session me user ki sirf ID save karne ke liye (Heavy data load na ho)
passport.serializeUser((user, done) => {
  done(null, user.id);
});

// Har request par session ID se user ka poora data nikalne ke liye
passport.deserializeUser(async (id, done) => {
  try {
    const result = await pool.query(
      "SELECT id, name, username, email FROM users WHERE id = $1",
      [id],
    );
    const user = result.rows[0];
    done(null, user); // Yeh req.user me data set kar dega
  } catch (error) {
    done(error);
  }
});

export default passport;
