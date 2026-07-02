import type { RoleName } from "@prisma/client";

export const ROLE_LABELS: Record<RoleName, string> = {
  SUPER_ADMIN: "مدير النظام",
  GENERAL_MANAGER: "المدير العام",
  DEPARTMENT_MANAGER: "مدير القسم",
  SALES_MANAGER: "مدير المبيعات",
  SALES_EMPLOYEE: "موظف مبيعات",
  LEGAL: "الشؤون القانونية",
  ARCHIVE_OFFICER: "موظف الأرشيف",
  VIEWER: "مشاهد",
};

const ADMIN_ROLES: RoleName[] = ["SUPER_ADMIN", "GENERAL_MANAGER"];
const MANAGER_ROLES: RoleName[] = ["SUPER_ADMIN", "GENERAL_MANAGER", "DEPARTMENT_MANAGER", "SALES_MANAGER"];

export function isAdmin(role: RoleName) {
  return ADMIN_ROLES.includes(role);
}

export function isManager(role: RoleName) {
  return MANAGER_ROLES.includes(role);
}

export function canApproveContracts(role: RoleName) {
  return ["SUPER_ADMIN", "GENERAL_MANAGER", "LEGAL", "DEPARTMENT_MANAGER"].includes(role);
}

export function canManageArchive(role: RoleName) {
  return ["SUPER_ADMIN", "ARCHIVE_OFFICER", "GENERAL_MANAGER"].includes(role);
}

export function canEdit(role: RoleName) {
  return role !== "VIEWER";
}
