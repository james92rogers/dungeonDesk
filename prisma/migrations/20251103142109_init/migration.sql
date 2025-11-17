-- CreateEnum
CREATE TYPE "Role" AS ENUM ('dm', 'player');

-- CreateEnum
CREATE TYPE "LocationType" AS ENUM ('town', 'city', 'village', 'country', 'dungeon', 'shop', 'keep', 'fortress', 'castle');

-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "username" TEXT NOT NULL,
    "email" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Campaign" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "map" TEXT,
    "owner_user_id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Campaign_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PlayerCharacter" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "image" TEXT,
    "role" TEXT,
    "user_id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlayerCharacter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignPlayerCharacter" (
    "id" SERIAL NOT NULL,
    "campaign_id" INTEGER NOT NULL,
    "playerCharacter_id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignPlayerCharacter_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Lore" (
    "id" SERIAL NOT NULL,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "campaign_id" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Lore_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Location" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "images" TEXT[],
    "map" TEXT,
    "type" "LocationType" NOT NULL,
    "campaign_id" INTEGER NOT NULL,
    "parent_location_id" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Location_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NPC" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "bio" TEXT,
    "role" TEXT,
    "image" TEXT,
    "campaign_id" INTEGER NOT NULL,
    "location_id" INTEGER,
    "point_of_interest_id" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "NPC_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "PointOfInterest" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "image" TEXT,
    "map" TEXT,
    "type" "LocationType" NOT NULL,
    "campaign_id" INTEGER NOT NULL,
    "location_id" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PointOfInterest_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SystemWares" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "baseCost" INTEGER NOT NULL,
    "image" TEXT,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SystemWares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "UserWares" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "baseCost" INTEGER,
    "image" TEXT,
    "description" TEXT,
    "userId" INTEGER NOT NULL,
    "systemWaresId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "UserWares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "CampaignWares" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "baseCost" INTEGER,
    "image" TEXT,
    "description" TEXT,
    "campaignId" INTEGER NOT NULL,
    "userWaresId" INTEGER,
    "systemWaresId" INTEGER,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "CampaignWares_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShopListings" (
    "id" SERIAL NOT NULL,
    "campaignWareId" INTEGER NOT NULL,
    "campaign_id" INTEGER NOT NULL,
    "location_id" INTEGER,
    "point_of_interest_id" INTEGER,
    "price" INTEGER NOT NULL,
    "stock" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "ShopListings_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_username_key" ON "User"("username");

-- CreateIndex
CREATE UNIQUE INDEX "User_email_key" ON "User"("email");

-- CreateIndex
CREATE INDEX "Campaign_owner_user_id_idx" ON "Campaign"("owner_user_id");

-- CreateIndex
CREATE INDEX "PlayerCharacter_user_id_idx" ON "PlayerCharacter"("user_id");

-- CreateIndex
CREATE INDEX "CampaignPlayerCharacter_campaign_id_idx" ON "CampaignPlayerCharacter"("campaign_id");

-- CreateIndex
CREATE INDEX "CampaignPlayerCharacter_playerCharacter_id_idx" ON "CampaignPlayerCharacter"("playerCharacter_id");

-- CreateIndex
CREATE UNIQUE INDEX "CampaignPlayerCharacter_campaign_id_playerCharacter_id_key" ON "CampaignPlayerCharacter"("campaign_id", "playerCharacter_id");

-- CreateIndex
CREATE INDEX "Lore_campaign_id_idx" ON "Lore"("campaign_id");

-- CreateIndex
CREATE INDEX "Location_campaign_id_idx" ON "Location"("campaign_id");

-- CreateIndex
CREATE INDEX "Location_parent_location_id_idx" ON "Location"("parent_location_id");

-- CreateIndex
CREATE INDEX "NPC_campaign_id_idx" ON "NPC"("campaign_id");

-- CreateIndex
CREATE INDEX "NPC_location_id_idx" ON "NPC"("location_id");

-- CreateIndex
CREATE INDEX "NPC_point_of_interest_id_idx" ON "NPC"("point_of_interest_id");

-- CreateIndex
CREATE INDEX "PointOfInterest_campaign_id_idx" ON "PointOfInterest"("campaign_id");

-- CreateIndex
CREATE INDEX "PointOfInterest_location_id_idx" ON "PointOfInterest"("location_id");

-- CreateIndex
CREATE INDEX "ShopListings_campaignWareId_idx" ON "ShopListings"("campaignWareId");

-- CreateIndex
CREATE INDEX "ShopListings_campaign_id_idx" ON "ShopListings"("campaign_id");

-- CreateIndex
CREATE INDEX "ShopListings_location_id_idx" ON "ShopListings"("location_id");

-- CreateIndex
CREATE INDEX "ShopListings_point_of_interest_id_idx" ON "ShopListings"("point_of_interest_id");

-- AddForeignKey
ALTER TABLE "Campaign" ADD CONSTRAINT "Campaign_owner_user_id_fkey" FOREIGN KEY ("owner_user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlayerCharacter" ADD CONSTRAINT "PlayerCharacter_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignPlayerCharacter" ADD CONSTRAINT "CampaignPlayerCharacter_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignPlayerCharacter" ADD CONSTRAINT "CampaignPlayerCharacter_playerCharacter_id_fkey" FOREIGN KEY ("playerCharacter_id") REFERENCES "PlayerCharacter"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Lore" ADD CONSTRAINT "Lore_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Location" ADD CONSTRAINT "Location_parent_location_id_fkey" FOREIGN KEY ("parent_location_id") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NPC" ADD CONSTRAINT "NPC_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NPC" ADD CONSTRAINT "NPC_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "NPC" ADD CONSTRAINT "NPC_point_of_interest_id_fkey" FOREIGN KEY ("point_of_interest_id") REFERENCES "PointOfInterest"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PointOfInterest" ADD CONSTRAINT "PointOfInterest_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PointOfInterest" ADD CONSTRAINT "PointOfInterest_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "Location"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWares" ADD CONSTRAINT "UserWares_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "UserWares" ADD CONSTRAINT "UserWares_systemWaresId_fkey" FOREIGN KEY ("systemWaresId") REFERENCES "SystemWares"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignWares" ADD CONSTRAINT "CampaignWares_campaignId_fkey" FOREIGN KEY ("campaignId") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignWares" ADD CONSTRAINT "CampaignWares_userWaresId_fkey" FOREIGN KEY ("userWaresId") REFERENCES "UserWares"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CampaignWares" ADD CONSTRAINT "CampaignWares_systemWaresId_fkey" FOREIGN KEY ("systemWaresId") REFERENCES "SystemWares"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopListings" ADD CONSTRAINT "ShopListings_campaignWareId_fkey" FOREIGN KEY ("campaignWareId") REFERENCES "CampaignWares"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopListings" ADD CONSTRAINT "ShopListings_campaign_id_fkey" FOREIGN KEY ("campaign_id") REFERENCES "Campaign"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopListings" ADD CONSTRAINT "ShopListings_location_id_fkey" FOREIGN KEY ("location_id") REFERENCES "Location"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ShopListings" ADD CONSTRAINT "ShopListings_point_of_interest_id_fkey" FOREIGN KEY ("point_of_interest_id") REFERENCES "PointOfInterest"("id") ON DELETE CASCADE ON UPDATE CASCADE;
