import express from "express";
import pool from "./db.js";
import userRouter from "./routes/users.js";
import taskRouter from "./routes/tasks.js";
import logger from "./utils/logger.js";

const app = express();
const PORT =  process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

// Mount routers
app.use("/users", userRouter);
app.use("/tasks", taskRouter);

// Test route (optional)
app.get("/", (req, res) => {
  res.send("Hello from Todo!");
});

// Example DB test route (optional)
app.get("/todos", async (req, res, next) => {
  try {
    const result = await pool.query("SELECT NOW()");
    res.json(result.rows);
  } catch (err) {
        next(err); // pass errors to centralized handler
  }
});

// Centralized Error Handler
app.use((err, req, res, next) => {
  logger.error("Unexpected error", { message: err.message, stack: err.stack });
  res.status(500).json({ error: "Internal Server Error" });
});

// Start the server
app.listen(PORT, () => {
  logger.info(`Server is listening on port ${PORT}`);
});

