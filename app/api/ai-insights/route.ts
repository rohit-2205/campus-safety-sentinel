import { NextResponse } from "next/server"
import { getReports } from "@/lib/report-processor"
import { clusterReports, analyzeTrends, generateSafetyInsights } from "@/lib/ai-analysis-engine"
import type { ApiResponse } from "@/lib/types"

export async function GET() {
  try {
    const reports = await getReports()

    // Generate AI insights
    const clusters = clusterReports(reports)
    const trends = analyzeTrends(reports, 30)
    const insights = generateSafetyInsights(reports, clusters, trends)

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        clusters,
        trends,
        insights,
        summary: {
          totalReports: reports.length,
          clustersFound: clusters.length,
          criticalInsights: insights.filter((i) => i.severity === "critical").length,
          lastAnalysis: new Date().toISOString(),
        },
      },
    })
  } catch (error) {
    console.error("Error generating AI insights:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Failed to generate AI insights",
      },
      { status: 500 },
    )
  }
}
