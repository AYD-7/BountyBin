'use client';

import { useState, useEffect } from "react";

import { Geist, Geist_Mono } from "next/font/google"

import "./globals.css"
import { ThemeProvider } from "@/components/theme-provider"
import { cn } from "@/lib/utils";

import { Toaster } from "react-hot-toast";
import Header from "@/components/sections/Header";
import Sidebar from "@/components/sections/Sidebar";

const geist = Geist({subsets:['latin'],variable:'--font-sans'})

const fontMono = Geist_Mono({
  subsets: ["latin"],
  variable: "--font-mono",
})

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode
}>) {

  // states
  const [ sidebarOpen, setSidebarOpen ] = useState(false);
  const [ totalEarnings, setTotalEarnings ] = useState(0);

  return (
    <html
      lang="en"
      suppressHydrationWarning
      className={cn("antialiased", fontMono.variable, "font-sans", geist.variable)}
    >
      <body className="w-screen overflow-x-hidden">
        <ThemeProvider>
          {/* wrapper */}
          <div className="min-h-screen bg-gray-50 flex flex-col">
            {/* header */}
            <Header onMenuClick={() => setSidebarOpen(!sidebarOpen)} totalEarnings={totalEarnings}/>

            <div className="flex flex-1">
              {/* sidebar */}
              <Sidebar open={sidebarOpen} />

              <main className="flex-1 p-4 lg:p-8 ml-0 lg:ml-64 transition-all duration-100">
                {children}
              </main>
            </div>

          </div>

          <Toaster />
        </ThemeProvider>
      </body>
    </html>
  )
}
