
import bcrypt from "bcrypt";
import prisma from "../config/db.js";

// CREATE EMPLOYEE
export const createUser = async (req, res) => {
    try {
        const {
            employeeId,
            firstName,
            lastName,
            email,
            password,
            role,
            departmentId
        } = req.body;

        if (!employeeId || !firstName || !lastName || !email || !password) {
            return res.status(400).json({
                success: false,
                message: "Required fields are missing."
            });
        }

        if (password.length < 12) {
            return res.status(400).json({
                success: false,
                message: "Password must contain at least 12 characters."
            });
        }

        const normalizedEmail = email.trim().toLowerCase();

        const existingUser = await prisma.user.findFirst({
            where: {
                OR: [
                    { email: normalizedEmail },
                    { employeeId: employeeId.trim() }
                ]
            }
        });

        if (existingUser) {
            return res.status(409).json({
                success: false,
                message: "Email or employee ID already exists."
            });
        }

        if (departmentId) {
            const department = await prisma.department.findUnique({
                where: { id: departmentId }
            });

            if (!department) {
                return res.status(404).json({
                    success: false,
                    message: "Department not found."
                });
            }
        }

        const validRoles = [
            "ADMIN",
            "MANAGER",
            "TEAM_LEAD",
            "INTERN",
            "EMPLOYEE"
        ];

        const selectedRole = role || "INTERN";

        if (!validRoles.includes(selectedRole)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role."
            });
        }

        const hashedPassword = await bcrypt.hash(password, 12);

        const user = await prisma.user.create({
            data: {
                employeeId: employeeId.trim(),
                firstName: firstName.trim(),
                lastName: lastName.trim(),
                email: normalizedEmail,
                password: hashedPassword,
                role: selectedRole,
                departmentId: departmentId || null
            },
            select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                status: true,
                departmentId: true,
                createdAt: true
            }
        });

        return res.status(201).json({
            success: true,
            message: "Employee created successfully.",
            user
        });

    } catch (error) {
        console.error("Create user error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to create employee."
        });
    }
};

// GET ALL USERS
export const getUsers = async (req, res) => {
    try {
        const users = await prisma.user.findMany({
            select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                status: true,
                departmentId: true,
                createdAt: true,
                department: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            },
            orderBy: {
                createdAt: "desc"
            }
        });

        return res.status(200).json({
            success: true,
            count: users.length,
            users
        });

    } catch (error) {
        console.error("Get users error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve employees."
        });
    }
};

// GET SINGLE USER
export const getUserById = async (req, res) => {
    try {
        const { id } = req.params;

        const user = await prisma.user.findUnique({
            where: { id },
            select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                status: true,
                departmentId: true,
                createdAt: true,
                updatedAt: true,
                department: {
                    select: {
                        id: true,
                        name: true
                    }
                }
            }
        });

        if (!user) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        return res.status(200).json({
            success: true,
            user
        });

    } catch (error) {
        console.error("Get user error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to retrieve employee."
        });
    }
};

// UPDATE USER
export const updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const {
            employeeId,
            firstName,
            lastName,
            email,
            role,
            departmentId
        } = req.body;

        const existingUser = await prisma.user.findUnique({
            where: { id }
        });

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        if (departmentId) {
            const department = await prisma.department.findUnique({
                where: { id: departmentId }
            });

            if (!department) {
                return res.status(404).json({
                    success: false,
                    message: "Department not found."
                });
            }
        }

        const validRoles = [
            "ADMIN",
            "MANAGER",
            "TEAM_LEAD",
            "INTERN",
            "EMPLOYEE"
        ];

        if (role && !validRoles.includes(role)) {
            return res.status(400).json({
                success: false,
                message: "Invalid user role."
            });
        }

        const normalizedEmail = email?.trim().toLowerCase();

        if (normalizedEmail || employeeId) {
            const duplicate = await prisma.user.findFirst({
                where: {
                    id: { not: id },
                    OR: [
                        ...(normalizedEmail ? [{ email: normalizedEmail }] : []),
                        ...(employeeId ? [{ employeeId: employeeId.trim() }] : [])
                    ]
                }
            });

            if (duplicate) {
                return res.status(409).json({
                    success: false,
                    message: "Email or employee ID already belongs to another user."
                });
            }
        }

        const updatedUser = await prisma.user.update({
            where: { id },
            data: {
                ...(employeeId !== undefined && { employeeId: employeeId.trim() }),
                ...(firstName !== undefined && { firstName: firstName.trim() }),
                ...(lastName !== undefined && { lastName: lastName.trim() }),
                ...(normalizedEmail !== undefined && { email: normalizedEmail }),
                ...(role !== undefined && { role }),
                ...(departmentId !== undefined && { departmentId })
            },
            select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                status: true,
                departmentId: true,
                updatedAt: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Employee updated successfully.",
            user: updatedUser
        });

    } catch (error) {
        console.error("Update user error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to update employee."
        });
    }
};

// DEACTIVATE USER
export const deactivateUser = async (req, res) => {
    try {
        const { id } = req.params;

        const existingUser = await prisma.user.findUnique({
            where: { id }
        });

        if (!existingUser) {
            return res.status(404).json({
                success: false,
                message: "Employee not found."
            });
        }

        if (existingUser.id === req.user.userId) {
            return res.status(400).json({
                success: false,
                message: "You cannot deactivate your own account."
            });
        }

        const user = await prisma.user.update({
            where: { id },
            data: {
                status: "INACTIVE",
                refreshTokenHash: null
            },
            select: {
                id: true,
                employeeId: true,
                firstName: true,
                lastName: true,
                email: true,
                role: true,
                status: true
            }
        });

        return res.status(200).json({
            success: true,
            message: "Employee deactivated successfully.",
            user
        });

    } catch (error) {
        console.error("Deactivate user error:", error);
        return res.status(500).json({
            success: false,
            message: "Unable to deactivate employee."
        });
    }
};
