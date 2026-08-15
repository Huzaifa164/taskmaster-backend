import { Router } from "express";
import { loginUser, registerUser } from "../services/auth.service.js";
import { json } from "node:stream/consumers";

export const authRouter = Router();

authRouter.post("/register", async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // not writing service login here
        // service login - servicefile
        await registerUser(email, password);

        res.status(201).json({
            success: true,
            message: "Registration successful. Please logini to continue."
        });
    } catch (error) {
        next(error);
    }
});

authRouter.post("/login", async (req, res, next) => {
    try {
        const { email, password } = req.body;

        const { accessToken } = await loginUser(email, password);

        res.status(200).json({
            success: true,
            data: { accessToken }
        })

    } catch (err) {
        next(err);
    }
})