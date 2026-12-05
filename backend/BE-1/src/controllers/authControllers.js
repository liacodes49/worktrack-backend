
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import crypto from "crypto";
import prisma from "../config/db.js";

const createAccessToken = (user) => {
    return jwt.sign(
        {
            userId: user.id,
            role: user.role
        },
        process.env.JWT_SECRET,
        { expiresIn: "15m" }
    );
};

const createRefreshToken = () => {
    return crypto.randomBytes(64).toString("hex");
};

// LOGIN
export const loginUser = async (req, res) => {
    try {
        const { email, password } = req.body;

        if (!email || !password) {
            return res.status(400).json({
                success: false,
                message: "Email and password are required."
            });
        }

        const user = await prisma.user.findUnique({
            where: { email: email.toLowerCase().trim() }
        });

        if (!user || !(await bcrypt.compare(password, user.password))) {
            return res.status(401).json({
                success: false,
                message: "Invalid email or password."
            });
        }

        if (user.status !== "ACTIVE") {
            return res.status(403).json({
                success: false,
                message: "Your account is not active."
            });
        }

        const accessToken = createAccessToken(user);
        const refreshToken = createRefreshToken();
        const refreshTokenHash = await bcrypt.hash(refreshToken, 12);

        await prisma.user.update({
            where: { id: user.id },
            data: { refreshTokenHash }
        });

        return res.status(200).json({
            success: true,
            message: "Login successful.",
            accessToken,
            refreshToken,
            user: {
                id: user.id,
                employeeId: user.employeeId,
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                role: user.role,
                departmentId: user.departmentId
            }
        });
    } catch (error) {
        console.error("Login error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to log in."
        });
    }
};

// REFRESH ACCESS TOKEN
export const refreshAccessToken = async (req, res) => {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            return res.status(400).json({
                success: false,
                message: "Refresh token is required."
            });
        }

        // Find the account by comparing the submitted token
        // against stored hashes. Refresh tokens are random and unguessable.
        const users = await prisma.user.findMany({
            where: {
                refreshTokenHash: { not: null },
                status: "ACTIVE"
            },
            select: {
                id: true,
                role: true,
                refreshTokenHash: true
            }
        });

        let matchedUser = null;

        for (const user of users) {
            if (await bcrypt.compare(refreshToken, user.refreshTokenHash)) {
                matchedUser = user;
                break;
            }
        }

        if (!matchedUser) {
            return res.status(401).json({
                success: false,
                message: "Invalid or expired refresh token."
            });
        }

        const newRefreshToken = createRefreshToken();
        const newRefreshTokenHash = await bcrypt.hash(newRefreshToken, 12);

        await prisma.user.update({
            where: { id: matchedUser.id },
            data: { refreshTokenHash: newRefreshTokenHash }
        });

        const accessToken = createAccessToken(matchedUser);

        return res.status(200).json({
            success: true,
            accessToken,
            refreshToken: newRefreshToken
        });
    } catch (error) {
        console.error("Token refresh error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to refresh token."
        });
    }
};

// LOGOUT
export const logoutUser = async (req, res) => {
    try {
        await prisma.user.update({
            where: { id: req.user.userId },
            data: { refreshTokenHash: null }
        });

        return res.status(200).json({
            success: true,
            message: "Logout successful."
        });
    } catch (error) {
        console.error("Logout error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to log out."
        });
    }
};
