"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.termsRouter = void 0;
const express_1 = require("express");
const prisma_1 = require("../lib/prisma");
const auth_1 = require("../middleware/auth");
exports.termsRouter = (0, express_1.Router)();
exports.termsRouter.get("/", async (_req, res) => {
    const terms = await prisma_1.prisma.term.findMany({ orderBy: { startDate: "desc" } });
    res.json(terms);
});
exports.termsRouter.post("/", auth_1.requireAdmin, async (req, res) => {
    const { name, startDate, endDate } = req.body;
    if (!name || !startDate || !endDate) {
        return res.status(400).json({ error: "name, startDate, and endDate are required" });
    }
    try {
        const term = await prisma_1.prisma.term.create({
            data: { name, startDate: new Date(startDate), endDate: new Date(endDate) },
        });
        res.status(201).json(term);
    }
    catch (err) {
        if (err.code === "P2002")
            return res.status(409).json({ error: "Term name already exists" });
        res.status(500).json({ error: "Failed to create term" });
    }
});
exports.termsRouter.delete("/:id", auth_1.requireAdmin, async (req, res) => {
    try {
        await prisma_1.prisma.term.delete({ where: { id: Number(req.params.id) } });
        res.status(204).end();
    }
    catch (err) {
        if (err.code === "P2025")
            return res.status(404).json({ error: "Term not found" });
        res.status(500).json({ error: "Failed to delete term" });
    }
});
