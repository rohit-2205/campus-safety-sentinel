export interface Report {
  id: string
  description: string
  location: string
  category: "harassment" | "safety" | "maintenance" | "security" | "other"
  urgency: "low" | "medium" | "high"
  status: "open" | "in-progress" | "resolved"
  coordinates?: { x: number; y: number }
  attachments?: string[]
  createdAt: Date
  updatedAt: Date
  assignedDepartment?: string
  anonymousId: string
}

export interface Department {
  id: string
  name: string
  email: string
  categories: string[]
  responseTime: number // in hours
}

export interface ReportSubmission {
  description: string
  location: string
  category: string
  urgency: string
  coordinates?: { x: number; y: number }
}

export interface ApiResponse<T = any> {
  success: boolean
  data?: T
  error?: string
  message?: string
}
