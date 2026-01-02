"use client"

import Link from "next/link"
import { usePathname } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Shield, BarChart3, Search, Plus, Brain, Settings } from "lucide-react"
import { NotificationCenter } from "./notification-center"

export function Navigation() {
  const pathname = usePathname()

  const navItems = [
    { href: "/", label: "Report Issue", icon: Plus },
    { href: "/dashboard", label: "Dashboard", icon: BarChart3 },
    { href: "/insights", label: "AI Insights", icon: Brain },
    { href: "/track", label: "Track Report", icon: Search },
    { href: "/admin", label: "Admin", icon: Settings },
  ]

  return (
    <nav className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <Link href="/" className="flex items-center gap-2 font-bold text-lg">
            <Shield className="h-6 w-6 text-primary" />
            Campus Safety Sentinel
          </Link>

          <div className="flex items-center gap-2">
            {navItems.map((item) => {
              const Icon = item.icon
              const isActive = pathname === item.href
              return (
                <Button key={item.href} asChild variant={isActive ? "default" : "ghost"} size="sm">
                  <Link href={item.href} className="flex items-center gap-2">
                    <Icon className="h-4 w-4" />
                    {item.label}
                  </Link>
                </Button>
              )
            })}
            <NotificationCenter department="security" />
          </div>
        </div>
      </div>
    </nav>
  )
}

