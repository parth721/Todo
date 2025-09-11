import Joi from "joi";
import logger from "../utils/logger.js";

const taskSchema = Joi.object({
  title: Joi.string().min(3).max(100).required(),
  completed: Joi.boolean().optional()
});

export function validateTask(req, res, next) {
  const { error } = taskSchema.validate(req.body);
  if (error) {
    logger.warn(`Validation failed: ${error.details[0].message}`);
    return res.status(400).json({ error: error.details[0].message });
  }
  next();
}