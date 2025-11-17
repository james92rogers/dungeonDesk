// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

const locationTypes = [
  "town",
  "city",
  "village",
  "country",
  "dungeon",
  "shop",
  "keep",
  "fortress",
  "castle",
] as const;

// Create a POI
router.post("/:id", checkAuth, async (req: any, res) => {
  try {
    const { name, description, image, map, type, parentLocationId } = req.body;
    const campaignId = Number(req.params.id);
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    if (!campaignId)
      return res.status(404).json({ error: "Campaign not found" });
    if (!name) return res.status(400).json({ error: "Name is required" });
    if (!type) return res.status(400).json({ error: "Type is required" });
    if (!locationTypes.includes(type))
      return res.status(400).json({ error: "Invalid Type" });

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }
    if (campaign.owner_user_id !== userId) {
      return res.status(403).json({ error: "Forbidden: not your campaign" });
    }

    if (parentLocationId) {
      const parent = await prisma.location.findUnique({
        where: { id: parentLocationId },
      });
      if (!parent) {
        return res
          .status(400)
          .json({ error: "Parent location does not exist" });
      }
      if (parent.campaign_id !== campaignId) {
        return res
          .status(400)
          .json({ error: "Parent must belong to the same campaign" });
      }
    }

    const poi = await prisma.pointOfInterest.create({
      data: {
        name,
        description,
        image,
        map,
        type,
        location_id: parentLocationId,
        campaign_id: campaignId,
      },
    });

    res.status(201).json(poi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all POI's
router.get("/", async (req, res) => {
  try {
    const pois = await prisma.pointOfInterest.findMany({
      include: {
        campaign: true,
        location: true,
        npcs: true,
        shopListings: true,
      },
    });
    res.json(pois);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single POI
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const poi = await prisma.pointOfInterest.findUnique({
      where: { id },
      include: {
        campaign: true,
        location: true,
        npcs: true,
        shopListings: true,
      },
    });

    if (!poi)
      return res.status(404).json({ error: "Point of Interest not found" });

    res.json(poi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single campaigns pois
router.get("/campaign/:campaignId", async (req, res) => {
  try {
    const campaignId = Number(req.params.campaignId);
    if (!campaignId)
      return res.status(404).json({ error: "Campaign not found" });
    const pois = await prisma.pointOfInterest.findMany({
      where: { campaign_id: campaignId },
      include: {
        campaign: true,
        location: true,
        npcs: true,
        shopListings: true,
      },
    });
    res.json(pois);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update POI
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { name, description, image, map, type, locationId } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const poi = await prisma.pointOfInterest.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!poi)
      return res.status(404).json({ error: "Point of Interest not found" });
    if (poi.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Ensure the parent location belongs to the same campaign
    if (locationId) {
      const parent = await prisma.location.findUnique({
        where: { id: locationId },
      });
      if (!parent)
        return res.status(400).json({ error: "Parent location not found" });
      if (parent.campaign_id !== poi.campaign_id) {
        return res
          .status(400)
          .json({ error: "Parent location must belong to the same campaign" });
      }
    }

    if (type && !locationTypes.includes(type))
      return res.status(400).json({ error: "Invalid Type" });

    // Update basic fields
    const updatedPoi = await prisma.pointOfInterest.update({
      where: { id },
      data: {
        name,
        description,
        image,
        map,
        type,
        location_id: locationId,
      },
    });

    res.json(updatedPoi);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete POI
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const poi = await prisma.pointOfInterest.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!poi)
      return res.status(404).json({ error: "Point of Interest not found" });
    if (poi.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.pointOfInterest.delete({ where: { id } });
    res.json({ message: "Point of Interest deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
