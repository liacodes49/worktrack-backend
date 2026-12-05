
import "dotenv/config";
import bcrypt from "bcrypt";
import readline from "node:readline/promises";
import { stdin as input, stdout as output } from "node:process";
import prisma from "../src/config/db.js";

const rl = readline.createInterface({ input, output });

try {
    const email = (await rl.question("Admin email: ")).trim().toLowerCase();
    const employeeId = (await rl.question("Employee ID: ")).trim();
    const firstName = (await rl.question("First name: ")).trim();
    const lastName = (await rl.question("Last name: ")).trim();
    const password = await rl.question("Temporary password: ");

    if (!email || !employeeId || !firstName || !lastName || !password) {
        throw new Error("All fields are required.");
    }

    if (password.length < 12) {
        throw new Error("Use a password with at least 12 characters.");
    }

    const existingUser = await prisma.user.findFirst({
        where: {
            OR: [{ email }, { employeeId }]
        }
    });

    if (existingUser) {
        throw new Error("An account with this email or employee ID already exists.");
    }

    const hashedPassword = await bcrypt.hash(password, 12);

    const admin = await prisma.user.create({
        data: {
            email,
            employeeId,
            firstName,
            lastName,
            password: hashedPassword,
            role: "SUPER_ADMIN",
            status: "ACTIVE"
        }
    });

    console.log("\nAdmin account created successfully!");
    console.log("Email:", admin.email);
    console.log("Role:", admin.role);

} catch (error) {
    console.error("\nError:", error.message);
} finally {
    rl.close();
    await prisma.$disconnect();
}
