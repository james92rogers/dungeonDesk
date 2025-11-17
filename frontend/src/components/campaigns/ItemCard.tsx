"use client";

import { rye } from "@/app/layout";
import Link from "next/link";

interface ItemCardProps {
  id: number;
  name: string;
  image?: string;
  type: string;
}

export default function ItemCard({ id, name, image, type }: ItemCardProps) {
  const coverImage = image ? image : "/blanks/blankCampaignImage.jpg";

  return (
    <div className="w-40 bg-white shadow-md rounded-lg overflow-hidden hover:shadow-lg transition-shadow p-2 flex flex-col items-center">
      <img
        src={coverImage}
        alt={name}
        className="w-40 h-40 object-cover self-center"
      />
      <div className="flex flex-col items-center">
        <h3 className={`${rye.className} text-black text-center`}>{name}</h3>
        <div className="border-b-1 border-black" />
      </div>
    </div>
  );
}
