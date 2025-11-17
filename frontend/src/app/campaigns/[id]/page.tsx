"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import { rye } from "@/app/layout";
import ItemCard from "@/components/campaigns/ItemCard";
import ItemGrid from "@/components/campaigns/ItemGrid";

export default function CampaignPage() {
  const { id } = useParams();
  const [campaign, setCampaign] = useState<any>(null);

  useEffect(() => {
    if (!id) return;

    const token = localStorage.getItem("token");
    if (!token) return;

    fetch(`http://localhost:4000/campaigns/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setCampaign)
      .catch(console.error);
  }, [id]);

  if (!campaign) return <p>Loading campaign...</p>;

  console.log(campaign);

  return (
    <main className="w-10/10 flex justify-center pt-20">
      <div className="w-8/10 flex flex-col items-center">
        <h1 className={`${rye.className} text-4xl text-center pb-2`}>
          {campaign.name}
        </h1>
        <div className="w-8/10 border-b-1 border-white mb-2" />
        <p className="w-8/10 test-left mb-4">
          {campaign.description || "No description yet."}
        </p>
        <p className="w-8/10 text-left text-sm mb-3">
          Players: {campaign.campaignCharacters?.length || 0}
        </p>
        <ItemGrid title="Locations" type="location" data={campaign.locations} />
        <ItemGrid
          title="Points of Interest"
          type="poi"
          data={campaign.pointsOfInterest}
        />
        <ItemGrid title="NPC's" type="npc" data={campaign.npcs} />
        <ItemGrid title="Lore" type="lore" data={campaign.loreEntries} />
        <ItemGrid
          title="Campaign Wares"
          type="campaignWares"
          data={campaign.campaignWares}
        />
      </div>
    </main>
  );
}
