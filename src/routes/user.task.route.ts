import { Router } from "express";
import { authenticate } from "../middlewares/auth.middleware.js";
import { createUserTask } from "../services/user.task.service.js";

export const userTaskRouter = Router();

userTaskRouter.use(authenticate);

// all the routes below are protected

userTaskRouter.post("/", async (req, res, next) => {
    try {
        const task = await createUserTask(req.user!.userId, req.body.title);

        res.status(200).json({
            success: true,
            data: {
                task
            }
        })
    } catch (error) {
        next(error);
    }
});