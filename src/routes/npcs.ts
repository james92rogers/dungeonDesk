// src/routes/campaigns.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create an NPC
router.post("/:id", checkAuth, async (req: any, res) => {
  try {
    const { name, bio, role, image, locationId, poiId } = req.body;
    const campaignId = Number(req.params.id);
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }

    if (!campaignId)
      return res.status(404).json({ error: "Campaign not found" });
    if (!name) return res.status(400).json({ error: "Name is required" });

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });
    if (!campaign) {
      return res.status(404).json({ error: "Campaign not found" });
    }
    if (campaign.owner_user_id !== userId) {
      return res.status(403).json({ error: "Forbidden: not your campaign" });
    }

    if (locationId && poiId) {
      return res.status(400).json({
        error:
          "An NPC can belong to either a location or a point of interest, not both.",
      });
    }

    if (locationId) {
      const location = await prisma.location.findUnique({
        where: { id: locationId },
      });
      if (!location)
        return res.status(400).json({ error: "Location not found" });
      if (location.campaign_id !== campaignId) {
        return res.status(400).json({
          error: "Location must belong to the same campaign",
        });
      }
    }

    if (poiId) {
      const poi = await prisma.pointOfInterest.findUnique({
        where: { id: poiId },
      });
      if (!poi)
        return res.status(400).json({ error: "Point of Interest not found" });
      if (poi.campaign_id !== campaignId) {
        return res.status(400).json({
          error: "Point of Interest must belong to the same campaign",
        });
      }
    }

    const npc = await prisma.nPC.create({
      data: {
        name,
        bio,
        role,
        image,
        location_id: locationId,
        point_of_interest_id: poiId,
        campaign_id: campaignId,
      },
    });

    res.status(201).json(npc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all NPC's
router.get("/", async (req, res) => {
  try {
    const npcs = await prisma.nPC.findMany({
      include: {
        campaign: true,
        location: true,
        pointOfInterest: true,
      },
    });
    res.json(npcs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single campaigns NPC's
router.get("/campaign/:campaignId", async (req, res) => {
  try {
    const campaignId = Number(req.params.campaignId);
    if (!campaignId)
      return res.status(404).json({ error: "Campaign not found" });
    const npcs = await prisma.nPC.findMany({
      where: { campaign_id: campaignId },
      include: {
        campaign: true,
        location: true,
        pointOfInterest: true,
      },
    });
    res.json(npcs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single locations NPC's
router.get("/location/:id", async (req, res) => {
  const id = Number(req.params.id);
  const { queryType } = req.query;
  try {
    let npcs;

    if (queryType === "location") {
      npcs = await prisma.nPC.findMany({
        where: { location_id: id },
      });
    } else if (queryType === "poi") {
      npcs = await prisma.nPC.findMany({
        where: { point_of_interest_id: id },
      });
    } else {
      return res
        .status(400)
        .json({ error: "Invalid queryType. Use either 'location' or 'poi'." });
    }

    res.json(npcs);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single NPC
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const npc = await prisma.nPC.findUnique({
      where: { id },
      include: {
        campaign: true,
        location: true,
        pointOfInterest: true,
      },
    });

    if (!npc) return res.status(404).json({ error: "NPC not found" });

    res.json(npc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update NPC
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { name, bio, role, image, locationId, poiId, campaignId } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const npc = await prisma.nPC.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!npc) return res.status(404).json({ error: "NPC not found" });
    if (npc.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    if (locationId && poiId) {
      return res.status(400).json({
        error:
          "An NPC can belong to either a location or a point of interest, not both.",
      });
    }

    // Prevent switching between location and POI
    if (npc.location_id && poiId && locationId !== null) {
      return res.status(400).json({
        error: "NPC is already assigned to a location; cannot assign to a POI.",
      });
    }

    if (npc.point_of_interest_id && locationId && poiId !== null) {
      return res.status(400).json({
        error: "NPC is already assigned to a POI; cannot assign to a location.",
      });
    }

    // Ensure the location belongs to the same campaign
    if (locationId) {
      const location = await prisma.location.findUnique({
        where: { id: locationId },
      });
      if (!location)
        return res.status(400).json({ error: "Location not found" });
      if (location.campaign_id !== npc.campaign_id) {
        return res
          .status(400)
          .json({ error: "Location must belong to the same campaign" });
      }
    }

    if (poiId) {
      const poi = await prisma.pointOfInterest.findUnique({
        where: { id: poiId },
      });
      if (!poi)
        return res.status(400).json({ error: "Point of Interest not found" });
      if (poi.campaign_id !== npc.campaign_id) {
        return res.status(400).json({
          error: "Point of Interest must belong to the same campaign",
        });
      }
    }

    // Update basic fields
    const updatedNpc = await prisma.nPC.update({
      where: { id },
      data: {
        name,
        bio,
        role,
        image,
        location_id: locationId,
        point_of_interest_id: poiId,
        campaign_id: campaignId,
      },
    });

    res.json(updatedNpc);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete NPC
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const npc = await prisma.nPC.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!npc) return res.status(404).json({ error: "NPC not found" });
    if (npc.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.nPC.delete({ where: { id } });
    res.json({ message: "NPC deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
