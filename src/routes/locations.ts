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

// Create a location
router.post("/:id", checkAuth, async (req: any, res) => {
  try {
    const { name, description, images, map, type, parentLocationId } = req.body;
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

    const location = await prisma.location.create({
      data: {
        name,
        description,
        images,
        map,
        type,
        parent_location_id: parentLocationId,
        campaign_id: campaignId,
      },
    });

    res.status(201).json(location);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all locations
router.get("/", async (req, res) => {
  try {
    const locations = await prisma.location.findMany({
      include: {
        campaign: true,
        parent: true,
        subLocations: true,
        npcs: true,
        pointsOfInterest: true,
        shopListings: true,
      },
    });
    res.json(locations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single location
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const location = await prisma.location.findUnique({
      where: { id },
      include: {
        campaign: true,
        parent: true,
        subLocations: true,
        npcs: true,
        pointsOfInterest: true,
        shopListings: true,
      },
    });

    if (!location) return res.status(404).json({ error: "Location not found" });

    res.json(location);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single campaigns location
router.get("/campaign/:campaignId", async (req, res) => {
  try {
    const campaignId = Number(req.params.campaignId);
    if (!campaignId)
      return res.status(404).json({ error: "Campaign not found" });
    const locations = await prisma.location.findMany({
      where: { campaign_id: campaignId },
      include: {
        campaign: true,
        parent: true,
        subLocations: true,
        npcs: true,
        pointsOfInterest: true,
        shopListings: true,
      },
    });
    res.json(locations);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update location
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const {
      name,
      description,
      images,
      map,
      type,
      parentLocationId,
      campaignId,
    } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const location = await prisma.location.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!location) return res.status(404).json({ error: "Location not found" });
    if (location.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Ensure the parent location belongs to the same campaign
    if (parentLocationId) {
      const parent = await prisma.location.findUnique({
        where: { id: parentLocationId },
      });
      if (!parent)
        return res.status(400).json({ error: "Parent location not found" });
      if (parent.campaign_id !== (campaignId ?? location.campaign_id)) {
        return res
          .status(400)
          .json({ error: "Parent location must belong to the same campaign" });
      }

      if (type && !locationTypes.includes(type))
        return res.status(400).json({ error: "Invalid Type" });

      let currentId = parentLocationId;

      while (currentId) {
        if (currentId === id) {
          return res
            .status(400)
            .json({ error: "Cannot set parent: would create a loop" });
        }
        const nextParent = await prisma.location.findUnique({
          where: { id: currentId },
          select: { parent_location_id: true },
        });
        currentId = nextParent?.parent_location_id ?? null;
      }
    }

    // Update basic fields
    const updatedLocation = await prisma.location.update({
      where: { id },
      data: {
        name,
        description,
        images,
        map,
        type,
        parent_location_id: parentLocationId,
        campaign_id: campaignId,
      },
    });

    res.json(updatedLocation);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update sublocations for a parent
router.put("/:id/sublocations", checkAuth, async (req: any, res) => {
  try {
    const parentId = Number(req.params.id);
    const { add = [], remove = [] }: { add?: number[]; remove?: number[] } =
      req.body; // arrays of location IDs
    const userId = req.user.id;

    const parent = await prisma.location.findUnique({
      where: { id: parentId },
      include: { campaign: true },
    });
    if (!parent)
      return res.status(404).json({ error: "Parent location not found" });
    if (parent.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    // Add sublocations
    type SubLocation = { id: number; campaign_id: number };
    if (add.length) {
      const subLocations: SubLocation[] = await prisma.location.findMany({
        where: { id: { in: add } },
        select: { id: true, campaign_id: true },
      });

      // Check for non-existent IDs
      const foundIds = subLocations.map((loc: SubLocation) => loc.id);
      const missingIds = add.filter((id: number) => !foundIds.includes(id));
      if (missingIds.length) {
        return res
          .status(400)
          .json({ error: "Some sublocations do not exist", missingIds });
      }

      // Check campaign consistency
      const invalid = subLocations.some(
        (loc) => loc.campaign_id !== parent.campaign_id
      );
      if (invalid) {
        return res.status(400).json({
          error:
            "All sublocations must belong to the same campaign as the parent",
        });
      }

      // **Prevent loops**
      for (const loc of subLocations) {
        let currentId = parentId;
        while (currentId) {
          if (currentId === loc.id) {
            return res
              .status(400)
              .json({ error: `Adding location ${loc.id} would create a loop` });
          }
          const nextParent = await prisma.location.findUnique({
            where: { id: currentId },
            select: { parent_location_id: true },
          });
          currentId = nextParent?.parent_location_id ?? null;
        }

        await prisma.location.updateMany({
          where: { id: { in: add } },
          data: { parent_location_id: parentId },
        });
      }

      // Remove sublocations
      if (remove.length) {
        await prisma.location.updateMany({
          where: { id: { in: remove }, parent_location_id: parentId },
          data: { parent_location_id: null },
        });
      }
    }

    res.json({ message: "Sublocations updated" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete location
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const location = await prisma.location.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!location) return res.status(404).json({ error: "Location not found" });
    if (location.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.location.delete({ where: { id } });
    res.json({ message: "Location deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
