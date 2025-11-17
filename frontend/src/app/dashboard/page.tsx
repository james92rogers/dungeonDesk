"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import CampaignCard from "@/components/dashboard/CampaignCard";

export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState<any>(null);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      router.replace("/");
      return;
    }

    // Example: Fetch user data
    fetch("http://localhost:4000/users/me", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((res) => res.json())
      .then(setUser)
      .catch(() => router.replace("/"));
  }, [router]);

  if (!user) return <p>Loading...</p>;

  return (
    <main className="p-8">
      <h1 className="text-2xl font-semibold mb-4">
        Welcome back, {user.username || "Adventurer"}!
      </h1>
      <p>Here’s your campaign dashboard.</p>
      {user.campaignsOwned?.length ? (
        <div className="flex flex-col items-center w-10/10">
          {user.campaignsOwned.map((campaign: any) => (
            <CampaignCard
              id={campaign.id}
              name={campaign.name}
              description={campaign.description}
              coverImage={campaign.coverImage}
              playerCount={campaign.playerCount}
            />
          ))}
        </div>
      ) : (
        <p>You don’t have any campaigns yet.</p>
      )}
    </main>
  );
}
