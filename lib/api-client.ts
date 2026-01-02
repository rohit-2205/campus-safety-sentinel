import type { ApiResponse, ReportSubmission } from "./types"

const API_BASE = "/api"

export async function submitReport(reportData: ReportSubmission): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE}/reports`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(reportData),
  })

  return response.json()
}

export async function trackReport(anonymousId: string): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE}/reports/track?id=${encodeURIComponent(anonymousId)}`)
  return response.json()
}

export async function getReports(): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE}/reports`)
  return response.json()
}

export async function analyzeText(description: string): Promise<ApiResponse> {
  const response = await fetch(`${API_BASE}/analyze`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify({ description }),
  })

  return response.json()
}
