// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a player character
router.post("/", checkAuth, async (req: any, res) => {
  try {
    const { name, image, role } = req.body;
    const ownerId = req.user.id;

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    if (!name) return res.status(400).json({ error: "Name is required" });

    const character = await prisma.playerCharacter.create({
      data: {
        name,
        image,
        role,
        user_id: ownerId,
      },
    });

    res.status(201).json(character);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all player characters
router.get("/", async (req, res) => {
  try {
    const characters = await prisma.playerCharacter.findMany({
      include: {
        user: true,
        campaignMemberships: {
          include: {
            campaign: true,
          },
        },
      },
    });
    res.json(characters);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single player character
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const character = await prisma.playerCharacter.findUnique({
      where: { id },
      include: {
        user: true,
        campaignMemberships: {
          include: {
            campaign: true,
          },
        },
      },
    });

    if (!character) return res.status(404).json({ error: "Character not found" });

    res.json(character);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


// Update character
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { name, image, role, addToCampaigns, removeFromCampaigns } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const character = await prisma.playerCharacter.findUnique({ where: { id } });
    if (!character) return res.status(404).json({ error: "Character not found" });
    if (character.user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Update basic fields
    const updatedCharacter = await prisma.playerCharacter.update({
      where: { id },
      data: {
        name,
        image,
        role,
      },
    });

    // Add new player characters to campaign
    if (addToCampaigns && addToCampaigns.length > 0) {
      await prisma.campaignPlayerCharacter.createMany({
        data: addToCampaigns.map((cId: number) => ({
          campaign_id: cId,
          playerCharacter_id: id,
        })),
        skipDuplicates: true, // avoid errors if a character is already in the campaign
      });
    }

    // Remove player characters from campaign
    if (removeFromCampaigns && removeFromCampaigns.length > 0) {
      await prisma.campaignPlayerCharacter.deleteMany({
        where: {
          campaign_id: { in: removeFromCampaigns },
          playerCharacter_id: id,
        },
      });
    }

    // Fetch updated campaign with related characters
    const playersCampaigns = await prisma.playerCharacter.findUnique({
      where: { id },
      include: {
        campaignMemberships: {
          include: { campaign: true },
        },
      },
    });

    res.json(playersCampaigns);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete player character
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const character = await prisma.playerCharacter.findUnique({ where: { id } });
    if (!character) return res.status(404).json({ error: "Character not found" });
    if (character.user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.playerCharacter.delete({ where: { id } });
    res.json({ message: "Player Character deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
