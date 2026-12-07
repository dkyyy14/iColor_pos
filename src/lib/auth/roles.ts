export const APP_ROLES = ["Admin", "Owner", "Kasir", "Teknisi"] as const

export type AppRole = (typeof APP_ROLES)[number]

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && APP_ROLES.includes(value as AppRole)
}

export function homePathForRole(role: AppRole) {
  if (role === "Teknisi") return "/services"
  if (role === "Kasir") return "/customers"
  return "/dashboard"
}

function matchesPath(pathname: string, basePath: string) {
  return pathname === basePath || pathname.startsWith(`${basePath}/`)
}

export function canAccessPath(role: AppRole, pathname: string) {
  if (role === "Admin" || role === "Owner") return true

  if (role === "Kasir") {
    return ["/customers", "/transactions", "/invoice"].some((path) =>
      matchesPath(pathname, path),
    )
  }

  return matchesPath(pathname, "/services")
}
