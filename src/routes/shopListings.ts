// src/routes/shopListings.ts
import { Router } from "express";
import prisma from "../prismaClient.ts";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a Shop Listing
router.post(
  "/campaign/:campaignId/ware/:wareId",
  checkAuth,
  async (req: any, res) => {
    try {
      const { price, stock, locationId, poiId } = req.body;
      const campaignId = Number(req.params.campaignId);
      const campaignWareId = Number(req.params.wareId);
      const userId = req.user?.id;

      if (!userId) {
        return res.status(401).json({ error: "Unauthorized: user not found" });
      }

      if (price === undefined)
        return res.status(400).json({ error: "Price is required" });
      if (stock === undefined)
        return res.status(400).json({ error: "Stock is required" });

      const campaign = await prisma.campaign.findUnique({
        where: { id: campaignId },
      });
      if (!campaign) {
        return res.status(404).json({ error: "Campaign not found" });
      }
      if (campaign.owner_user_id !== userId) {
        return res.status(403).json({ error: "Forbidden: not your campaign" });
      }

      const ware = await prisma.campaignWares.findUnique({
        where: { id: campaignWareId },
        include: { campaign: true },
      });

      if (!ware) {
        return res.status(404).json({ error: "Campaign Ware not found" });
      }

      if (ware.campaign.owner_user_id !== userId) {
        return res
          .status(403)
          .json({ error: "Forbidden: not your campaign ware" });
      }

      if (locationId && poiId) {
        return res.status(400).json({
          error:
            "A Shop Listing can belong to either a location or a point of interest, not both.",
        });
      }

      if (!locationId && !poiId) {
        return res.status(400).json({
          error:
            "A Shop Listing has to belong to either a location or a point of interest.",
        });
      }

      const shopListings = await prisma.shopListings.create({
        data: {
          campaignWareId,
          campaign_id: campaignId,
          location_id: locationId ?? null,
          point_of_interest_id: poiId ?? null,
          price,
          stock,
        },
      });

      res.status(201).json(shopListings);
    } catch (err) {
      console.error(err);
      res.status(500).json({ error: "Internal server error" });
    }
  }
);

// Get all a campaigns shop listings
router.get("/campaign/:campaignId", checkAuth, async (req, res) => {
  try {
    const campaignId = Number(req.params.campaignId);
    const userId = req.user?.id;

    const campaign = await prisma.campaign.findUnique({
      where: { id: campaignId },
    });

    if (!campaign) return res.status(404).json({ error: "Campaign not found" });

    if (campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Forbidden: not your campaign" });

    const listings = await prisma.shopListings.findMany({
      where: { campaign_id: campaignId },
      include: {
        campaignWare: true,
        campaign: true,
        location: true,
        pointOfInterest: true,
      },
    });
    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all a locations shop listings
router.get("/location/:locationId", async (req, res) => {
  try {
    const id = Number(req.params.locationId);
    const { queryType } = req.query;

    if (!queryType) {
      return res
        .status(400)
        .json({ error: "Missing queryType. Use either 'location' or 'poi'." });
    }

    let listings;

    if (queryType === "location") {
      listings = await prisma.shopListings.findMany({
        where: { location_id: id },
        include: {
          campaignWare: true,
          campaign: true,
          location: true,
        },
      });
    } else if (queryType === "poi") {
      listings = await prisma.shopListings.findMany({
        where: { point_of_interest_id: id },
        include: {
          campaignWare: true,
          campaign: true,
          pointOfInterest: true,
        },
      });
    } else {
      return res
        .status(400)
        .json({ error: "Invalid queryType. Use either 'location' or 'poi'." });
    }

    res.json(listings);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get single Shop Listing
router.get("/:id", checkAuth, async (req, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user?.id;
    const listing = await prisma.shopListings.findUnique({
      where: { id },
      include: {
        campaignWare: true,
        campaign: true,
        location: true,
        pointOfInterest: true,
      },
    });

    if (!listing)
      return res.status(404).json({ error: "Shop Listing not found" });
    if (listing.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Forbidden: not your campaign" });

    return res.json(listing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update Store Listing
router.put("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const { price, stock, locationId, poiId } = req.body;
    const userId = req.user.id;

    // Ensure the campaign exists and the requester is the owner
    const listing = await prisma.shopListings.findUnique({
      where: { id },
      include: {
        campaign: true,
        campaignWare: true,
        location: true,
        pointOfInterest: true,
      },
    });
    if (!listing)
      return res.status(404).json({ error: "Shop Listing not found" });
    if (listing.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    if (locationId && poiId) {
      return res.status(400).json({
        error:
          "A Shop Listing can belong to either a location or a point of interest, not both.",
      });
    }

    // Prevent switching between location and POI
    if (listing.location_id && poiId && locationId !== null) {
      return res.status(400).json({
        error:
          "Shop Listing is already assigned to a location; cannot assign to a POI.",
      });
    }

    if (listing.point_of_interest_id && locationId && poiId !== null) {
      return res.status(400).json({
        error:
          "Shop Listing is already assigned to a POI; cannot assign to a location.",
      });
    }

    // Ensure the location belongs to the same campaign
    if (locationId) {
      const location = await prisma.location.findUnique({
        where: { id: locationId },
      });
      if (!location)
        return res.status(400).json({ error: "Location not found" });
      if (location.campaign_id !== listing.campaign_id) {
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
      if (poi.campaign_id !== listing.campaign_id) {
        return res.status(400).json({
          error: "Point of Interest must belong to the same campaign",
        });
      }
    }

    // Update basic fields
    const updatedShopListing = await prisma.shopListings.update({
      where: { id },
      data: {
        price,
        stock,
        location_id: locationId,
        point_of_interest_id: poiId,
      },
    });

    res.json(updatedShopListing);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete Store Listing
router.delete("/:id", checkAuth, async (req: any, res) => {
  try {
    const id = Number(req.params.id);
    const userId = req.user.id;

    const listing = await prisma.shopListings.findUnique({
      where: { id },
      include: { campaign: true },
    });
    if (!listing)
      return res.status(404).json({ error: "Store Listing not found" });
    if (listing.campaign.owner_user_id !== userId)
      return res.status(403).json({ error: "Unauthorized" });

    await prisma.shopListings.delete({ where: { id } });
    res.json({ message: "Store Listing deleted" });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

export default router;
