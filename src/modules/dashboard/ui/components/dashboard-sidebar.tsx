
"use client"

import { Separator } from "@/components/ui/separator"
import {
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarGroupContent,
  SidebarHeader,
  SidebarMenu,
  SidebarMenuButton,
  SidebarMenuItem,
} from "@/components/ui/sidebar"
import { cn } from "@/lib/utils"

import { BotIcon, VideoIcon, HomeIcon, Crown, Sparkles } from "lucide-react"
import Image from "next/image"
import Link from "next/link"
import { usePathname } from "next/navigation"
import { DashboardUserButton } from "./dashboard-user-button"

const homeSection = [
  {
    icon: HomeIcon,
    label: "Home",
    href: "/dashboard",
  },
]

const firstSection = [
  {
    icon: VideoIcon,
    label: "Meetings",
    href: "/dashboard/meetings",
  },
  {
    icon: BotIcon,
    label: "Agents",
    href: "/dashboard/agents",
  },
]

const upgradeSection = [
  {
    icon: Crown,
    label: "Upgrade",
    href: "/dashboard/upgrade",
  },
]

export const DashboardSidebar = () => {
  const pathname = usePathname()

  return (
    <Sidebar className="border-r border-border">
      {/* Light mode background - restore original greenish-blue gradient */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-300 via-slate-200 to-emerald-300 dark:hidden"></div>
      
      {/* Dark mode background */}
      <div className="absolute inset-0 bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 hidden dark:block"></div>

      {/* Additional overlay for depth */}
      <div className="absolute inset-0 bg-gradient-to-b from-slate-200/30 via-transparent to-emerald-200/30 dark:from-slate-800/50 dark:via-transparent dark:to-slate-700/30"></div>

      {/* Decorative background elements */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute -top-10 -left-10 w-32 h-32 bg-emerald-400/20 dark:bg-emerald-500/10 blur-3xl rounded-full animate-pulse"></div>
        <div className="absolute top-1/3 -right-10 w-24 h-24 bg-blue-400/20 dark:bg-blue-500/10 blur-3xl rounded-full animate-pulse delay-1000"></div>
        <div className="absolute bottom-1/4 -left-5 w-20 h-20 bg-purple-400/15 dark:bg-purple-500/8 blur-3xl rounded-full animate-pulse delay-2000"></div>
        <div className="absolute top-1/2 left-1/2 w-16 h-16 bg-slate-400/20 dark:bg-slate-600/10 blur-2xl rounded-full animate-pulse delay-500"></div>
      </div>

      <SidebarHeader className="relative z-10">
        <Link
          href="/dashboard"
          className="flex items-center gap-3 px-3 pt-3 pb-2 group transition-all duration-300 hover:scale-105"
        >
          <div className="relative">
            <div className="absolute inset-0 bg-gradient-to-r from-emerald-600 to-blue-600 rounded-lg blur opacity-40 group-hover:opacity-60 transition-opacity duration-300"></div>
            <div className="relative bg-background/95 dark:bg-slate-800/95 backdrop-blur-sm p-1.5 rounded-lg border border-border group-hover:border-emerald-500/70 transition-all duration-300 shadow-lg">
              <Image
                src="/logo.svg"
                height={28}
                width={28}
                alt="ZenoMeet"
                className="transition-transform duration-300 group-hover:rotate-12"
              />
            </div>
          </div>
          <div className="relative">
            <p className="text-2xl font-bold bg-gradient-to-r from-emerald-700 to-blue-700 dark:from-emerald-400 dark:to-blue-400 bg-clip-text text-transparent group-hover:from-emerald-800 group-hover:to-blue-800 dark:group-hover:from-emerald-300 dark:group-hover:to-blue-300 transition-all duration-300">
              ZenoMeet
            </p>
            <div className="absolute -bottom-1 left-0 w-0 h-0.5 bg-gradient-to-r from-emerald-600 to-blue-600 group-hover:w-full transition-all duration-500"></div>
          </div>
        </Link>
      </SidebarHeader>

      <div className="px-4 py-2 relative z-10">
        <Separator className="bg-gradient-to-r from-transparent via-border to-transparent" />
      </div>

      <SidebarContent className="relative z-10">
        {/* Home Section */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {homeSection.map((item, index) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      "h-12 relative overflow-hidden group transition-all duration-300 hover:scale-105",
                      "bg-background/80 dark:bg-slate-800/80 backdrop-blur-sm border border-border shadow-md",
                      "hover:bg-background/95 dark:hover:bg-slate-800/95 hover:border-emerald-500/70 hover:shadow-lg hover:shadow-emerald-500/20",
                      pathname === item.href && [
                        "bg-gradient-to-r from-emerald-200 to-blue-200 dark:from-emerald-800/50 dark:to-blue-800/50 border-emerald-500/70",
                        "shadow-lg shadow-emerald-500/30",
                        "before:absolute before:inset-0 before:bg-gradient-to-r before:from-emerald-600/20 before:to-blue-600/20",
                      ],
                    )}
                    isActive={pathname === item.href}
                  >
                    <Link href={item.href} className="flex items-center gap-3 w-full">
                      <div
                        className={cn(
                          "relative p-2 rounded-lg transition-all duration-300 shadow-sm",
                          "bg-background/95 dark:bg-slate-800/95 backdrop-blur-sm border border-border",
                          "group-hover:bg-gradient-to-r group-hover:from-emerald-500 group-hover:to-blue-500 group-hover:border-transparent group-hover:shadow-md",
                          pathname === item.href &&
                            "bg-gradient-to-r from-emerald-500 to-blue-500 border-transparent shadow-md",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "size-4 transition-all duration-300",
                            "text-foreground group-hover:text-white",
                            pathname === item.href && "text-white",
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-sm font-medium tracking-tight transition-all duration-300",
                          "text-foreground group-hover:text-foreground",
                          pathname === item.href && "text-foreground font-semibold",
                        )}
                      >
                        {item.label}
                      </span>

                      {/* Active indicator */}
                      {pathname === item.href && (
                        <div className="absolute right-2 w-2 h-2 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full animate-pulse shadow-sm"></div>
                      )}

                      {/* Hover glow effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 rounded-lg"></div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

        <div className="px-4 py-3 relative z-10">
          <Separator className="bg-gradient-to-r from-transparent via-slate-500/50 to-transparent" />
        </div>

        {/* Meetings, Agents, and Upgrade Section */}
        <SidebarGroup>
          <SidebarGroupContent>
            <SidebarMenu className="space-y-2">
              {firstSection.map((item, index) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      "h-12 relative overflow-hidden group transition-all duration-300 hover:scale-105",
                      "bg-background/80 dark:bg-slate-800/80 backdrop-blur-sm border border-border shadow-md",
                      "hover:bg-background/95 dark:hover:bg-slate-800/95 hover:border-emerald-500/70 hover:shadow-lg hover:shadow-emerald-500/20",
                      pathname === item.href && [
                        "bg-gradient-to-r from-emerald-200 to-blue-200 dark:from-emerald-800/50 dark:to-blue-800/50 border-emerald-500/70",
                        "shadow-lg shadow-emerald-500/30",
                        "before:absolute before:inset-0 before:bg-gradient-to-r before:from-emerald-600/20 before:to-blue-600/20",
                      ],
                    )}
                    isActive={pathname === item.href}
                  >
                    <Link href={item.href} className="flex items-center gap-3 w-full">
                      <div
                        className={cn(
                          "relative p-2 rounded-lg transition-all duration-300 shadow-sm",
                          "bg-background/95 dark:bg-slate-800/95 backdrop-blur-sm border border-border",
                          "group-hover:bg-gradient-to-r group-hover:from-emerald-500 group-hover:to-blue-500 group-hover:border-transparent group-hover:shadow-md",
                          pathname === item.href &&
                            "bg-gradient-to-r from-emerald-500 to-blue-500 border-transparent shadow-md",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "size-4 transition-all duration-300",
                            "text-foreground group-hover:text-white",
                            pathname === item.href && "text-white",
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-sm font-medium tracking-tight transition-all duration-300",
                          "text-foreground group-hover:text-foreground",
                          pathname === item.href && "text-foreground font-semibold",
                        )}
                      >
                        {item.label}
                      </span>

                      {/* Active indicator */}
                      {pathname === item.href && (
                        <div className="absolute right-2 w-2 h-2 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full animate-pulse shadow-sm"></div>
                      )}

                      {/* Hover glow effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 rounded-lg"></div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
              
              {/* Upgrade Button - directly below agents */}
              {upgradeSection.map((item, index) => (
                <SidebarMenuItem key={item.href}>
                  <SidebarMenuButton
                    asChild
                    className={cn(
                      "h-12 relative overflow-hidden group transition-all duration-300 hover:scale-105",
                      "bg-background/80 dark:bg-slate-800/80 backdrop-blur-sm border border-border shadow-md",
                      "hover:bg-background/95 dark:hover:bg-slate-800/95 hover:border-emerald-500/70 hover:shadow-lg hover:shadow-emerald-500/20",
                      pathname === item.href && [
                        "bg-gradient-to-r from-emerald-200 to-blue-200 dark:from-emerald-800/50 dark:to-blue-800/50 border-emerald-500/70",
                        "shadow-lg shadow-emerald-500/30",
                        "before:absolute before:inset-0 before:bg-gradient-to-r before:from-emerald-600/20 before:to-blue-600/20",
                      ],
                    )}
                    isActive={pathname === item.href}
                  >
                    <Link href={item.href} className="flex items-center gap-3 w-full">
                      <div
                        className={cn(
                          "relative p-2 rounded-lg transition-all duration-300 shadow-sm",
                          "bg-background/95 dark:bg-slate-800/95 backdrop-blur-sm border border-border",
                          "group-hover:bg-gradient-to-r group-hover:from-emerald-500 group-hover:to-blue-500 group-hover:border-transparent group-hover:shadow-md",
                          pathname === item.href &&
                            "bg-gradient-to-r from-emerald-500 to-blue-500 border-transparent shadow-md",
                        )}
                      >
                        <item.icon
                          className={cn(
                            "size-4 transition-all duration-300",
                            "text-foreground group-hover:text-white",
                            pathname === item.href && "text-white",
                          )}
                        />
                      </div>
                      <span
                        className={cn(
                          "text-sm font-medium tracking-tight transition-all duration-300",
                          "text-foreground group-hover:text-foreground",
                          pathname === item.href && "text-foreground font-semibold",
                        )}
                      >
                        {item.label}
                      </span>

                      {/* Active indicator */}
                      {pathname === item.href && (
                        <div className="absolute right-2 w-2 h-2 bg-gradient-to-r from-emerald-500 to-blue-500 rounded-full animate-pulse shadow-sm"></div>
                      )}

                      {/* Hover glow effect */}
                      <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300 bg-gradient-to-r from-emerald-500/10 to-blue-500/10 rounded-lg"></div>
                    </Link>
                  </SidebarMenuButton>
                </SidebarMenuItem>
              ))}
            </SidebarMenu>
          </SidebarGroupContent>
        </SidebarGroup>

      </SidebarContent>
              
      <SidebarFooter className="relative z-10 p-4">
        <div className="relative">
          <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/20 to-blue-500/20 rounded-xl blur"></div>
          <div className="relative bg-background/95 dark:bg-slate-800/95 backdrop-blur-xl border border-border rounded-xl p-3 hover:border-emerald-500/70 transition-all duration-300 hover:shadow-lg hover:shadow-emerald-500/20 shadow-md">
          
            <DashboardUserButton />
          </div>
        </div>
      </SidebarFooter>
    </Sidebar>
  )
}