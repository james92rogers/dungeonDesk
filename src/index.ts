import express from "express";
import dotenv from "dotenv";
import cors from "cors";
import userRoutes from "./routes/users.ts";
import authRoutes from "./routes/auth.ts";
import campaignRoutes from "./routes/campaigns.ts";
import playerCharacterRoutes from "./routes/playerCharacters.ts";
import loreRoutes from "./routes/lores.ts";
import locationRoutes from "./routes/locations.ts";
import npcRoutes from "./routes/npcs.ts";
import poiRoutes from "./routes/pointOfInterests.ts";
import systemWareRoutes from "./routes/systemWares.ts";
import userWareRoutes from "./routes/userWares.ts";
import campaignWareRoutes from "./routes/campaignWares.ts";
import shopListingRoutes from "./routes/shopListings.ts";

dotenv.config();

const app = express();
app.use(express.json());

app.use(
  cors({
    origin: "http://localhost:3000", // your Next.js frontend URL during development
    methods: ["GET", "POST", "PUT", "DELETE"],
    credentials: true, // if you need cookies/session
  })
);

app.use("/users", userRoutes);
app.use("/auth", authRoutes);
app.use("/campaigns", campaignRoutes);
app.use("/playerCharacters", playerCharacterRoutes);
app.use("/lore", loreRoutes);
app.use("/locations", locationRoutes);
app.use("/npcs", npcRoutes);
app.use("/pois", poiRoutes);
app.use("/systemWares", systemWareRoutes);
app.use("/userWares", userWareRoutes);
app.use("/campaignWares", campaignWareRoutes);
app.use("/shoplistings", shopListingRoutes);
app.get("/health", async (req, res) => {
  res.json({ ok: true });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
