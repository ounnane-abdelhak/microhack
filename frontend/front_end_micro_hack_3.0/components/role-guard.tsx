"use client"

import { useEffect } from "react"
import { useRouter } from "next/navigation"
import type { UserRole } from "@/lib/types"
import { useAuth } from "@/lib/auth-context"
import { roleToPath } from "@/lib/role-routing"
import { ForbiddenAccess } from "@/components/ui/forbidden-access"

export function RoleGuard({
  role,
  children,
}: {
  role: UserRole
  children: React.ReactNode
}) {
  const router = useRouter()
  const { user, isAuthenticated, isLoading } = useAuth()

  useEffect(() => {
    if (isLoading) return
    if (!isAuthenticated) {
      router.replace("/signin")
    }
  }, [isAuthenticated, router, isLoading])

  if (isLoading) {
    return null
  }

  if (!isAuthenticated || !user) {
    return null
  }

  if (user.role !== role) {
    return <ForbiddenAccess />
  }

  return <>{children}</>
}

