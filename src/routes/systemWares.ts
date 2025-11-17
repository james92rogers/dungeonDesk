// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a System Ware
router.post("/", checkAuth, async (req: any, res) => {
  try {
    const { name, baseCost, image, description } = req.body;
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    if (!name) return res.status(400).json({ error: "Name is required" });
    if (baseCost === undefined || baseCost === null)
      return res.status(400).json({ error: "Base Cost is required" });

    const systemWare = await prisma.systemWares.create({
      data: {
        name,
        baseCost,
        image,
        description,
      },
    });

    res.status(201).json(systemWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all System Wares
router.get("/", async (req, res) => {
  try {
    const systemWares = await prisma.systemWares.findMany({});
    res.json(systemWares);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single System Ware
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const systemWare = await prisma.systemWares.findUnique({
      where: { id },
    });

    if (!systemWare)
      return res.status(404).json({ error: "System Ware not found" });

    res.json(systemWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update System Ware
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { name, baseCost, image, description } = req.body;
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const systemWare = await prisma.systemWares.findUnique({
      where: { id },
    });

    if (!systemWare)
      return res.status(404).json({ error: "System Ware not found" });

    // Update basic fields
    const updatedSystemWare = await prisma.systemWares.update({
      where: { id },
      data: {
        name,
        baseCost,
        image,
        description,
      },
    });

    res.json(updatedSystemWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete System Ware
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const systemWare = await prisma.systemWares.findUnique({
      where: { id },
    });

    if (!systemWare)
      return res.status(404).json({ error: "System Ware not found" });

    await prisma.systemWares.delete({ where: { id } });
    res.json({ message: "System Wares deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
