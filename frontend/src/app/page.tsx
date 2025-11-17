"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";

export default function HomePage() {
  const router = useRouter();

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      router.replace("/dashboard");
    }
  }, [router]);

  return (
    <main className="flex flex-col items-center justify-center min-h-screen p-8 text-center">
      <h1 className="text-3xl font-bold mb-4">Welcome to DungeonDesk</h1>
      <p className="mb-6">
        Manage your campaigns, NPCs, and worlds in one place.
      </p>
      <div className="flex gap-4">
        <button
          onClick={() => router.push("/login")}
          className="px-6 py-2 rounded-lg bg-blue-600 text-white hover:bg-blue-700"
        >
          Login
        </button>
        <button
          onClick={() => router.push("/signup")}
          className="px-6 py-2 rounded-lg border border-blue-600 text-blue-600 hover:bg-blue-50"
        >
          Sign Up
        </button>
      </div>
    </main>
  );
}
