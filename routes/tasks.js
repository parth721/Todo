import express from "express";
import { validateTask } from "../middleware/validate.js";
import authMiddleware from '../middleware/auth.js';
import logger from "../utils/logger.js";
import pool from "../db.js";

const router = express.Router();
router.use(authMiddleware);


// ---------------- CREATE ----------------
router.post("/", validateTask, async (req, res, next) => {
  const { title } = req.body;

  try {
    const result = await pool.query('INSERT INTO tasks (user_id, title) VALUES ($1, $2) RETURNING *', [req.user.userId, title]);
    const task = result.rows[0];
    logger.info("Task created", { task });
    res.status(201).json(task);
  } catch (err) {
    logger.error("Error creating task", {error:  err.message, userId: req.user.userId});
    next(err);
  }
});

// ---------------- READ (all) ----------------
router.get("/", async (req, res, next) => {
  try {
    const result = await pool.query('SELECT * FROM tasks WHERE user_id = $1', [req.user.userId]);
    res.status(200).json(result.rows);
  } catch (err) {
    logger.error("Error fetching task", {error:  err.message, userId: req.user.userId});
    next(err);
  }
});

// ---------------- UPDATE ----------------
router.put("/:id", validateTask, async (req, res, next) => {
    const {id} = req.params;
    const {title, completed} = req.body;

    try{
       const result = await pool.query('UPDATE tasks SET title=$1, completed=$2 WHERE id=$3 AND user_id=$4 RETURNING *', [title, completed, id, req.user.userId]);

       if (result.rows.length === 0) {
           logger.warn(`Unable to delete task: ${id}`);
           return res.status(404).json({ error: "Task not found" });
       }

       const updatedTask = result.rows[0];
       logger.info("Task updated", { task: updatedTask });
       res.json(updatedTask);
    } catch (err) {
        logger.error("Error updating", { error: err.message, userId: req.user.userId});
        next(err);
    }
});

// ---------------- DELETE ----------------
router.delete("/:id", async (req, res, next) => {
    const { id } = req.params;  
    try {
        const result = await pool.query("DELETE FROM tasks WHERE id = $1 AND user_id = $2 RETURNING *", [id, req.user.userId]);

        if (result.rows.length === 0) {
            logger.warn(`Unable to delete non-existent task: ${id}`);
        return res.status(404).json({ error: "Task not found" });
        }

        const deletedTask = result.rows[0];
        logger.info("Task deleted", { task: deletedTask });
        res.json(deletedTask);
    } catch (err) {
        logger.error("Error deleting task", {error : err.message, userId: req.user.userId});
        next(err);
  }
});

export default router;
