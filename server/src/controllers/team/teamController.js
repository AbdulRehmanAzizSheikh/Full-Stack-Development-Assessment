import pool from "../../config/db.js";
import nodemailer from "nodemailer";

// 1. CREATE TEAM
export const createTeam = async (req, res) => {
  const { name, description } = req.body;
  const userId = req.user.id;

  if (!name || name.trim() === "") {
    return res
      .status(400)
      .json({ message: "Team ka naam likhna lazmi hai bhai!" });
  }

  try {
    // Start transaction to create team and add owner as member
    const newTeam = await pool.query(
      "INSERT INTO teams (name, description, owner_id) VALUES ($1, $2, $3) RETURNING id, name, description, created_at, updated_at",
      [name.trim(), description ? description.trim() : null, userId],
    );

    // Add the creator as the first member (owner)
    await pool.query(
      "INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3)",
      [newTeam.rows[0].id, userId, 'owner']
    );

    res.status(201).json({
      message: "Team kamyabi se ban gayi hai! 🚀",
      team: newTeam.rows[0],
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Server me team banate waqt koi masla aya." });
  }
};

// INVITE MEMBER CONTROLLER
export const inviteTeamMember = async (req, res) => {
  const { teamId, email } = req.body;
  const inviterId = req.user.id; // Jo banda logged in hai aur invite bhej raha hai

  // Simple validation
  if (!teamId || !email) {
    return res
      .status(400)
      .json({ message: "teamId aur email dono lazmi hain bhai!" });
  }

  try {
    // 1. Check karo ke banda pehle se invited hai ya nahi
    const inviteCheck = await pool.query(
      "SELECT * FROM team_invites WHERE teamId = $1 AND email = $2",
      [teamId, email],
    );

    if (inviteCheck.rows.length > 0) {
      return res.status(400).json({
        message: "Bhai, is email par pehle se invite bheji ja chuki hai!",
      });
    }

    // 2. Agar pehle se invited nahi hai, to team_invites me add karo
    await pool.query(
      "INSERT INTO team_invites (teamId, email) VALUES ($1, $2)",
      [teamId, email],
    );

    // 3. Nodemailer Se Direct Email Bhejna
    // (Apna transporter config check kar lena, yeh demo SMTP setup hai)
    const transporter = nodemailer.createTransport({
      service: "gmail",
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS,
      },
    });

    // Frontend ka join link jahan se dono jagah ka game handle hoga
    const joinLink = `http://localhost:3000/join-team?teamId=${teamId}&email=${email}`;

    const mailOptions = {
      from: process.env.EMAIL_USER,
      to: email,
      subject: "Team Invitation Alert! 🔥",
      html: `<h3>Bhai tumhein team join karne ka bulawa aya hai!</h3>
             <p>Inviter ID: ${inviterId} ne tumhein Team ID: ${teamId} me invite kiya hai.</p>
             <a href="${joinLink}" style="padding: 10px 20px; background: #007bff; color: white; text-decoration: none; border-radius: 5px;">Join Team</a>`,
    };

    // Email send kar di (Bina rukay, background me chali jaye)
    transporter
      .sendMail(mailOptions)
      .catch((err) => console.error("Email bhejne me error:", err));

    // 4. Notification Check (Kya user hamare system me pehle se hai?)
    const userCheck = await pool.query(
      "SELECT id FROM users WHERE email = $1",
      [email],
    );

    if (userCheck.rows.length > 0) {
      const existingUserId = userCheck.rows[0].id;

      // Agar user exist karta hai, to notifications table me entry dalo
      await pool.query(
        `INSERT INTO notifications (userId, type, data) 
         VALUES ($1, $2, $3)`,
        [
          existingUserId,
          "TEAM_INVITE",
          JSON.stringify({ teamId, inviterId, email }), // JSONB me poora data bhej diya
        ],
      );

      return res.status(200).json({
        message:
          "Invite successfully saved! Email aur Notification dono bhej di gayi hain. 🚀",
      });
    }

    // Agar user naya hai aur exist nahi karta
    res.status(200).json({
      message:
        "Invite successfully saved! User exist nahi karta tha, isliye sirf Email bhej di gayi hai. ✉️",
    });
  } catch (error) {
    console.error(error);
    res
      .status(500)
      .json({ message: "Invitation process me server par koi masla aya." });
  }
};

// 7. JOIN TEAM (Invite Accept Framework)
export const joinTeam = async (req, res) => {
  const { teamId, email } = req.body;
  const loggedInUserEmail = req.user.email;
  const loggedInUserId = req.user.id;
  const client = await pool.connect();

  if (!teamId || !email) {
    return res.status(400).json({ message: "teamId aur email dono bhejna lazmi hai bhai!" });
  }

  if (loggedInUserEmail !== email) {
    return res.status(403).json({ message: "Bhai ghalat scene hai, yeh invite tumhaari is email ke liye nahi hai!" });
  }

  try {
    await client.query('BEGIN');

    const inviteCheck = await client.query(
      "SELECT * FROM team_invites WHERE team_id = $1 AND email = $2",
      [teamId, email],
    );

    if (inviteCheck.rows.length === 0) {
      await client.query('ROLLBACK');
      return res
        .status(404)
        .json({
          message:
            "Koi pending invitation nahi mili ya link expire ho chuka hai.",
        });
    }

    await client.query(
      "INSERT INTO team_members (team_id, user_id, role) VALUES ($1, $2, $3)",
      [teamId, loggedInUserId, 'member'],
    );

    await client.query(
      "DELETE FROM team_invites WHERE team_id = $1 AND email = $2",
      [teamId, email],
    );

    await client.query(
      "DELETE FROM notifications WHERE user_id = $1 AND type = 'TEAM_INVITE' AND data->>'teamId' = $2",
      [loggedInUserId, teamId.toString()],
    );

    await client.query('COMMIT');
    res
      .status(200)
      .json({
        message: "Mubarak ho bhai! Tum kamyabi se team me join ho gaye ho. 🤝",
      });
  } catch (error) {
    // Agar pehle se member ho (Primary Key ya duplicate custom handle ke liye)
    if (error.code === "23505") {
      return res
        .status(400)
        .json({ message: "Bhai, tum pehle se hi is team ke member ho!" });
    }
    console.error(error);
    res
      .status(500)
      .json({ message: "Team join karte waqt server par koi masla aya." });
  }
};

// 2. GET ALL TEAMS (Sari teams dekhne ke liye)
export const getAllTeams = async (req, res) => {
  try {
    const teams = await pool.query("SELECT * FROM teams ORDER BY id DESC");
    res.status(200).json(teams.rows);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Teams data fetch karne me masla aya." });
  }
};

// 3. GET TEAM BY ID (Kisi ek team ki detail ke liye)
export const getTeamById = async (req, res) => {
  const { id } = req.params;
  try {
    const team = await pool.query("SELECT * FROM teams WHERE id = $1", [id]);
    if (team.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Bhai, yeh team exist nahi karti." });
    }
    res.status(200).json(team.rows[0]);
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Team data nikalne me masla aya." });
  }
};

// 4. UPDATE TEAM (Team ka naam ya description badalne ke liye)
export const updateTeam = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;
  const userId = req.user.id;

  if (!name || name.trim() === "") {
    return res.status(400).json({ message: "Team ka naam khali nahi chhor sakte." });
  }

  try {
    // Authorization Check
    const teamCheck = await pool.query("SELECT owner_id FROM teams WHERE id = $1", [id]);
    if (teamCheck.rows.length === 0) return res.status(404).json({ message: "Team nahi mili." });

    if (teamCheck.rows[0].owner_id !== userId) {
      return res.status(403).json({ message: "Sirf team ka owner hi isey update kar sakta hai!" });
    }

    const updatedTeam = await pool.query(
      "UPDATE teams SET name = $1, description = $2, updated_at = CURRENT_TIMESTAMP WHERE id = $3 RETURNING *",
      [name.trim(), description ? description.trim() : null, id],
    );

    if (updatedTeam.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Team nahi mili jise update kiya ja sake." });
    }

    res.status(200).json({
      message: "Team successfully update ho gayi! ✏️",
      team: updatedTeam.rows[0],
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Team update karte waqt koi masla aya." });
  }
};

// 5. DELETE TEAM
export const deleteTeam = async (req, res) => {
  const { id } = req.params;
  const userId = req.user.id;

  try {
    // Authorization Check
    const teamCheck = await pool.query("SELECT owner_id FROM teams WHERE id = $1", [id]);
    if (teamCheck.rows.length === 0) return res.status(404).json({ message: "Team nahi mili." });

    if (teamCheck.rows[0].owner_id !== userId) {
      return res.status(403).json({ message: "Sirf team ka owner hi isey delete kar sakta hai!" });
    }

    const deletedTeam = await pool.query(
      "DELETE FROM teams WHERE id = $1 RETURNING *",
      [id],
    );

    if (deletedTeam.rows.length === 0) {
      return res
        .status(404)
        .json({ message: "Team nahi mili jise delete kiya ja sake." });
    }

    res.status(200).json({ message: "Team kamyabi se delete ho gayi! 🗑️" });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "Team delete karte waqt koi masla aya." });
  }
};
