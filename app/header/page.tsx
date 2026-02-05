"use client"

import { ChevronDown, Bell, Search } from "lucide-react"
import { AnimatedThemeToggler } from "@/components/ui/animated-theme-toggler"
import Link from "next/link"
import { useEffect, useState } from "react"

export default function Header() {
  const [user, setUser] = useState<any>(null)
  const [token, setToken] = useState<string | null>(null)

  useEffect(() => {
    try {
      const storedUser = localStorage.getItem("user")
      if (storedUser) setUser(JSON.parse(storedUser))
    } catch {
      localStorage.removeItem("user")
    }

    setToken(localStorage.getItem("token"))
  }, [])

  return (
    <header className="h-16 border-b flex items-center justify-start px-8">
      <div />

      <div className="flex items-center gap-6">
        <button className="text-gray-500 hover:text-black hover:dark:text-white transition">
          <Search size={20} />
        </button>

        <button className="text-gray-500 hover:text-black hover:dark:text-white transition relative">
          <Bell size={20} />
          <span className="absolute -top-1 -right-1 h-2 w-2 bg-violet-600 rounded-full" />
        </button>

        <button className="flex items-center gap-2 border rounded-md px-3 py-1.5 text-sm font-medium hover:bg-gray-50 hover:text-black transition">
          ADMIN
          <ChevronDown size={16} />
        </button>

        <header className="h-[64px] flex items-center justify-between px-6 shadow">
          <div className="flex-1 mx-10">
            <div className="relative max-w-[420px] mx-auto">
              <input
                type="text"
                placeholder="Search..."
                className="w-full pl-10 pr-4 py-2 rounded-lg border border-blue-500 outline-none focus:ring-2 focus:ring-blue-500"
              />
              <span className="absolute left-3 top-2.5 text-gray-400">🔍</span>
            </div>
          </div>

          <div className="relative group">
            <div className="flex items-center gap-2 cursor-pointer px-2 py-1">
              <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" fill="currentColor" viewBox="0 0 16 16">
                <path d="M8 8a3 3 0 1 0 0-6a3 3 0 0 0 0 6m2-3a2 2 0 1 1-4 0a2 2 0 0 1 4 0m4 8c0 1-1 1-1 1H3s-1 0-1-1s1-4 6-4s6 3 6 4" />
              </svg>
              {!token && <Link href="/login">Вход</Link>}
            </div>

            {token && (
              <div className="absolute right-0 top-full mt-2 bg-white text-black shadow-lg rounded-[10px] p-[10px] w-[200px] opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200 z-50">
                <p className="font-semibold">{user?.userName || user?.name || "Пользователь"}</p>
                <p className="text-gray-500 text-sm">{user?.email || ""}</p>
                <button
                  className="mt-2 text-red-500 text-sm"
                  onClick={() => {
                    localStorage.removeItem("token")
                    localStorage.removeItem("user")
                    window.location.reload()
                  }}
                >
                  Выйти
                </button>
              </div>
            )}
          </div>
        </header>

        <AnimatedThemeToggler />
      </div>
    </header>
  )
}
