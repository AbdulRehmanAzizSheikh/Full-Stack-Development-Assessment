import pool from "../../config/db.js";
import Joi from "joi";

// Validation Schema for Task
const taskSchema = Joi.object({
    title: Joi.string().min(3).max(255).required(),
    description: Joi.string().max(1000).allow(""),
    team_id: Joi.number().integer().required(),
    assigned_to: Joi.number().integer().allow(null),
    status: Joi.string().valid("pending", "in_progress", "completed").default("pending"),
    priority: Joi.string().valid("low", "medium", "high").default("medium"),
    due_date: Joi.date().allow(null),
});

// 1. CREATE TASK
export const createTask = async (req, res) => {
    const { title, description, team_id, assigned_to, status, priority, due_date } = req.body;
    const userId = req.user.id;

    // Validation
    const { error, value } = taskSchema.validate({
        title,
        description,
        team_id,
        assigned_to,
        status,
        priority,
        due_date,
    });

    if (error) {
        return res.status(400).json({ message: error.details[0].message });
    }

    try {
        // Check if user is part of the team
        const memberCheck = await pool.query(
            "SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2",
            [team_id, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                message: "Tum is team ke member nahi ho, task create nahi kar sakte!",
            });
        }

        // If assigned_to is provided, verify user is in team
        if (assigned_to) {
            const assignedCheck = await pool.query(
                "SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2",
                [team_id, assigned_to]
            );

            if (assignedCheck.rows.length === 0) {
                return res.status(400).json({
                    message: "Assigned user team ka member nahi hai!",
                });
            }
        }

        const newTask = await pool.query(
            `INSERT INTO tasks (title, description, team_id, created_by, assigned_to, status, priority, due_date)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       RETURNING id, title, description, team_id, created_by, assigned_to, status, priority, due_date, created_at, updated_at`,
            [title, description, team_id, userId, assigned_to, status, priority, due_date]
        );

        res.status(201).json({
            message: "Task successfully create ho gaya! 🎯",
            task: newTask.rows[0],
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Task create karte waqt server error aya." });
    }
};

// 2. GET ALL TASKS (With Filters)
export const getAllTasks = async (req, res) => {
    const { team_id, assigned_to, status } = req.query;
    const userId = req.user.id;

    try {
        let query = `
      SELECT t.*, 
             u_creator.name as creator_name, 
             u_assigned.name as assigned_to_name,
             team.name as team_name
      FROM tasks t
      LEFT JOIN users u_creator ON t.created_by = u_creator.id
      LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
      LEFT JOIN teams team ON t.team_id = team.id
      WHERE 1=1
    `;
        const params = [];
        let paramIndex = 1;

        // Filter by team_id if provided
        if (team_id) {
            // Check if user is member of this team
            const memberCheck = await pool.query(
                "SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2",
                [team_id, userId]
            );

            if (memberCheck.rows.length === 0) {
                return res.status(403).json({
                    message: "Tum is team ke member nahi ho!",
                });
            }

            query += ` AND t.team_id = $${paramIndex}`;
            params.push(team_id);
            paramIndex++;
        } else {
            // If no team specified, show tasks from all user's teams
            query += ` AND t.team_id IN (
        SELECT team_id FROM team_members WHERE user_id = $${paramIndex}
      )`;
            params.push(userId);
            paramIndex++;
        }

        // Filter by assigned_to if provided
        if (assigned_to) {
            query += ` AND t.assigned_to = $${paramIndex}`;
            params.push(assigned_to);
            paramIndex++;
        }

        // Filter by status if provided
        if (status) {
            query += ` AND t.status = $${paramIndex}`;
            params.push(status);
            paramIndex++;
        }

        query += " ORDER BY t.created_at DESC";

        const tasks = await pool.query(query, params);
        res.status(200).json(tasks.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Tasks fetch karte waqt error aya." });
    }
};

// 3. GET TASK BY ID
export const getTaskById = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const task = await pool.query(
            `SELECT t.*, 
              u_creator.name as creator_name, 
              u_assigned.name as assigned_to_name,
              team.name as team_name
       FROM tasks t
       LEFT JOIN users u_creator ON t.created_by = u_creator.id
       LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
       LEFT JOIN teams team ON t.team_id = team.id
       WHERE t.id = $1`,
            [id]
        );

        if (task.rows.length === 0) {
            return res.status(404).json({ message: "Task nahi mila!" });
        }

        // Check if user is part of the team
        const memberCheck = await pool.query(
            "SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2",
            [task.rows[0].team_id, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                message: "Tum is team ke member nahi ho!",
            });
        }

        res.status(200).json(task.rows[0]);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Task fetch karte waqt error aya." });
    }
};

// 4. UPDATE TASK
export const updateTask = async (req, res) => {
    const { id } = req.params;
    const { title, description, assigned_to, status, priority, due_date } = req.body;
    const userId = req.user.id;

    try {
        // Get the task
        const taskCheck = await pool.query(
            "SELECT * FROM tasks WHERE id = $1",
            [id]
        );

        if (taskCheck.rows.length === 0) {
            return res.status(404).json({ message: "Task nahi mila!" });
        }

        const task = taskCheck.rows[0];

        // Check if user is part of the team
        const memberCheck = await pool.query(
            "SELECT role FROM team_members WHERE team_id = $1 AND user_id = $2",
            [task.team_id, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                message: "Tum is team ke member nahi ho!",
            });
        }

        // Only creator or owner can update
        const teamCheck = await pool.query(
            "SELECT owner_id FROM teams WHERE id = $1",
            [task.team_id]
        );

        if (task.created_by !== userId && teamCheck.rows[0].owner_id !== userId) {
            return res.status(403).json({
                message: "Sirf task creator ya team owner hi update kar sakte hain!",
            });
        }

        // Build update query dynamically
        let updateFields = [];
        let updateParams = [];
        let paramIndex = 1;

        if (title) {
            updateFields.push(`title = $${paramIndex}`);
            updateParams.push(title);
            paramIndex++;
        }

        if (description !== undefined) {
            updateFields.push(`description = $${paramIndex}`);
            updateParams.push(description);
            paramIndex++;
        }

        if (assigned_to !== undefined) {
            updateFields.push(`assigned_to = $${paramIndex}`);
            updateParams.push(assigned_to);
            paramIndex++;
        }

        if (status) {
            updateFields.push(`status = $${paramIndex}`);
            updateParams.push(status);
            paramIndex++;
        }

        if (priority) {
            updateFields.push(`priority = $${paramIndex}`);
            updateParams.push(priority);
            paramIndex++;
        }

        if (due_date !== undefined) {
            updateFields.push(`due_date = $${paramIndex}`);
            updateParams.push(due_date);
            paramIndex++;
        }

        if (updateFields.length === 0) {
            return res.status(400).json({
                message: "Koi field update karne ke liye nahi diya!",
            });
        }

        updateFields.push(`updated_at = CURRENT_TIMESTAMP`);
        updateParams.push(id);

        const updateQuery = `
      UPDATE tasks
      SET ${updateFields.join(", ")}
      WHERE id = $${paramIndex}
      RETURNING id, title, description, team_id, created_by, assigned_to, status, priority, due_date, created_at, updated_at
    `;

        const updatedTask = await pool.query(updateQuery, updateParams);

        res.status(200).json({
            message: "Task successfully update ho gaya! ✏️",
            task: updatedTask.rows[0],
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Task update karte waqt error aya." });
    }
};

// 5. DELETE TASK
export const deleteTask = async (req, res) => {
    const { id } = req.params;
    const userId = req.user.id;

    try {
        const taskCheck = await pool.query(
            "SELECT * FROM tasks WHERE id = $1",
            [id]
        );

        if (taskCheck.rows.length === 0) {
            return res.status(404).json({ message: "Task nahi mila!" });
        }

        const task = taskCheck.rows[0];

        // Check if user is part of the team
        const memberCheck = await pool.query(
            "SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2",
            [task.team_id, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                message: "Tum is team ke member nahi ho!",
            });
        }

        // Only creator or team owner can delete
        const teamCheck = await pool.query(
            "SELECT owner_id FROM teams WHERE id = $1",
            [task.team_id]
        );

        if (task.created_by !== userId && teamCheck.rows[0].owner_id !== userId) {
            return res.status(403).json({
                message: "Sirf task creator ya team owner hi delete kar sakte hain!",
            });
        }

        await pool.query("DELETE FROM tasks WHERE id = $1", [id]);

        res.status(200).json({
            message: "Task successfully delete ho gaya! 🗑️",
        });
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Task delete karte waqt error aya." });
    }
};

// 6. GET TASKS BY TEAM
export const getTasksByTeam = async (req, res) => {
    const { teamId } = req.params;
    const userId = req.user.id;

    try {
        // Check if user is part of the team
        const memberCheck = await pool.query(
            "SELECT * FROM team_members WHERE team_id = $1 AND user_id = $2",
            [teamId, userId]
        );

        if (memberCheck.rows.length === 0) {
            return res.status(403).json({
                message: "Tum is team ke member nahi ho!",
            });
        }

        const tasks = await pool.query(
            `SELECT t.*, 
              u_creator.name as creator_name, 
              u_assigned.name as assigned_to_name
       FROM tasks t
       LEFT JOIN users u_creator ON t.created_by = u_creator.id
       LEFT JOIN users u_assigned ON t.assigned_to = u_assigned.id
       WHERE t.team_id = $1
       ORDER BY t.created_at DESC`,
            [teamId]
        );

        res.status(200).json(tasks.rows);
    } catch (error) {
        console.error(error);
        res.status(500).json({ message: "Team tasks fetch karte waqt error aya." });
    }
};
