"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.facultyRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
exports.facultyRouter = (0, express_1.Router)();
exports.facultyRouter.get("/", async (_req, res) => {
    const faculty = await prisma_1.prisma.faculty.findMany({ orderBy: { name: "asc" } });
    res.json(faculty);
});
exports.facultyRouter.get("/:id", async (req, res) => {
    const faculty = await prisma_1.prisma.faculty.findUnique({
        where: { id: Number(req.params.id) },
        include: { assignments: { include: { section: { include: { course: true, term: true } } } } },
    });
    if (!faculty)
        return res.status(404).json({ error: "Faculty not found" });
    res.json(faculty);
});
exports.facultyRouter.post("/", auth_1.requireAdmin, async (req, res) => {
    const { name, email, department, employmentType, maxLoad } = req.body;
    if (!name || !email || !department || !employmentType || maxLoad == null) {
        return res.status(400).json({ error: "name, email, department, employmentType, and maxLoad are required" });
    }
    try {
        const faculty = await prisma_1.prisma.faculty.create({
            data: { name, email, department, employmentType, maxLoad: Number(maxLoad) },
        });
        res.status(201).json(faculty);
    }
    catch (err) {
        if (err.code === "P2002")
            return res.status(409).json({ error: "Email already in use" });
        res.status(500).json({ error: "Failed to create faculty" });
    }
});
exports.facultyRouter.put("/:id", auth_1.requireAdmin, async (req, res) => {
    const { name, email, department, employmentType, maxLoad } = req.body;
    try {
        const faculty = await prisma_1.prisma.faculty.update({
            where: { id: Number(req.params.id) },
            data: { name, email, department, employmentType, maxLoad: maxLoad != null ? Number(maxLoad) : undefined },
        });
        res.json(faculty);
    }
    catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({ error: "Faculty not found" });
        res.status(500).json({ error: "Failed to update faculty" });
    }
});
exports.facultyRouter.delete("/:id", auth_1.requireAdmin, async (req, res) => {
    try {
        await prisma_1.prisma.faculty.delete({ where: { id: Number(req.params.id) } });
        res.status(204).end();
    }
    catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({ error: "Faculty not found" });
        res.status(500).json({ error: "Failed to delete faculty" });
    }
});
