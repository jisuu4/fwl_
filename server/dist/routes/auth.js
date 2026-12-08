"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRouter = void 0;
const express_1 = require("express");
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
exports.authRouter = (0, express_1.Router)();
function toAuthUser(user) {
    return { id: user.id, name: user.name, email: user.email, role: user.role };
}
exports.authRouter.post("/register", async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
        return res.status(400).json({ error: "name, email, and password are required" });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: "Password must be at least 8 characters" });
    }
    const normalizedRole = role === "admin" ? "admin" : "user";
    const existing = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (existing)
        return res.status(409).json({ error: "An account with that email already exists" });
    const passwordHash = await bcryptjs_1.default.hash(password, 10);
    const user = await prisma_1.prisma.user.create({
        data: { name, email, passwordHash, role: normalizedRole },
    });
    const authUser = toAuthUser(user);
    res.status(201).json({ token: (0, auth_1.signToken)(authUser), user: authUser });
});
exports.authRouter.post("/login", async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password)
        return res.status(400).json({ error: "email and password are required" });
    const user = await prisma_1.prisma.user.findUnique({ where: { email } });
    if (!user)
        return res.status(401).json({ error: "Invalid email or password" });
    const valid = await bcryptjs_1.default.compare(password, user.passwordHash);
    if (!valid)
        return res.status(401).json({ error: "Invalid email or password" });
    const authUser = toAuthUser(user);
    res.json({ token: (0, auth_1.signToken)(authUser), user: authUser });
});
exports.authRouter.get("/me", auth_1.requireAuth, async (req, res) => {
    res.json({ user: req.user });
});
