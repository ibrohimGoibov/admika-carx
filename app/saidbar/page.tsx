"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"

export default function Sidebar() {
  const pathname = usePathname()

  const isActive = (path: string) =>
    pathname === path || pathname.startsWith(path + "/")

  const base =
    "flex items-center px-4 py-3 rounded-lg transition-all duration-300"

  const active =
    "bg-violet-600 text-white shadow-md scale-[1.02]"

  const inactive =
    "text-gray-500 hover:bg-gray-100 hover:text-black hover:translate-x-1"

  return (
    <aside className="w-[260px] border-r px-6 py-6">
      <h1 className="text-2xl font-extrabold mb-10 tracking-tight">KICKS</h1>

      <nav className="flex flex-col gap-2">
        <Link
          href="/"
          className={`${base} ${isActive("/") ? active : inactive}`}
        >
          Dashboard
        </Link>

        <Link
          href="/allproduct"
          className={`${base} ${isActive("/allproduct") ? active : inactive}`}
        >
          All Products
        </Link>
        <Link
          href="/brand"
          className={`${base} ${isActive("/orders") ? active : inactive}`}
        >
          Brand
        </Link>
        <Link
          href="/rentcar"
          className={`${base} ${isActive("/rentcar") ? active : inactive}`}
        >
          Rent Car
        </Link>
        <Link
          href="/client"
          className={`${base} ${isActive("/client") ? active : inactive}`}
        >
          Client
        </Link>
      </nav>
    </aside>
  )
}
