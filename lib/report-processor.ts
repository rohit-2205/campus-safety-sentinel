import type { Report, ReportSubmission } from "./types"
import { getAssignedDepartment } from "./departments"
import { aiEngine, analyzeReportWithAI, type AIAnalysis } from "./ai-analysis-engine"
import { notifyNewReport, notifyStatusChange } from "./notification-system"

// Mock database - in production this would be a real database
const mockReports: Report[] = [
  {
    id: "SR-A1B2C3",
    anonymousId: "ANON-123456",
    description: "Broken lighting in parking lot creating safety hazard",
    location: "Parking Lot B",
    category: "safety",
    urgency: "high",
    status: "open",
    coordinates: { x: 480, y: 180 },
    assignedDepartment: "security",
    createdAt: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    updatedAt: new Date(Date.now() - 2 * 60 * 60 * 1000),
  },
  {
    id: "SR-D4E5F6",
    anonymousId: "ANON-789012",
    description: "Water leak in library ceiling",
    location: "Main Library",
    category: "maintenance",
    urgency: "medium",
    status: "in-progress",
    coordinates: { x: 200, y: 150 },
    assignedDepartment: "facilities",
    createdAt: new Date(Date.now() - 4 * 60 * 60 * 1000), // 4 hours ago
    updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000), // 1 hour ago
  },
  {
    id: "SR-G7H8I9",
    anonymousId: "ANON-345678",
    description: "Suspicious individual loitering near student center",
    location: "Student Center",
    category: "security",
    urgency: "low",
    status: "resolved",
    coordinates: { x: 350, y: 200 },
    assignedDepartment: "security",
    createdAt: new Date(Date.now() - 6 * 60 * 60 * 1000), // 6 hours ago
    updatedAt: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
  },
]

export function generateReportId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let result = "SR-"
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export function generateAnonymousId(): string {
  const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789"
  let result = "ANON-"
  for (let i = 0; i < 6; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length))
  }
  return result
}

export async function processReport(submission: ReportSubmission): Promise<Report & { aiAnalysis: AIAnalysis }> {
  // Simulate AI processing delay
  await new Promise((resolve) => setTimeout(resolve, 100))

  const reportId = generateReportId()
  const anonymousId = generateAnonymousId()

  const aiAnalysis = analyzeReportWithAI(submission.description, submission.location)

  // Use AI suggestions for better categorization and urgency
  const finalCategory = aiAnalysis.confidence > 0.7 ? aiAnalysis.suggestedCategory : submission.category
  const finalUrgency = aiAnalysis.urgencyScore >= 3 ? "high" : aiAnalysis.urgencyScore >= 2 ? "medium" : "low"

  const assignedDept = getAssignedDepartment(finalCategory, finalUrgency)

  const report: Report = {
    id: reportId,
    anonymousId,
    description: submission.description,
    location: submission.location,
    category: finalCategory as Report["category"],
    urgency: finalUrgency as Report["urgency"],
    status: "open",
    coordinates: submission.coordinates,
    assignedDepartment: assignedDept.id,
    createdAt: new Date(),
    updatedAt: new Date(),
  }

  // Add to mock database
  mockReports.unshift(report)

  await notifyNewReport(report, aiAnalysis)

  // Enhanced notification with AI insights
  console.log(`[AI ANALYSIS] Report ${reportId} analyzed with ${(aiAnalysis.confidence * 100).toFixed(1)}% confidence`)
  console.log(`[AI INSIGHTS] Risk Level: ${aiAnalysis.riskLevel}, Keywords: ${aiAnalysis.keywords.join(", ")}`)
  console.log(`[NOTIFICATION] Report ${reportId} assigned to ${assignedDept.name}`)

  return { ...report, aiAnalysis }
}

export async function getReports(): Promise<Report[]> {
  // Simulate database query delay
  await new Promise((resolve) => setTimeout(resolve, 50))
  return [...mockReports]
}

export async function getReportByAnonymousId(anonymousId: string): Promise<Report | null> {
  await new Promise((resolve) => setTimeout(resolve, 50))
  return mockReports.find((report) => report.anonymousId === anonymousId) || null
}

export async function updateReportStatus(reportId: string, status: Report["status"]): Promise<Report | null> {
  await new Promise((resolve) => setTimeout(resolve, 50))

  const reportIndex = mockReports.findIndex((report) => report.id === reportId)
  if (reportIndex === -1) return null

  const oldStatus = mockReports[reportIndex].status

  mockReports[reportIndex] = {
    ...mockReports[reportIndex],
    status,
    updatedAt: new Date(),
  }

  await notifyStatusChange(mockReports[reportIndex], oldStatus, status)

  return mockReports[reportIndex]
}

export function analyzeReportText(description: string, location = ""): AIAnalysis {
  return aiEngine.analyzeReportText(description, location)
}

export function clusterReports(reports: Report[]) {
  return aiEngine.clusterReports(reports)
}

export function analyzeTrends(reports: Report[], timeframeDays = 30) {
  return aiEngine.analyzeTrends(reports, timeframeDays)
}
