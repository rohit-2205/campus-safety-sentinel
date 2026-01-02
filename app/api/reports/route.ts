import { type NextRequest, NextResponse } from "next/server"
import { processReport, getReports } from "@/lib/report-processor"
import type { ApiResponse, ReportSubmission } from "@/lib/types"

export async function POST(request: NextRequest) {
  try {
    const body: ReportSubmission = await request.json()

    // Validate required fields
    if (!body.description || !body.location || !body.category || !body.urgency) {
      return NextResponse.json<ApiResponse>(
        {
          success: false,
          error: "Missing required fields: description, location, category, urgency",
        },
        { status: 400 },
      )
    }

    // Process the report
    const report = await processReport(body)

    return NextResponse.json<ApiResponse>({
      success: true,
      data: {
        reportId: report.id,
        anonymousId: report.anonymousId,
        assignedDepartment: report.assignedDepartment,
        status: report.status,
      },
      message: "Report submitted successfully",
    })
  } catch (error) {
    console.error("Error processing report:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}

export async function GET() {
  try {
    const reports = await getReports()

    // Return public data only (no sensitive information)
    const publicReports = reports.map((report) => ({
      id: report.id,
      location: report.location,
      category: report.category,
      urgency: report.urgency,
      status: report.status,
      coordinates: report.coordinates,
      createdAt: report.createdAt,
      assignedDepartment: report.assignedDepartment,
    }))

    return NextResponse.json<ApiResponse>({
      success: true,
      data: publicReports,
    })
  } catch (error) {
    console.error("Error fetching reports:", error)
    return NextResponse.json<ApiResponse>(
      {
        success: false,
        error: "Internal server error",
      },
      { status: 500 },
    )
  }
}
