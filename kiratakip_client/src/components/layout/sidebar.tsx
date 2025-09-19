"use client"

import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { useAuthStore } from "@/store/auth-store"
import { useRouter, usePathname } from "next/navigation"
import {
  Home,
  Building2,
  Users,
  FileText,
  CreditCard,
  LogOut,
  Menu,
  X,
} from "lucide-react"
import { useState } from "react"

interface SidebarProps {
  className?: string
}

const navigation = [
  { name: "Dashboard", href: "/dashboard", icon: Home },
  { name: "Mülkler", href: "/properties", icon: Building2 },
  { name: "Kiracılar", href: "/tenants", icon: Users },
  { name: "Sözleşmeler", href: "/contracts", icon: FileText },
  { name: "Ödemeler", href: "/payments", icon: CreditCard },
]

export function Sidebar({ className }: SidebarProps) {
  const router = useRouter()
  const pathname = usePathname()
  const { user, logout } = useAuthStore()
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    router.push("/login")
  }

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen)
  }

  return (
    <>
      {/* Mobile menu button */}
      <div className="lg:hidden fixed top-2 left-2 z-50">
        <Button
          variant="outline"
          size="sm"
          onClick={toggleMobileMenu}
          className="bg-white/95 backdrop-blur-sm shadow-lg border border-border hover:bg-accent"
        >
          {isMobileMenuOpen ? (
            <>
              <X className="h-4 w-4 mr-1" />
              <span className="text-xs">Kapat</span>
            </>
          ) : (
            <>
              <Menu className="h-4 w-4 mr-1" />
              <span className="text-xs">Menü</span>
            </>
          )}
        </Button>
      </div>

      {/* Mobile backdrop */}
      {isMobileMenuOpen && (
        <div
          className="lg:hidden fixed inset-0 z-40 bg-black/60 backdrop-blur-sm"
          onClick={toggleMobileMenu}
        />
      )}

      {/* Sidebar */}
      <div
        className={cn(
          "fixed top-0 left-0 h-screen bg-white/95 backdrop-blur-md border-r border-border z-40 transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:bg-white lg:backdrop-blur-none",
          isMobileMenuOpen ? "translate-x-0" : "-translate-x-full",
          "w-72 sm:w-80 lg:w-64 lg:static lg:block shadow-xl lg:shadow-none",
          className
        )}
      >
        <div className="flex flex-col h-full">
          {/* Header */}
          <div className="p-4 lg:p-6 border-b border-border">
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 lg:w-8 lg:h-8 bg-primary rounded-lg flex items-center justify-center">
                <Building2 className="h-6 w-6 lg:h-5 lg:w-5 text-primary-foreground" />
              </div>
              <div>
                <h1 className="text-xl lg:text-lg font-semibold">KiraTakip</h1>
                <p className="text-sm lg:text-xs text-muted-foreground">
                  Emlak Yönetimi
                </p>
              </div>
            </div>
          </div>

          {/* Navigation */}
          <nav className="flex-1 p-3 lg:p-4 space-y-1 lg:space-y-2">
            {navigation.map((item) => {
              const isActive = pathname === item.href
              return (
                <Button
                  key={item.name}
                  variant={isActive ? "default" : "ghost"}
                  className={cn(
                    "w-full justify-start h-12 lg:h-auto text-base lg:text-sm",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "hover:bg-accent hover:text-accent-foreground"
                  )}
                  onClick={() => {
                    router.push(item.href)
                    setIsMobileMenuOpen(false)
                  }}
                >
                  <item.icon className="mr-3 h-5 w-5 lg:h-4 lg:w-4" />
                  {item.name}
                </Button>
              )
            })}
          </nav>

          {/* User section */}
          <div className="p-3 lg:p-4 border-t border-border">
            {user && (
              <div className="mb-3 lg:mb-4">
                <div className="flex items-center space-x-3 p-2 lg:p-2 rounded-lg bg-accent/50">
                  <div className="w-10 h-10 lg:w-8 lg:h-8 bg-primary rounded-full flex items-center justify-center">
                    <span className="text-sm lg:text-xs font-medium text-primary-foreground">
                      {user.firstName.charAt(0)}
                      {user.lastName.charAt(0)}
                    </span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-base lg:text-sm font-medium truncate">
                      {user.firstName} {user.lastName}
                    </p>
                    <p className="text-sm lg:text-xs text-muted-foreground truncate">
                      {user.email}
                    </p>
                  </div>
                </div>
              </div>
            )}
            
            <Button
              variant="ghost"
              className="w-full justify-start h-12 lg:h-auto text-base lg:text-sm text-destructive hover:text-destructive hover:bg-destructive/10"
              onClick={handleLogout}
            >
              <LogOut className="mr-3 h-5 w-5 lg:h-4 lg:w-4" />
              Çıkış Yap
            </Button>
          </div>
        </div>
      </div>
    </>
  )
}
