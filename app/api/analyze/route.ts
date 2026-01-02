import { type NextRequest, NextResponse } from "next/server"
import { analyzeReportText, clusterReports, analyzeTrends, getReports } from "@/lib/report-processor"
import type { ApiResponse } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const { description, location, action } = await request.json()

    if (action === "cluster") {
      const reportsResponse = await getReports()
      const clusters = clusterReports(reportsResponse)

      return NextResponse.json<ApiResponse>({
        success: true,
        data: { clusters },
      })
    }

    if (action === "trends") {
      const { timeframe = 30 } = await request.json()
      const reportsResponse = await getReports()
      const trends = analyzeTrends(reportsResponse, timeframe)

      return NextResponse.json<ApiResponse>({
        success: true,
        data: { trends },
      })
    }

    // Default text analysis
    if (!description || typeof description !== "string") {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Description text is required",
        },
        { status: 400 },
      )
    }

    const analysis = analyzeReportText(description, location || "")

    return NextResponse.json<ApiResponse>({
      success: true,
      data: analysis,
    })
  } catch (error) {
    console.error("Error analyzing text:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
