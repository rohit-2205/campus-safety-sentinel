"use client" 

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { trackReport } from "@/lib/api-client"
import { Search, Shield, Clock, CheckCircle, AlertTriangle } from "lucide-react"

export function ReportTracker() {
  const [anonymousId, setAnonymousId] = useState("")
  const [report, setReport] = useState<any>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState("")

  const handleTrack = async () => {
    if (!anonymousId.trim()) {
      setError("Please enter your anonymous tracking ID")
      return
    }

    setLoading(true)
    setError("")

    try {
      const response = await trackReport(anonymousId.trim())
      if (response.success) {
        setReport(response.data)
      } else {
        setError(response.error || "Report not found")
        setReport(null)
      }
    } catch (err) {
      setError("Failed to track report. Please try again.")
      setReport(null)
    } finally {
      setLoading(false)
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "open":
        return AlertTriangle
      case "in-progress":
        return Clock
      case "resolved":
        return CheckCircle
      default:
        return Shield
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "open":
        return "destructive"
      case "in-progress":
        return "secondary"
      case "resolved":
        return "default"
      default:
        return "outline"
    }
  }

  return (
    <Card className="max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Search className="h-5 w-5" />
          Track Your Report
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <Input
            placeholder="Enter your anonymous tracking ID (e.g., ANON-123456)"
            value={anonymousId}
            onChange={(e) => setAnonymousId(e.target.value)}
            onKeyPress={(e) => e.key === "Enter" && handleTrack()}
          />
          <Button onClick={handleTrack} disabled={loading}>
            {loading ? "Tracking..." : "Track"}
          </Button>
        </div>

        {error && (
          <div className="p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-destructive text-sm">
            {error}
          </div>
        )}

        {report && (
          <div className="space-y-4">
            <div className="p-4 bg-muted/50 rounded-lg">
              <div className="flex items-center justify-between mb-4">
                <h3 className="font-semibold">Report Details</h3>
                <Badge variant="outline">{report.id}</Badge>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Location</p>
                  <p>{report.location}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Category</p>
                  <p className="capitalize">{report.category.replace("-", " ")}</p>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Priority</p>
                  <Badge
                    variant={
                      report.urgency === "high" ? "destructive" : report.urgency === "medium" ? "secondary" : "outline"
                    }
                  >
                    {report.urgency}
                  </Badge>
                </div>
                <div>
                  <p className="text-sm font-medium text-muted-foreground">Status</p>
                  <div className="flex items-center gap-2">
                    {(() => {
                      const StatusIcon = getStatusIcon(report.status)
                      return <StatusIcon className="h-4 w-4" />
                    })()}
                    <Badge variant={getStatusColor(report.status)}>{report.status.replace("-", " ")}</Badge>
                  </div>
                </div>
              </div>

              <div className="mt-4 pt-4 border-t">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="font-medium text-muted-foreground">Submitted</p>
                    <p>{new Date(report.createdAt).toLocaleString()}</p>
                  </div>
                  <div>
                    <p className="font-medium text-muted-foreground">Last Updated</p>
                    <p>{new Date(report.updatedAt).toLocaleString()}</p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 bg-primary/5 border border-primary/20 rounded-lg">
              <div className="flex items-start gap-3">
                <Shield className="h-5 w-5 text-primary mt-0.5" />
                <div>
                  <h4 className="font-semibold text-primary">Your Privacy is Protected</h4>
                  <p className="text-sm text-muted-foreground mt-1">
                    This tracking system maintains your anonymity. Only the report status and basic details are shown.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
//</merged_code>
