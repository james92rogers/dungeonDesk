"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import "./globals.css";
import { Rye } from "next/font/google";

export const rye = Rye({
  weight: "400",
  subsets: ["latin"],
});

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const [isLoggedIn, setIsLoggedIn] = useState(false);

  useEffect(() => {
    const token = localStorage.getItem("token");
    setIsLoggedIn(!!token);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem("token");
    setIsLoggedIn(false);
    router.push("/");
  };

  return (
    <html lang="en">
      <body className="min-h-screen flex flex-col bg-gray-50 text-gray-900">
        {/* ✅ Navbar */}
        <nav className="flex items-center justify-between px-8 py-4 bg-black text-white shadow-md">
          <h1
            className={`${rye.className} text-xl font-bold cursor-pointer`}
            onClick={() => router.push("/")}
          >
            DungeonDesk
          </h1>

          <div className="flex gap-4 items-center">
            {!isLoggedIn ? (
              <>
                <Link href="/login" className="hover:underline font-medium">
                  Login
                </Link>
                <Link
                  href="/signup"
                  className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-blue-100"
                >
                  Sign Up
                </Link>
              </>
            ) : (
              <>
                <Link href="/dashboard" className="hover:underline font-medium">
                  Dashboard
                </Link>
                <button
                  onClick={handleLogout}
                  className="bg-white text-blue-600 px-4 py-1 rounded hover:bg-blue-100"
                >
                  Logout
                </button>
              </>
            )}
          </div>
        </nav>

        {/* ✅ Optional banner */}
        <div className="flex items-center">
          <div className="flex items-center justify-center relative bg-[url('/logos/woodenBackground.jpg')] bg-cover">
            <div className="absolute inset-0 bg-black opacity-25" />
            <div className="relative z-10 max-w-8/10">
              <img
                src="/logos/logoTransparent.png"
                alt="the banner image for Dungeon Desk"
              />
            </div>
          </div>
        </div>

        {/* ✅ Page content */}
        <div className="flex">
          {/* {isLoggedIn && (
            <div className="flex flex-col w-60 bg-white">
              <Link
                href="/dashboard"
                className="text-black hover:underline font-medium"
              >
                Dashboard
              </Link>
              <Link
                href="/campaigns"
                className="text-black hover:underline font-medium"
              >
                Campaigns
              </Link>
              <Link
                href="/campaigns"
                className="text-black hover:underline font-medium"
              >
                NPC's
              </Link>
            </div>
          )} */}
          <main className="flex-1">{children}</main>
        </div>
      </body>
    </html>
  );
}
