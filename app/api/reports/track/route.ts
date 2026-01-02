import { type NextRequest, NextResponse } from "next/server"
import { getReportByAnonymousId } from "@/lib/report-processor"
import type { ApiResponse } from "@/lib/types"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const anonymousId = searchParams.get("id")

    if (!anonymousId) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Anonymous ID is required",
        },
        { status: 400 },
      )
    }

    const report = await getReportByAnonymousId(anonymousId)

    if (!report) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Report not found",
        },
        { status: 404 },
      )
    }

    // Return limited information for privacy
    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        id: report.id,
        status: report.status,
        location: report.location,
        category: report.category,
        urgency: report.urgency,
        createdAt: report.createdAt,
        updatedAt: report.updatedAt,
        assignedDepartment: report.assignedDepartment,
      },
    })
  } catch (error) {
    console.error("Error tracking report:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
