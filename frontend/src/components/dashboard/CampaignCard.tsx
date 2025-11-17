"use client";

import { rye } from "@/app/layout";
import Link from "next/link";

interface CampaignCardProps {
  id: number;
  name: string;
  description?: string;
  coverImage?: string;
  playerCount?: number;
}

export default function CampaignCard({
  id,
  name,
  description,
  coverImage,
  playerCount,
}: CampaignCardProps) {
  const campaignImage = coverImage
    ? coverImage
    : "/blanks/blankCampaignImage.jpg";

  return (
    <Link
      className="w-10/10 flex justify-center my-10"
      href={`/campaigns/${id}`}
    >
      <div className="grid grid-cols-[auto_10rem] justify-stretch max-w-8/10 bg-white shadow-md rounded-lg overflow-hidden hover:shadow-lg transition-shadow w-8/10 px-5 py-2">
        <div className="flex flex-col h-10">
          <h3 className={`${rye.className} text-black`}>{name}</h3>
          <div className="border-b-1 border-black" />
          {description && (
            <p className="text-gray-600 text-sm mt-2">{description}</p>
          )}
          <p className="text-gray-600 text-sm mt-2 justify-self-end">
            Players: {playerCount}
          </p>
        </div>
        <img
          src={campaignImage}
          alt={name}
          className="w-40 h-40 object-cover self-center"
        />
      </div>
    </Link>
  );
}
