import { Router } from "express";
import prisma from "../prismaClient.ts";
import bcrypt from "bcrypt";
import { checkAuth } from "../../middleware/auth.ts";

const router = Router();

// Create a user
router.post("/", async (req, res) => {
  try {
    const { username, email, password } = req.body;

    if (!username || !email || !password) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // check for existing email
    const existingEmail = await prisma.user.findUnique({ where: { email } });
    if (existingEmail) {
      return res.status(400).json({ error: "Email already registered" });
    }

    // check for existing username
    const existingUsername = await prisma.user.findUnique({
      where: { username },
    });
    if (existingUsername) {
      return res.status(400).json({ error: "Username already registered" });
    }

    // hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        username,
        password: hashedPassword,
      },
    });

    // never return password
    res.json({ id: user.id, email: user.email, username: user.username });
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get all users
router.get("/", async (req, res) => {
  try {
    const users = await prisma.user.findMany({
      include: {
        campaignsOwned: true,
        playerCharacters: true,
        wares: true,
      },
    });
    res.json(users);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Get Users Details
router.get("/me", checkAuth, async (req, res) => {
  try {
    const userId = req.user?.id;

    if (!userId) {
      return res.status(401).json({ error: "Unauthorized: user not found" });
    }
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        campaignsOwned: {
          include: {
            campaignCharacters: true,
          },
        },
        playerCharacters: true,
        wares: true,
      },
    });

    const campaignsWithCounts = user.campaignsOwned.map((campaign: any) => ({
      ...campaign,
      playerCount: campaign.campaignCharacters.length,
    }));

    const userWithCounts = {
      ...user,
      campaignsOwned: campaignsWithCounts,
    };

    res.json(userWithCounts);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Failed to fetch user" });
  }
});

// Get single user
router.get("/:id", async (req, res) => {
  try {
    const id = Number(req.params.id);
    const user = await prisma.user.findUnique({
      where: { id },
      include: {
        campaignsOwned: true,
        playerCharacters: true,
        wares: true,
      },
    });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Update user
router.put("/:id", checkAuth, async (req, res) => {
  if (req.user?.id !== Number(req.params.id)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const id = Number(req.params.id);
    const { username, email, password } = req.body;

    const data: any = {};
    if (username) data.username = username;
    if (email) data.email = email;
    if (password) {
      data.password = await bcrypt.hash(password, 10);
    }

    const updated = await prisma.user.update({
      where: { id: id },
      data,
    });

    res.json({ id: updated.id, email: updated.email, name: updated.name });
  } catch (err: any) {
    if (err.code === "P2025") {
      // Record not found
      return res.status(404).json({ error: "User not found" });
    }
    if (err.code === "P2002") {
      return res.status(409).json({ error: "Name or email already exists" });
    }
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});

// Delete user
router.delete("/:id", checkAuth, async (req, res) => {
  if (req.user?.id !== Number(req.params.id)) {
    return res.status(403).json({ error: "Forbidden" });
  }

  try {
    const id = Number(req.params.id);
    await prisma.user.delete({ where: { id } });
    res.json({ message: "User deleted" });
  } catch (err: any) {
    if (err.code === "P2025")
      return res.status(404).json({ error: "User not found" });
    console.error(err);
    res.status(500).json({ error: "Internal server error" });
  }
});
export default router;
