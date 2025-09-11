import dotenv from "dotenv/config";
import rateLimit from "express-rate-limit";
import express from "express";
import pool from "./db.js";
import userRouter from "./routes/users.js";
import taskRouter from "./routes/tasks.js";
import morgan from "morgan";
import logger from "./utils/logger.js";


const app = express();
const PORT =  process.env.PORT || 3000;

// Middleware to parse JSON bodies
app.use(express.json());

//logs
app.use(morgan("combined", {
  stream: {
    write: (message) => logger.info(message.trim())
  }
}));

//rate-limiter
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // max requests per IP
  message: { error: "Too many requests, please try again later" }
});

app.use(limiter);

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

