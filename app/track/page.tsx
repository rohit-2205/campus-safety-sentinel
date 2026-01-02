import { ReportTracker } from "@/components/report-tracker"

export default function TrackPage() {
  return (
    <div className="container mx-auto px-4 py-8">
      <div className="text-center mb-8">
        <h1 className="text-3xl font-bold text-foreground mb-2">Track Your Report</h1>
        <p className="text-muted-foreground">Enter your anonymous tracking ID to check the status of your report</p>
      </div>
      <ReportTracker />
    </div>
  )
}
