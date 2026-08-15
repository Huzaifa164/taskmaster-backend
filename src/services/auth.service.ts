import bcrypt from "bcryptjs";
import AppConstants from "../constants/AppConstants.js";
import { AppError } from "../errors/AppError.js";
import { createUser, findUserByEmail, findUserByEmailWithPassword } from "../repositories/user.repository.js";
import { signAccessToken } from "../lib/jwt.js";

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

export async function loginUser(
    email: string,
    password: string
): Promise<{ accessToken: string }> {
    if (!email || !password) {
        throw new AppError(400, "Email and password are required.");
    }

    const normalizeEmail = email.toLowerCase().trim();
    const user = await findUserByEmailWithPassword(normalizeEmail);

    if (!user?.password_hash) {
        throw new AppError(401, "Invalid email or password.");
    }

    const isPasswordValid = await bcrypt.compare(password, user.password_hash);

    if (!isPasswordValid) {
        throw new AppError(401, "Invalid email or password.");
    }

    const accessToken = signAccessToken({
        userId: user.id,
        email: user.email,
        role: user.role
    });

    return { accessToken };
}