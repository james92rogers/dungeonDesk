"use client";

import { rye } from "@/app/layout";
import Link from "next/link";
import ItemCard from "./ItemCard";

interface ItemGridProps {
  data: any[];
  title: string;
  type: string;
}

export default function ItemGrid({ data, title, type }: ItemGridProps) {
  return (
    <div className="w-8/10 border-b-1 border-white mb-5 pb-10">
      <p className={`${rye.className} w-10/10 text-left mb-5`}>{title}:</p>
      {data.length ? (
        <div className="flex justify-around w-10/10">
          {data.map((item: any) => (
            <ItemCard
              name={item.name}
              image={item.image}
              type={type}
              id={item.id}
            />
          ))}
        </div>
      ) : (
        <p>You don't have any {title} yet</p>
      )}
      <div className="flex justify-between  mt-5">
        <p>Add {title}</p>
        {data.length > 5 && <p>See all {title}</p>}
      </div>
    </div>
  );
}
