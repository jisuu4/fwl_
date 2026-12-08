"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.sectionsRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
exports.sectionsRouter = (0, express_1.Router)();
exports.sectionsRouter.get("/", async (req, res) => {
    const { termId } = req.query;
    const sections = await prisma_1.prisma.section.findMany({
        where: termId ? { termId: Number(termId) } : undefined,
        include: { course: true, term: true, assignments: { include: { faculty: true } } },
        orderBy: [{ course: { code: "asc" } }, { sectionNumber: "asc" }],
    });
    res.json(sections);
});
exports.sectionsRouter.post("/", auth_1.requireAdmin, async (req, res) => {
    const { sectionNumber, courseId, termId, capacity } = req.body;
    if (!sectionNumber || !courseId || !termId) {
        return res.status(400).json({ error: "sectionNumber, courseId, and termId are required" });
    }
    try {
        const section = await prisma_1.prisma.section.create({
            data: {
                sectionNumber,
                courseId: Number(courseId),
                termId: Number(termId),
                capacity: capacity != null ? Number(capacity) : null,
            },
            include: { course: true, term: true },
        });
        res.status(201).json(section);
    }
    catch (err) {
        if (err.code === "P2002")
            return res.status(409).json({ error: "That section number already exists for this course and term" });
        res.status(500).json({ error: "Failed to create section" });
    }
});
exports.sectionsRouter.delete("/:id", auth_1.requireAdmin, async (req, res) => {
    try {
        await prisma_1.prisma.section.delete({ where: { id: Number(req.params.id) } });
        res.status(204).end();
    }
    catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({ error: "Section not found" });
        res.status(500).json({ error: "Failed to delete section" });
    }
});
