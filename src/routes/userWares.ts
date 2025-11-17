// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a User Ware
router.post("/", checkAuth, async (req: any, res) => {
  try {
    const { name, baseCost, image, description, systemWaresId } = req.body;
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    let wareData: any = {
      userId,
      systemWaresId: systemWaresId ? Number(systemWaresId) : null,
    };

    // If it's based on a SystemWare, copy its properties
    if (systemWaresId) {
      const systemWare = await prisma.systemWares.findUnique({
        where: { id: Number(systemWaresId) },
      });

      if (!systemWare) {
        return res.status(404).json({ error: "SystemWare not found" });
      }

      wareData = {
        ...wareData,
        name: systemWare.name,
        baseCost: systemWare.baseCost,
        image: systemWare.image,
        description: systemWare.description,
      };
    } else {
      // Otherwise use user-provided data
      if (!name) return res.status(400).json({ error: "Name is required" });

      wareData = {
        ...wareData,
        name,
        baseCost,
        image,
        description,
      };
    }

    const newWare = await prisma.userWares.create({ data: wareData });
    res.status(201).json(newWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all user wares (owned by the logged-in user)
router.get("/", checkAuth, async (req: any, res) => {
  try {
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const userWares = await prisma.userWares.findMany({
      where: { userId },
      include: {
        systemWares: true,
        campaignWares: true,
      },
    });

    res.json(userWares);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single User Ware
router.get("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const userWare = await prisma.userWares.findUnique({
      where: { id },
    });

    if (userWare.userId !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    if (!userWare)
      return res.status(404).json({ error: "User Ware not found" });

    res.json(userWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update User Ware
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { name, baseCost, image, description } = req.body;
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const userWare = await prisma.userWares.findUnique({
      where: { id },
    });

    if (!userWare)
      return res.status(404).json({ error: "User Ware not found" });

    if (userWare.userId !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Update basic fields
    const updatedUserWare = await prisma.userWares.update({
      where: { id },
      data: {
        name,
        baseCost,
        image,
        description,
      },
    });

    res.json(updatedUserWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete User Ware
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const userWare = await prisma.userWares.findUnique({
      where: { id },
    });

    if (!userWare)
      return res.status(404).json({ error: "User Ware not found" });

    if (userWare.userId !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.userWares.delete({ where: { id } });
    res.json({ message: "User Wares deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
