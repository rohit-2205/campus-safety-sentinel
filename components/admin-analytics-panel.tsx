"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { AlertTriangle, TrendingUp, Clock, Download, BarChart3, Activity, MapPin, UserCheck } from "lucide-react"

interface AdminMetrics {
  totalReports: number
  activeReports: number
  resolvedReports: number
  averageResponseTime: number
  reportsByCategory: Record<string, number>
  reportsByLocation: Record<string, number>
  reportsByUrgency: Record<string, number>
  monthlyTrends: Array<{ month: string; reports: number; resolved: number }>
  departmentPerformance: Array<{ department: string; assigned: number; resolved: number; avgTime: number }>
  systemHealth: {
    uptime: number
    responseTime: number
    errorRate: number
  }
}

export function AdminAnalyticsPanel() {
  const [metrics, setMetrics] = useState<AdminMetrics | null>(null)
  const [loading, setLoading] = useState(true)
  const [dateRange, setDateRange] = useState("30")
  const [selectedDepartment, setSelectedDepartment] = useState("all")

  useEffect(() => {
    fetchAdminMetrics()
  }, [dateRange, selectedDepartment])

  const fetchAdminMetrics = async () => {
    setLoading(true)
    try {
      // Mock admin metrics data
      const mockMetrics: AdminMetrics = {
        totalReports: 1247,
        activeReports: 89,
        resolvedReports: 1158,
        averageResponseTime: 4.2,
        reportsByCategory: {
          harassment: 234,
          "safety-hazard": 189,
          theft: 156,
          vandalism: 134,
          "suspicious-activity": 298,
          emergency: 67,
          other: 169,
        },
        reportsByLocation: {
          Library: 198,
          "Student Center": 167,
          "Dormitory A": 145,
          "Parking Lot B": 123,
          "Science Building": 156,
          Gymnasium: 89,
          "Campus Grounds": 234,
          Other: 135,
        },
        reportsByUrgency: {
          low: 623,
          medium: 456,
          high: 168,
        },
        monthlyTrends: [
          { month: "Jan", reports: 98, resolved: 94 },
          { month: "Feb", reports: 87, resolved: 85 },
          { month: "Mar", reports: 112, resolved: 108 },
          { month: "Apr", reports: 134, resolved: 129 },
          { month: "May", reports: 156, resolved: 151 },
          { month: "Jun", reports: 143, resolved: 140 },
        ],
        departmentPerformance: [
          { department: "Campus Security", assigned: 456, resolved: 434, avgTime: 3.2 },
          { department: "Facilities", assigned: 234, resolved: 228, avgTime: 5.1 },
          { department: "Student Affairs", assigned: 189, resolved: 182, avgTime: 4.8 },
          { department: "IT Support", assigned: 67, resolved: 65, avgTime: 2.9 },
          { department: "Administration", assigned: 301, resolved: 249, avgTime: 6.3 },
        ],
        systemHealth: {
          uptime: 99.8,
          responseTime: 245,
          errorRate: 0.12,
        },
      }

      setTimeout(() => {
        setMetrics(mockMetrics)
        setLoading(false)
      }, 1000)
    } catch (error) {
      console.error("Failed to fetch admin metrics:", error)
      setLoading(false)
    }
  }

  const exportData = (type: string) => {
    // Mock export functionality
    console.log(`Exporting ${type} data...`)
    alert(`${type} data export started. You will receive an email when ready.`)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <Activity className="h-8 w-8 animate-spin mx-auto mb-2" />
          <p>Loading admin analytics...</p>
        </div>
      </div>
    )
  }

  if (!metrics) {
    return (
      <div className="text-center py-8">
        <AlertTriangle className="h-8 w-8 mx-auto mb-2 text-destructive" />
        <p>Failed to load admin metrics</p>
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header Controls */}
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Admin Analytics</h2>
          <p className="text-muted-foreground">Comprehensive system overview and management</p>
        </div>
        <div className="flex gap-2">
          <Select value={dateRange} onValueChange={setDateRange}>
            <SelectTrigger className="w-32">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="7">Last 7 days</SelectItem>
              <SelectItem value="30">Last 30 days</SelectItem>
              <SelectItem value="90">Last 90 days</SelectItem>
              <SelectItem value="365">Last year</SelectItem>
            </SelectContent>
          </Select>
          <Button variant="outline" onClick={() => exportData("All Reports")}>
            <Download className="h-4 w-4 mr-2" />
            Export
          </Button>
        </div>
      </div>

      {/* System Health */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Activity className="h-5 w-5" />
            System Health
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{metrics.systemHealth.uptime}%</div>
              <p className="text-sm text-muted-foreground">Uptime</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">{metrics.systemHealth.responseTime}ms</div>
              <p className="text-sm text-muted-foreground">Avg Response Time</p>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold text-green-600">{metrics.systemHealth.errorRate}%</div>
              <p className="text-sm text-muted-foreground">Error Rate</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Total Reports</p>
                <p className="text-2xl font-bold">{metrics.totalReports.toLocaleString()}</p>
              </div>
              <BarChart3 className="h-8 w-8 text-primary" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Active Reports</p>
                <p className="text-2xl font-bold text-orange-600">{metrics.activeReports}</p>
              </div>
              <AlertTriangle className="h-8 w-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Resolved Reports</p>
                <p className="text-2xl font-bold text-green-600">{metrics.resolvedReports.toLocaleString()}</p>
              </div>
              <UserCheck className="h-8 w-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-muted-foreground">Avg Response Time</p>
                <p className="text-2xl font-bold">{metrics.averageResponseTime}h</p>
              </div>
              <Clock className="h-8 w-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Detailed Analytics Tabs */}
      <Tabs defaultValue="categories" className="space-y-4">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="categories">Categories</TabsTrigger>
          <TabsTrigger value="locations">Locations</TabsTrigger>
          <TabsTrigger value="departments">Departments</TabsTrigger>
          <TabsTrigger value="trends">Trends</TabsTrigger>
        </TabsList>

        <TabsContent value="categories" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Reports by Category</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(metrics.reportsByCategory).map(([category, count]) => (
                  <div key={category} className="flex items-center justify-between">
                    <span className="capitalize">{category.replace("-", " ")}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div
                          className="bg-primary h-2 rounded-full"
                          style={{ width: `${(count / Math.max(...Object.values(metrics.reportsByCategory))) * 100}%` }}
                        />
                      </div>
                      <span className="font-medium w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="locations" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MapPin className="h-5 w-5" />
                Reports by Location
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {Object.entries(metrics.reportsByLocation).map(([location, count]) => (
                  <div key={location} className="flex items-center justify-between">
                    <span>{location}</span>
                    <div className="flex items-center gap-2">
                      <div className="w-32 bg-muted rounded-full h-2">
                        <div
                          className="bg-blue-500 h-2 rounded-full"
                          style={{ width: `${(count / Math.max(...Object.values(metrics.reportsByLocation))) * 100}%` }}
                        />
                      </div>
                      <span className="font-medium w-12 text-right">{count}</span>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="departments" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Department Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.departmentPerformance.map((dept) => (
                  <div key={dept.department} className="p-4 border rounded-lg">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium">{dept.department}</h4>
                      <Badge variant="outline">{((dept.resolved / dept.assigned) * 100).toFixed(1)}% resolved</Badge>
                    </div>
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-muted-foreground">Assigned</p>
                        <p className="font-medium">{dept.assigned}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Resolved</p>
                        <p className="font-medium text-green-600">{dept.resolved}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Avg Time</p>
                        <p className="font-medium">{dept.avgTime}h</p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="trends" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="h-5 w-5" />
                Monthly Trends
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {metrics.monthlyTrends.map((trend) => (
                  <div key={trend.month} className="flex items-center justify-between p-3 border rounded">
                    <span className="font-medium">{trend.month}</span>
                    <div className="flex items-center gap-4">
                      <div className="text-sm">
                        <span className="text-muted-foreground">Reports: </span>
                        <span className="font-medium">{trend.reports}</span>
                      </div>
                      <div className="text-sm">
                        <span className="text-muted-foreground">Resolved: </span>
                        <span className="font-medium text-green-600">{trend.resolved}</span>
                      </div>
                      <Badge variant="outline">{((trend.resolved / trend.reports) * 100).toFixed(1)}%</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
