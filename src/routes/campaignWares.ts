// src/routes/campaignWares.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a Campaign Ware
router.post("/:id", checkAuth, async (req: any, res) => {
  try {
    const { name, baseCost, image, description, systemWaresId, userWaresId } =
      req.body;
    const userId = req.user.id;
    const campaignId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    if (campaign.owner_user_id !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    let wareData: any = {
      campaignId,
      userWaresId: userWaresId ? Number(userWaresId) : null,
      systemWaresId: systemWaresId ? Number(systemWaresId) : null,
    };

    let sourceWare = null;

    if (userWaresId || systemWaresId) {
      const model = userWaresId ? prisma.userWares : prisma.systemWares;
      const wareId = Number(userWaresId || systemWaresId);
      sourceWare = await model.findUnique({ where: { id: wareId } });

      if (!sourceWare)
        return res.status(404).json({
          error: `${userWaresId ? "UserWare" : "SystemWare"} not found`,
        });
    }

    // Copy properties from whichever source exists, or from the request
    wareData = {
      ...wareData,
      name: sourceWare?.name ?? name,
      baseCost: sourceWare?.baseCost ?? baseCost,
      image: sourceWare?.image ?? image,
      description: sourceWare?.description ?? description,
    };

    // Final validation
    if (!wareData.name)
      return res.status(400).json({ error: "Name is required" });

    const newWare = await prisma.campaignWares.create({ data: wareData });
    res.status(201).json(newWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all campaign wares for a campaign
router.get("/campaign/:id", checkAuth, async (req: any, res) => {
  try {
    const userId = req.user.id;
    const campaignId = Number(req.params.id);

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }

    if (campaign.owner_user_id !== userId) {
      return res.status(403).json({ error: "Forbidden" });
    }

    const campaignWares = await prisma.campaignWares.findMany({
      where: { campaignId },
      include: {
        shopListings: true,
      },
    });

    res.json(campaignWares);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single Campaign Ware
router.get("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const campaignWare = await prisma.campaignWares.findUnique({
      where: { id },
      include: {
        campaign: true,
      },
    });

    if (!campaignWare)
      return res.status(404).json({ error: "Campaign Ware not found" });

    if (campaignWare.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    res.json(campaignWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update Campaign Ware
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { name, baseCost, image, description } = req.body;
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const campaignWare = await prisma.campaignWares.findUnique({
      where: { id },
      include: {
        campaign: true,
      },
    });

    if (!campaignWare)
      return res.status(404).json({ error: "Campaign Ware not found" });

    if (campaignWare.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Update basic fields
    const updatedCampaignWare = await prisma.campaignWares.update({
      where: { id },
      data: {
        name,
        baseCost,
        image,
        description,
      },
    });

    res.json(updatedCampaignWare);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete Campaign Ware
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    const campaignWare = await prisma.campaignWares.findUnique({
      where: { id },
      include: {
        campaign: true,
      },
    });

    if (!campaignWare)
      return res.status(404).json({ error: "Campaign Ware not found" });

    if (campaignWare.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.campaignWares.delete({ where: { id } });
    res.json({ message: "Campaign Ware deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
