import type { Department } from "./types"

export const departments: Department[] = [
  {
    id: "facilities",
    name: "Facilities & Maintenance",
    email: "facilities@campus.edu",
    categories: ["maintenance"],
    responseTime: 24,
  },
  {
    id: "security",
    name: "Campus Security",
    email: "security@campus.edu",
    categories: ["security", "safety", "harassment"],
    responseTime: 2,
  },
  {
    id: "counseling",
    name: "Student Counseling Services",
    email: "counseling@campus.edu",
    categories: ["harassment"],
    responseTime: 4,
  },
  {
    id: "administration",
    name: "Campus Administration",
    email: "admin@campus.edu",
    categories: ["other"],
    responseTime: 48,
  },
]

export function getAssignedDepartment(category: string, urgency: string): Department {
  // High urgency reports always go to security first
  if (urgency === "high") {
    return departments.find((d) => d.id === "security") || departments[0]
  }

  // Find department that handles this category
  const assignedDept = departments.find((dept) => dept.categories.includes(category))

  return assignedDept || departments.find((d) => d.id === "administration")!
}
