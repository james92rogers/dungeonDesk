// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a campaign
router.post("/", checkAuth, async (req: any, res) => {
  try {
    const { name, description, map, coverImage } = req.body;
    const ownerId = req.user.id;

    if (!req.user?.id) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    if (!name) return res.status(400).json({ error: "Name is required" });

    const campaign = await prisma.campaign.create({
      data: {
        name,
        description,
        map,
        coverImage,
        owner_user_id: ownerId,
      },
    });

    res.status(201).json(campaign);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all campaigns
router.get("/", async (req, res) => {
  try {
    const campaigns = await prisma.campaign.findMany({
      include: {
        owner: true,
        campaignCharacters: {
          include: {
            playerCharacter: true,
          },
        },
        loreEntries: true,
        locations: true,
        npcs: true,
        pointsOfInterest: true,
        campaignWares: true,
        shopListings: true,
      },
    });
    res.json(campaigns);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single campaign
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const campaign = await prisma.campaign.findUnique({
      where: { id },
      include: {
        owner: true,
        campaignCharacters: {
          include: {
            playerCharacter: true,
          },
        },
        loreEntries: true,
        locations: true,
        npcs: true,
        pointsOfInterest: true,
        campaignWares: true,
        shopListings: true,
      },
    });

    if (!campaign) return res.status(404).json({ error: "Campaign not found" });

    res.json(campaign);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update campaign
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      description,
      map,
      coverImage,
      addPlayerCharacterIds,
      removePlayerCharacterIds,
    } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const campaign = await prisma.campaign.findUnique({ where: { id } });
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    if (campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Update basic fields
    const updatedCampaign = await prisma.campaign.update({
      where: { id },
      data: {
        name,
        description,
        map,
        coverImage,
      },
    });

    // Add new player characters to campaign
    if (addPlayerCharacterIds && addPlayerCharacterIds.length > 0) {
      await prisma.campaignPlayerCharacter.createMany({
        data: addPlayerCharacterIds.map((pcId: number) => ({
          campaign_id: id,
          playerCharacter_id: pcId,
        })),
        skipDuplicates: true, // avoid errors if a character is already in the campaign
      });
    }

    // Remove player characters from campaign
    if (removePlayerCharacterIds && removePlayerCharacterIds.length > 0) {
      await prisma.campaignPlayerCharacter.deleteMany({
        where: {
          campaign_id: id,
          playerCharacter_id: { in: removePlayerCharacterIds },
        },
      });
    }

    // Fetch updated campaign with related characters
    const campaignWithPlayers = await prisma.campaign.findUnique({
      where: { id },
      include: {
        campaignCharacters: {
          include: { playerCharacter: true },
        },
      },
    });

    res.json(campaignWithPlayers);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete campaign
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const campaign = await prisma.campaign.findUnique({ where: { id } });
    if (!campaign) return res.status(404).json({ error: "Campaign not found" });
    if (campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.campaign.delete({ where: { id } });
    res.json({ message: "Campaign deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
