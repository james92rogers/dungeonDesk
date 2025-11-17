// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a lore
router.post("/:id", checkAuth, async (req: any, res) => {
  try {
    const { title, content } = req.body;
    const campaignId = Number(req.params.id);
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    if (!campaignId) return res.status(404).json({ error: "Campaign not found" });
    if (!title) return res.status(400).json({ error: "Title is required" });
    if (!content) return res.status(400).json({ error: "Content is required" });

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }
    if (campaign.owner_user_id !== userId) {
      return res.status(403).json({ error: "Forbidden: not your campaign" });
    }

    const lore = await prisma.lore.create({
      data: {
        title,
        content,
        campaign_id: campaignId,
      },
    });

    res.status(201).json(lore);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all lore
router.get("/", async (req, res) => {
  try {
    const lores = await prisma.lore.findMany({
      include: {
        campaign: true
      },
    });
    res.json(lores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single lore
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const lore = await prisma.lore.findUnique({
      where: { id },
      include: {
        campaign: true
      },
    });

    if (!lore) return res.status(404).json({ error: "Lore not found" });

    res.json(lore);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single campaigns lore
router.get("/campaign/:campaignId", async (req, res) => {
  try {
    const campaignId = Number(req.params.campaignId);
    if (!campaignId) return res.status(404).json({ error: "Campaign not found" });
    const lores = await prisma.lore.findMany({
      where: {campaign_id: campaignId},
      include: {
        campaign: true
      },
    });
    res.json(lores);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});


// Update lore
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { title, content, campaign_id } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const lore = await prisma.lore.findUnique({ where: { id }, include: { campaign: true } });
    if (!lore) return res.status(404).json({ error: "Lore not found" });
    if (lore.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Update basic fields
    const updatedLore = await prisma.lore.update({
      where: { id },
      data: {
        title,
        content,
        campaign_id
      },
    });

    res.json(updatedLore);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Duplicate lore to another campaign
router.post("/:id/duplicate", checkAuth, async (req: any, res) => {
  try {
    const loreId = Number(req.params.id);
    const targetCampaignId = Number(req.body.targetCampaignId);
    const userId = req.user.id;

    if (!targetCampaignId) {
      return res.status(400).json({ error: "Target campaign ID is required" });
    }

    // Find the original lore
    const lore = await prisma.lore.findUnique({
      where: { id: loreId },
      include: { campaign: true }
    });
    if (!lore) return res.status(404).json({ error: "Lore not found" });
    if (lore.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Check that the target campaign exists and is owned by the same user
    const targetCampaign = await prisma.campaign.findUnique({
      where: { id: targetCampaignId },
    });
    if (!targetCampaign)
      return res.status(404).json({ error: "Target campaign not found" });
    if (targetCampaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized: not the owner of the target campaign" });

    // Duplicate the lore in another campaign
    const newLore = await prisma.lore.create({
      data: {
        title: lore.title,
        content: lore.content,
        campaign_id: targetCampaignId,
      },
    });

    res.status(201).json(newLore);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete lore
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const lore = await prisma.lore.findUnique({ where: { id }, include: { campaign: true } });
    if (!lore) return res.status(404).json({ error: "Lore not found" });
    if (lore.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.lore.delete({ where: { id } });
    res.json({ message: "Lore deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
