import bcrypt from "bcryptjs";
import AppConstants from "../constants/AppConstants.js";
import { AppError } from "../errors/AppError.js";
import { createUser, findUserByEmail } from "../repositories/user.repository.js";

export async function registerUser(
    email: string,
    password: string
): Promise<void> {
    if (!email || !password) {
        throw new AppError(400, "Email and password are required.");
    }

    if (password.length < AppConstants.PASSWORD_LENGTH) {
        throw new AppError(400, `Password must be at least ${AppConstants.PASSWORD_LENGTH} characters long.`);
    }

    const normalizeEmail = email.toLowerCase().trim();

    // find the user if its alreadt present in db or not
    // if yes then we will not allow to register with same email again.
    const existingUser = await findUserByEmail(normalizeEmail);

    if (existingUser) {
        throw new AppError(409, "Email already present.");
    }

    const passwordHash = await bcrypt.hash(password, AppConstants.PASSWORD_SALT);

    await createUser(normalizeEmail, passwordHash); 
}