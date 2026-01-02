"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Brain, TrendingUp, AlertTriangle, Lightbulb, RefreshCw, Target } from "lucide-react"

interface AIInsight {
  type: "pattern" | "anomaly" | "trend" | "recommendation"
  title: string
  description: string
  severity: "info" | "warning" | "critical"
  actionItems: string[]
  affectedAreas: string[]
  confidence: number
}

interface TrendData {
  timeframe: string
  totalReports: number
  categoryTrends: Record<string, { count: number; change: number }>
  locationHotspots: Array<{ location: string; count: number; severity: number }>
  predictions: Array<{ metric: string; prediction: string; confidence: number }>
}

export function AIInsightsPanel() {
  const [insights, setInsights] = useState<AIInsight[]>([])
  const [trends, setTrends] = useState<TrendData | null>(null)
  const [loading, setLoading] = useState(true)
  const [lastUpdated, setLastUpdated] = useState<Date>(new Date())

  const fetchInsights = async () => {
    try {
      const response = await fetch("/api/ai-insights")
      const data = await response.json()

      if (data.success) {
        setInsights(data.data.insights)
        setTrends(data.data.trends)
        setLastUpdated(new Date())
      }
    } catch (error) {
      console.error("Failed to fetch AI insights:", error)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
    const interval = setInterval(fetchInsights, 60000) // Update every minute
    return () => clearInterval(interval)
  }, [])

  const getSeverityColor = (severity: string) => {
    switch (severity) {
      case "critical":
        return "destructive"
      case "warning":
        return "secondary"
      case "info":
        return "outline"
      default:
        return "outline"
    }
  }

  const getTypeIcon = (type: string) => {
    switch (type) {
      case "pattern":
        return Target
      case "anomaly":
        return AlertTriangle
      case "trend":
        return TrendingUp
      case "recommendation":
        return Lightbulb
      default:
        return Brain
    }
  }

  if (loading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="flex items-center justify-center py-8">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            Analyzing reports with AI...
          </div>
        </CardContent>
      </Card>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Brain className="h-6 w-6 text-primary" />
          <h2 className="text-2xl font-bold">AI Safety Insights</h2>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-sm text-muted-foreground">Last updated: {lastUpdated.toLocaleTimeString()}</span>
          <Button onClick={fetchInsights} disabled={loading} variant="outline" size="sm">
            <RefreshCw className={`h-4 w-4 mr-2 ${loading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Trends Overview */}
      {trends && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Trend Analysis ({trends.timeframe})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <h4 className="font-semibold mb-2">Category Changes</h4>
                <div className="space-y-2">
                  {Object.entries(trends.categoryTrends).map(([category, data]) => (
                    <div key={category} className="flex items-center justify-between text-sm">
                      <span className="capitalize">{category}</span>
                      <div className="flex items-center gap-2">
                        <span>{data.count}</span>
                        <Badge variant={data.change > 0 ? "destructive" : data.change < 0 ? "default" : "outline"}>
                          {data.change > 0 ? "+" : ""}
                          {data.change.toFixed(1)}%
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">Location Hotspots</h4>
                <div className="space-y-2">
                  {trends.locationHotspots.slice(0, 5).map((hotspot, index) => (
                    <div key={index} className="flex items-center justify-between text-sm">
                      <span className="truncate">{hotspot.location}</span>
                      <Badge variant="outline">{hotspot.count}</Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div>
                <h4 className="font-semibold mb-2">AI Predictions</h4>
                <div className="space-y-2">
                  {trends.predictions.map((prediction, index) => (
                    <div key={index} className="text-sm">
                      <div className="font-medium">{prediction.metric}</div>
                      <div className="flex items-center justify-between">
                        <span className="text-muted-foreground">{prediction.prediction}</span>
                        <Badge variant="outline">{(prediction.confidence * 100).toFixed(0)}%</Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* AI Insights */}
      <div className="grid gap-4">
        {insights.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center py-8">
              <Brain className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">No significant patterns or anomalies detected.</p>
              <p className="text-sm text-muted-foreground mt-2">AI is continuously monitoring for safety insights.</p>
            </CardContent>
          </Card>
        ) : (
          insights.map((insight, index) => {
            const TypeIcon = getTypeIcon(insight.type)
            return (
              <Card key={index} className={insight.severity === "critical" ? "border-destructive" : ""}>
                <CardHeader>
                  <CardTitle className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TypeIcon className="h-5 w-5" />
                      {insight.title}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant={getSeverityColor(insight.severity)}>{insight.severity}</Badge>
                      <Badge variant="outline">{(insight.confidence * 100).toFixed(0)}% confidence</Badge>
                    </div>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-muted-foreground mb-4">{insight.description}</p>

                  {insight.affectedAreas.length > 0 && (
                    <div className="mb-4">
                      <h4 className="font-semibold mb-2">Affected Areas:</h4>
                      <div className="flex flex-wrap gap-2">
                        {insight.affectedAreas.map((area, i) => (
                          <Badge key={i} variant="outline">
                            {area}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <div>
                    <h4 className="font-semibold mb-2">Recommended Actions:</h4>
                    <ul className="list-disc list-inside space-y-1 text-sm">
                      {insight.actionItems.map((action, i) => (
                        <li key={i} className="text-muted-foreground">
                          {action}
                        </li>
                      ))}
                    </ul>
                  </div>
                </CardContent>
              </Card>
            )
          })
        )}
      </div>
    </div>
  )
}
