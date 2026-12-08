"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.coursesRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
exports.coursesRouter = (0, express_1.Router)();
exports.coursesRouter.get("/", async (_req, res) => {
    const courses = await prisma_1.prisma.course.findMany({ orderBy: { code: "asc" } });
    res.json(courses);
});
exports.coursesRouter.post("/", auth_1.requireAdmin, async (req, res) => {
    const { code, title, creditHours, department } = req.body;
    if (!code || !title || creditHours == null || !department) {
        return res.status(400).json({ error: "code, title, creditHours, and department are required" });
    }
    try {
        const course = await prisma_1.prisma.course.create({
            data: { code, title, creditHours: Number(creditHours), department },
        });
        res.status(201).json(course);
    }
    catch (err) {
        if (err.code === "P2002")
            return res.status(409).json({ error: "Course code already exists" });
        res.status(500).json({ error: "Failed to create course" });
    }
});
exports.coursesRouter.put("/:id", auth_1.requireAdmin, async (req, res) => {
    const { code, title, creditHours, department } = req.body;
    try {
        const course = await prisma_1.prisma.course.update({
            where: { id: Number(req.params.id) },
            data: { code, title, creditHours: creditHours != null ? Number(creditHours) : undefined, department },
        });
        res.json(course);
    }
    catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({ error: "Course not found" });
        res.status(500).json({ error: "Failed to update course" });
    }
});
exports.coursesRouter.delete("/:id", auth_1.requireAdmin, async (req, res) => {
    try {
        await prisma_1.prisma.course.delete({ where: { id: Number(req.params.id) } });
        res.status(204).end();
    }
    catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({ error: "Course not found" });
        res.status(500).json({ error: "Failed to delete course" });
    }
});
