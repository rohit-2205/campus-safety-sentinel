"use client"

import React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Shield, MapPin, AlertTriangle, Users, Wrench, Eye, Loader2 } from "lucide-react"
import { CampusMap } from "@/components/campus-map"
import { submitReport } from "@/lib/api-client"
import type { ReportSubmission } from "@/lib/types"

interface ReportData {
  description: string
  location: string
  category: string
  urgency: string
  coordinates?: { x: number; y: number }
}

export function ReportingInterface() {
  const [currentStep, setCurrentStep] = useState(0)
  const [reportData, setReportData] = useState<ReportData>({
    description: "",
    location: "",
    category: "",
    urgency: "medium",
  })
  const [useMapSelection, setUseMapSelection] = useState(false)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [submissionResult, setSubmissionResult] = useState<{
    success: boolean
    reportId?: string
    anonymousId?: string
    error?: string
  } | null>(null)

  const steps = [
    { title: "Welcome", icon: Shield },
    { title: "Report Details", icon: AlertTriangle },
    { title: "Location", icon: MapPin },
    { title: "Review & Submit", icon: Eye },
  ]

  const categories = [
    { value: "harassment", label: "Harassment or Discrimination", icon: Users },
    { value: "safety", label: "Safety Hazard", icon: AlertTriangle },
    { value: "maintenance", label: "Maintenance Issue", icon: Wrench },
    { value: "security", label: "Security Concern", icon: Shield },
    { value: "other", label: "Other", icon: AlertTriangle },
  ]

  const handleNext = () => {
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1)
    }
  }

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1)
    }
  }

  const handleSubmit = async () => {
    setIsSubmitting(true)

    try {
      const submission: ReportSubmission = {
        description: reportData.description,
        location: reportData.location,
        category: reportData.category,
        urgency: reportData.urgency,
        coordinates: reportData.coordinates,
      }

      const result = await submitReport(submission)

      if (result.success) {
        setSubmissionResult({
          success: true,
          reportId: result.data.reportId,
          anonymousId: result.data.anonymousId,
        })
      } else {
        setSubmissionResult({
          success: false,
          error: result.error || "Failed to submit report",
        })
      }
    } catch (error) {
      setSubmissionResult({
        success: false,
        error: "Network error. Please try again.",
      })
    } finally {
      setIsSubmitting(false)
    }
  }

  // Show success/error screen after submission
  if (submissionResult) {
    return (
      <div className="container mx-auto px-4 py-8 max-w-2xl">
        <Card>
          <CardContent className="pt-6 text-center">
            {submissionResult.success ? (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mx-auto">
                  <Shield className="h-8 w-8 text-primary" />
                </div>
                <h2 className="text-2xl font-bold text-primary">Report Submitted Successfully</h2>
                <p className="text-muted-foreground">
                  Your anonymous report has been received and automatically routed to the appropriate department.
                </p>
                <div className="bg-muted/50 p-4 rounded-lg">
                  <p className="font-medium mb-2">Your Anonymous Tracking ID:</p>
                  <Badge variant="outline" className="text-lg px-4 py-2">
                    {submissionResult.anonymousId}
                  </Badge>
                  <p className="text-sm text-muted-foreground mt-2">
                    Save this ID to track your report status. No personal information is stored.
                  </p>
                </div>
                <Button onClick={() => window.location.reload()} className="mt-4">
                  Submit Another Report
                </Button>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="w-16 h-16 bg-destructive/10 rounded-full flex items-center justify-center mx-auto">
                  <AlertTriangle className="h-8 w-8 text-destructive" />
                </div>
                <h2 className="text-2xl font-bold text-destructive">Submission Failed</h2>
                <p className="text-muted-foreground">{submissionResult.error}</p>
                <Button onClick={() => setSubmissionResult(null)} variant="outline">
                  Try Again
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto px-4 py-8 max-w-4xl">
      {/* Header */}
      <div className="text-center mb-8">
        <div className="flex items-center justify-center mb-4">
          <Shield className="h-12 w-12 text-primary mr-3" />
          <h1 className="text-4xl font-bold text-foreground">Campus Safety Sentinel</h1>
        </div>
        <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
          Report safety concerns anonymously. Your identity is never collected or stored.
        </p>
      </div>

      {/* Progress Indicator */}
      <div className="flex items-center justify-center mb-8">
        {steps.map((step, index) => {
          const Icon = step.icon
          return (
            <div key={index} className="flex items-center">
              <div
                className={`flex items-center justify-center w-10 h-10 rounded-full border-2 ${
                  index <= currentStep
                    ? "bg-primary border-primary text-primary-foreground"
                    : "bg-background border-border text-muted-foreground"
                }`}
              >
                <Icon className="h-5 w-5" />
              </div>
              {index < steps.length - 1 && (
                <div className={`w-16 h-0.5 mx-2 ${index < currentStep ? "bg-primary" : "bg-border"}`} />
              )}
            </div>
          )
        })}
      </div>

      {/* Step Content */}
      <Card className="mb-8">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            {React.createElement(steps[currentStep].icon, { className: "h-5 w-5" })}
            {steps[currentStep].title}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6">
          {currentStep === 0 && (
            <div className="space-y-6">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Your Safety Matters</h3>
                <p className="text-muted-foreground mb-6">
                  This platform allows you to report safety concerns completely anonymously. No personal information is
                  collected, and your report will be routed to the appropriate department automatically.
                </p>
              </div>

              <div className="grid md:grid-cols-3 gap-4">
                <Card className="border-primary/20">
                  <CardContent className="pt-6 text-center">
                    <Shield className="h-8 w-8 text-primary mx-auto mb-2" />
                    <h4 className="font-semibold mb-2">100% Anonymous</h4>
                    <p className="text-sm text-muted-foreground">No login required. No personal data collected.</p>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardContent className="pt-6 text-center">
                    <AlertTriangle className="h-8 w-8 text-primary mx-auto mb-2" />
                    <h4 className="font-semibold mb-2">Fast Response</h4>
                    <p className="text-sm text-muted-foreground">Reports are automatically routed to the right team.</p>
                  </CardContent>
                </Card>

                <Card className="border-primary/20">
                  <CardContent className="pt-6 text-center">
                    <Eye className="h-8 w-8 text-primary mx-auto mb-2" />
                    <h4 className="font-semibold mb-2">Track Progress</h4>
                    <p className="text-sm text-muted-foreground">Get an anonymous ID to check your report status.</p>
                  </CardContent>
                </Card>
              </div>
            </div>
          )}

          {currentStep === 1 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="category" className="text-base font-medium">
                  What type of issue are you reporting?
                </Label>
                <Select
                  value={reportData.category}
                  onValueChange={(value) => setReportData({ ...reportData, category: value })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue placeholder="Select a category" />
                  </SelectTrigger>
                  <SelectContent>
                    {categories.map((category) => {
                      const Icon = category.icon
                      return (
                        <SelectItem key={category.value} value={category.value}>
                          <div className="flex items-center gap-2">
                            <Icon className="h-4 w-4" />
                            {category.label}
                          </div>
                        </SelectItem>
                      )
                    })}
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label htmlFor="description" className="text-base font-medium">
                  Describe the issue
                </Label>
                <Textarea
                  id="description"
                  placeholder="Please provide as much detail as possible about what happened, when it occurred, and any other relevant information..."
                  value={reportData.description}
                  onChange={(e) => setReportData({ ...reportData, description: e.target.value })}
                  className="mt-2 min-h-32"
                />
              </div>

              <div>
                <Label htmlFor="urgency" className="text-base font-medium">
                  How urgent is this issue?
                </Label>
                <Select
                  value={reportData.urgency}
                  onValueChange={(value) => setReportData({ ...reportData, urgency: value })}
                >
                  <SelectTrigger className="mt-2">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="low">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-green-100 text-green-800">
                          Low
                        </Badge>
                        <span>Can be addressed within a few days</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="medium">
                      <div className="flex items-center gap-2">
                        <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                          Medium
                        </Badge>
                        <span>Should be addressed within 24 hours</span>
                      </div>
                    </SelectItem>
                    <SelectItem value="high">
                      <div className="flex items-center gap-2">
                        <Badge variant="destructive">High</Badge>
                        <span>Requires immediate attention</span>
                      </div>
                    </SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}

          {currentStep === 2 && (
            <div className="space-y-6">
              <div>
                <Label htmlFor="location" className="text-base font-medium">
                  Where did this occur?
                </Label>
                <div className="flex gap-2 mt-2 mb-4">
                  <Button
                    type="button"
                    variant={!useMapSelection ? "default" : "outline"}
                    size="sm"
                    onClick={() => setUseMapSelection(false)}
                  >
                    Text Input
                  </Button>
                  <Button
                    type="button"
                    variant={useMapSelection ? "default" : "outline"}
                    size="sm"
                    onClick={() => setUseMapSelection(true)}
                  >
                    Interactive Map
                  </Button>
                </div>
                {useMapSelection ? (
                  <CampusMap
                    onLocationSelect={(location) => setReportData({ ...reportData, location })}
                    selectedLocation={reportData.location}
                  />
                ) : (
                  <>
                    <Input
                      id="location"
                      placeholder="e.g., Library 2nd floor, Student Center cafeteria, Parking Lot B..."
                      value={reportData.location}
                      onChange={(e) => setReportData({ ...reportData, location: e.target.value })}
                      className="mt-2"
                    />
                    <p className="text-sm text-muted-foreground mt-2">
                      Be as specific as possible to help responders locate the issue quickly.
                    </p>
                  </>
                )}
              </div>
            </div>
          )}

          {currentStep === 3 && (
            <div className="space-y-6">
              <div className="bg-muted/50 p-6 rounded-lg">
                <h3 className="font-semibold mb-4">Review Your Report</h3>
                <div className="space-y-3">
                  <div>
                    <span className="font-medium">Category:</span>
                    <span className="ml-2">
                      {categories.find((c) => c.value === reportData.category)?.label || "Not selected"}
                    </span>
                  </div>
                  <div>
                    <span className="font-medium">Location:</span>
                    <span className="ml-2">{reportData.location || "Not specified"}</span>
                  </div>
                  <div>
                    <span className="font-medium">Urgency:</span>
                    <Badge
                      className="ml-2"
                      variant={
                        reportData.urgency === "high"
                          ? "destructive"
                          : reportData.urgency === "medium"
                            ? "secondary"
                            : "outline"
                      }
                    >
                      {reportData.urgency}
                    </Badge>
                  </div>
                  <div>
                    <span className="font-medium">Description:</span>
                    <p className="mt-1 text-sm bg-background p-3 rounded border">
                      {reportData.description || "No description provided"}
                    </p>
                  </div>
                </div>
              </div>

              <Card className="border-primary/20 bg-primary/5">
                <CardContent className="pt-6">
                  <div className="flex items-start gap-3">
                    <Shield className="h-5 w-5 text-primary mt-0.5" />
                    <div>
                      <h4 className="font-semibold text-primary">Your Privacy is Protected</h4>
                      <p className="text-sm text-muted-foreground mt-1">
                        This report will be submitted completely anonymously. You will receive a tracking ID to check
                        the status of your report.
                      </p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Navigation */}
      <div className="flex justify-between">
        <Button variant="outline" onClick={handlePrevious} disabled={currentStep === 0 || isSubmitting}>
          Previous
        </Button>

        {currentStep < steps.length - 1 ? (
          <Button
            onClick={handleNext}
            disabled={
              (currentStep === 1 && (!reportData.category || !reportData.description)) ||
              (currentStep === 2 && !reportData.location) ||
              isSubmitting
            }
          >
            Next
          </Button>
        ) : (
          <Button onClick={handleSubmit} className="bg-primary hover:bg-primary/90" disabled={isSubmitting}>
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Submitting...
              </>
            ) : (
              "Submit Report"
            )}
          </Button>
        )}
      </div>
    </div>
  )
}
