import type { Report } from "./types"

export interface AIAnalysis {
  confidence: number
  suggestedCategory: string
  urgencyScore: number
  sentimentScore: number
  keywords: string[]
  entities: string[]
  riskLevel: "low" | "medium" | "high" | "critical"
  recommendations: string[]
  similarReports: string[]
}

export interface ReportCluster {
  id: string
  reports: string[]
  commonKeywords: string[]
  location: string
  category: string
  severity: number
  pattern: string
  recommendation: string
}

export interface TrendAnalysis {
  timeframe: string
  totalReports: number
  categoryTrends: Record<string, { count: number; change: number }>
  locationHotspots: Array<{ location: string; count: number; severity: number }>
  urgencyDistribution: Record<string, number>
  resolutionTimes: Record<string, number>
  predictions: Array<{ metric: string; prediction: string; confidence: number }>
}

export interface SafetyInsight {
  type: "pattern" | "anomaly" | "trend" | "recommendation"
  title: string
  description: string
  severity: "info" | "warning" | "critical"
  actionItems: string[]
  affectedAreas: string[]
  confidence: number
}

// Advanced text preprocessing
function preprocessText(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^\w\s]/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2)
    .filter((word) => !["the", "and", "or", "but", "in", "on", "at", "to", "for", "of", "with", "by"].includes(word))
}

// Enhanced keyword extraction with weights
function extractKeywords(text: string): Array<{ word: string; weight: number }> {
  const words = preprocessText(text)
  const wordCount: Record<string, number> = {}

  words.forEach((word) => {
    wordCount[word] = (wordCount[word] || 0) + 1
  })

  // Weight important safety-related terms higher
  const safetyTerms = [
    "dangerous",
    "unsafe",
    "hazard",
    "risk",
    "emergency",
    "urgent",
    "threat",
    "violence",
    "harassment",
    "discrimination",
    "assault",
    "theft",
    "vandalism",
    "suspicious",
    "broken",
    "damaged",
    "leak",
    "fire",
    "electrical",
    "structural",
    "maintenance",
  ]

  return Object.entries(wordCount)
    .map(([word, count]) => ({
      word,
      weight: safetyTerms.includes(word) ? count * 2 : count,
    }))
    .sort((a, b) => b.weight - a.weight)
    .slice(0, 10)
}

// Named entity recognition (simplified)
function extractEntities(text: string): string[] {
  const entities: string[] = []
  const locationPatterns = [
    /\b(building|hall|center|library|gym|parking|lot|room|floor|office)\s+[a-z0-9]+\b/gi,
    /\b[a-z]+\s+(building|hall|center|library|gym|parking|lot)\b/gi,
    /\b(room|office|suite)\s+\d+[a-z]?\b/gi,
    /\b\d+(st|nd|rd|th)\s+floor\b/gi,
  ]

  locationPatterns.forEach((pattern) => {
    const matches = text.match(pattern)
    if (matches) {
      entities.push(...matches.map((match) => match.trim()))
    }
  })

  return [...new Set(entities)]
}

// Sentiment analysis (simplified)
function analyzeSentiment(text: string): number {
  const positiveWords = ["safe", "secure", "good", "excellent", "satisfied", "resolved", "helpful", "quick"]
  const negativeWords = [
    "dangerous",
    "unsafe",
    "terrible",
    "awful",
    "scared",
    "worried",
    "frustrated",
    "angry",
    "threatening",
    "inappropriate",
    "unacceptable",
    "urgent",
    "emergency",
    "critical",
  ]

  const words = preprocessText(text)
  let score = 0

  words.forEach((word) => {
    if (positiveWords.includes(word)) score += 1
    if (negativeWords.includes(word)) score -= 1
  })

  // Normalize to -1 to 1 scale
  return Math.max(-1, Math.min(1, score / Math.max(words.length / 10, 1)))
}

// Advanced categorization with confidence scoring
export function analyzeReportWithAI(description: string, location: string): AIAnalysis {
  const keywords = extractKeywords(description)
  const entities = extractEntities(`${description} ${location}`)
  const sentimentScore = analyzeSentiment(description)

  // Enhanced category detection
  const categoryScores: Record<string, number> = {
    harassment: 0,
    safety: 0,
    maintenance: 0,
    security: 0,
    other: 0,
  }

  const categoryKeywords = {
    harassment: [
      { words: ["harassment", "discrimination", "bullying", "inappropriate", "uncomfortable", "assault"], weight: 3 },
      { words: ["unwanted", "offensive", "threatening", "intimidating", "stalking"], weight: 2 },
      { words: ["verbal", "sexual", "racial", "gender", "bias"], weight: 2 },
    ],
    safety: [
      { words: ["dangerous", "unsafe", "hazard", "risk", "injury", "accident", "emergency"], weight: 3 },
      { words: ["broken glass", "spill", "obstruction", "lighting", "visibility"], weight: 2 },
      { words: ["slippery", "unstable", "exposed", "sharp"], weight: 2 },
    ],
    maintenance: [
      { words: ["broken", "leak", "repair", "fix", "maintenance", "damaged", "not working"], weight: 3 },
      { words: ["clogged", "stuck", "loose", "cracked", "worn"], weight: 2 },
      { words: ["hvac", "plumbing", "electrical", "structural"], weight: 2 },
    ],
    security: [
      { words: ["suspicious", "theft", "stolen", "intruder", "unauthorized", "vandalism"], weight: 3 },
      { words: ["break-in", "trespassing", "loitering", "drugs", "alcohol"], weight: 2 },
      { words: ["camera", "access", "lock", "alarm"], weight: 1 },
    ],
  }

  // Calculate category scores
  Object.entries(categoryKeywords).forEach(([category, keywordGroups]) => {
    keywordGroups.forEach(({ words, weight }) => {
      words.forEach((keyword) => {
        if (description.toLowerCase().includes(keyword)) {
          categoryScores[category] += weight
        }
      })
    })
  })

  // Find best category match
  const bestCategory = Object.entries(categoryScores).reduce((a, b) =>
    categoryScores[a[0]] > categoryScores[b[0]] ? a : b,
  )[0]

  const confidence = Math.min(0.95, categoryScores[bestCategory] / 10)

  // Calculate urgency score
  const urgencyKeywords = {
    critical: ["emergency", "immediate", "urgent", "dangerous", "injured", "threat", "violence"],
    high: ["unsafe", "hazard", "risk", "suspicious", "theft", "harassment"],
    medium: ["concern", "issue", "problem", "needs attention", "broken"],
    low: ["minor", "small", "eventually", "when possible", "cosmetic"],
  }

  let urgencyScore = 1
  Object.entries(urgencyKeywords).forEach(([level, words]) => {
    const matches = words.filter((word) => description.toLowerCase().includes(word)).length
    if (matches > 0) {
      switch (level) {
        case "critical":
          urgencyScore = Math.max(urgencyScore, 4)
          break
        case "high":
          urgencyScore = Math.max(urgencyScore, 3)
          break
        case "medium":
          urgencyScore = Math.max(urgencyScore, 2)
          break
      }
    }
  })

  // Adjust urgency based on sentiment
  if (sentimentScore < -0.5) urgencyScore += 1
  urgencyScore = Math.min(4, urgencyScore)

  // Determine risk level
  let riskLevel: AIAnalysis["riskLevel"] = "low"
  if (urgencyScore >= 4) riskLevel = "critical"
  else if (urgencyScore >= 3) riskLevel = "high"
  else if (urgencyScore >= 2) riskLevel = "medium"

  // Generate recommendations
  const recommendations: string[] = []
  if (riskLevel === "critical") {
    recommendations.push("Immediate response required - dispatch security/emergency services")
    recommendations.push("Notify campus administration and relevant authorities")
  }
  if (bestCategory === "harassment") {
    recommendations.push("Route to counseling services and Title IX office")
    recommendations.push("Document thoroughly for potential investigation")
  }
  if (bestCategory === "maintenance") {
    recommendations.push("Schedule maintenance inspection within 24-48 hours")
    recommendations.push("Consider temporary safety measures if needed")
  }
  if (entities.length > 0) {
    recommendations.push(`Focus response on identified locations: ${entities.join(", ")}`)
  }

  return {
    confidence,
    suggestedCategory: bestCategory,
    urgencyScore,
    sentimentScore,
    keywords: keywords.slice(0, 5).map((k) => k.word),
    entities,
    riskLevel,
    recommendations,
    similarReports: [], // Will be populated by clustering algorithm
  }
}

// Report clustering algorithm
export function clusterReports(reports: Report[]): ReportCluster[] {
  const clusters: ReportCluster[] = []
  const processed = new Set<string>()

  reports.forEach((report, index) => {
    if (processed.has(report.id)) return

    const cluster: ReportCluster = {
      id: `cluster-${Date.now()}-${index}`,
      reports: [report.id],
      commonKeywords: extractKeywords(report.description)
        .slice(0, 3)
        .map((k) => k.word),
      location: report.location,
      category: report.category,
      severity: report.urgency === "high" ? 3 : report.urgency === "medium" ? 2 : 1,
      pattern: "",
      recommendation: "",
    }

    // Find similar reports
    reports.slice(index + 1).forEach((otherReport) => {
      if (processed.has(otherReport.id)) return

      const similarity = calculateReportSimilarity(report, otherReport)
      if (similarity > 0.6) {
        cluster.reports.push(otherReport.id)
        processed.add(otherReport.id)
      }
    })

    if (cluster.reports.length > 1) {
      cluster.pattern = `Multiple ${report.category} reports in ${report.location} area`
      cluster.recommendation = `Investigate potential systemic issue in ${report.location}`
      clusters.push(cluster)
    }

    processed.add(report.id)
  })

  return clusters
}

// Calculate similarity between two reports
function calculateReportSimilarity(report1: Report, report2: Report): number {
  let similarity = 0

  // Category match
  if (report1.category === report2.category) similarity += 0.3

  // Location similarity
  const location1Words = preprocessText(report1.location)
  const location2Words = preprocessText(report2.location)
  const locationOverlap = location1Words.filter((word) => location2Words.includes(word)).length
  similarity += (locationOverlap / Math.max(location1Words.length, location2Words.length)) * 0.3

  // Description similarity
  const desc1Keywords = extractKeywords(report1.description).map((k) => k.word)
  const desc2Keywords = extractKeywords(report2.description).map((k) => k.word)
  const keywordOverlap = desc1Keywords.filter((word) => desc2Keywords.includes(word)).length
  similarity += (keywordOverlap / Math.max(desc1Keywords.length, desc2Keywords.length)) * 0.4

  return similarity
}

// Trend analysis
export function analyzeTrends(reports: Report[], timeframeDays = 30): TrendAnalysis {
  const cutoffDate = new Date(Date.now() - timeframeDays * 24 * 60 * 60 * 1000)
  const recentReports = reports.filter((r) => new Date(r.createdAt) >= cutoffDate)
  const previousReports = reports.filter((r) => new Date(r.createdAt) < cutoffDate)

  // Category trends
  const categoryTrends: Record<string, { count: number; change: number }> = {}
  const categories = ["harassment", "safety", "maintenance", "security", "other"]

  categories.forEach((category) => {
    const recentCount = recentReports.filter((r) => r.category === category).length
    const previousCount = previousReports.filter((r) => r.category === category).length
    const change = previousCount > 0 ? ((recentCount - previousCount) / previousCount) * 100 : 0

    categoryTrends[category] = { count: recentCount, change }
  })

  // Location hotspots
  const locationCounts: Record<string, { count: number; severity: number }> = {}
  recentReports.forEach((report) => {
    if (!locationCounts[report.location]) {
      locationCounts[report.location] = { count: 0, severity: 0 }
    }
    locationCounts[report.location].count++
    locationCounts[report.location].severity += report.urgency === "high" ? 3 : report.urgency === "medium" ? 2 : 1
  })

  const locationHotspots = Object.entries(locationCounts)
    .map(([location, data]) => ({ location, ...data }))
    .sort((a, b) => b.count - a.count)
    .slice(0, 10)

  // Urgency distribution
  const urgencyDistribution: Record<string, number> = {
    low: recentReports.filter((r) => r.urgency === "low").length,
    medium: recentReports.filter((r) => r.urgency === "medium").length,
    high: recentReports.filter((r) => r.urgency === "high").length,
  }

  // Resolution times (mock data for now)
  const resolutionTimes: Record<string, number> = {
    harassment: 48,
    safety: 4,
    maintenance: 24,
    security: 2,
    other: 72,
  }

  // Generate predictions
  const predictions = [
    {
      metric: "Total Reports",
      prediction: recentReports.length > previousReports.length ? "Increasing" : "Stable",
      confidence: 0.75,
    },
    {
      metric: "High Priority Reports",
      prediction: urgencyDistribution.high > 5 ? "Above Average" : "Normal",
      confidence: 0.8,
    },
  ]

  return {
    timeframe: `Last ${timeframeDays} days`,
    totalReports: recentReports.length,
    categoryTrends,
    locationHotspots,
    urgencyDistribution,
    resolutionTimes,
    predictions,
  }
}

// Generate safety insights
export function generateSafetyInsights(
  reports: Report[],
  clusters: ReportCluster[],
  trends: TrendAnalysis,
): SafetyInsight[] {
  const insights: SafetyInsight[] = []

  // Pattern detection
  clusters.forEach((cluster) => {
    if (cluster.reports.length >= 3) {
      insights.push({
        type: "pattern",
        title: `Recurring ${cluster.category} Issues`,
        description: `${cluster.reports.length} similar reports detected in ${cluster.location}`,
        severity: cluster.severity >= 3 ? "critical" : "warning",
        actionItems: [
          "Investigate root cause of recurring issues",
          "Implement preventive measures",
          "Increase monitoring in affected area",
        ],
        affectedAreas: [cluster.location],
        confidence: 0.85,
      })
    }
  })

  // Trend anomalies
  Object.entries(trends.categoryTrends).forEach(([category, data]) => {
    if (data.change > 50) {
      insights.push({
        type: "anomaly",
        title: `Spike in ${category} Reports`,
        description: `${data.change.toFixed(1)}% increase in ${category} reports`,
        severity: "warning",
        actionItems: [
          "Review recent changes that might contribute to increase",
          "Allocate additional resources to address category",
          "Conduct targeted awareness campaigns",
        ],
        affectedAreas: trends.locationHotspots.slice(0, 3).map((h) => h.location),
        confidence: 0.9,
      })
    }
  })

  // Location hotspots
  trends.locationHotspots.slice(0, 3).forEach((hotspot) => {
    if (hotspot.count >= 5) {
      insights.push({
        type: "trend",
        title: `High Activity Location`,
        description: `${hotspot.count} reports from ${hotspot.location}`,
        severity: hotspot.severity > 15 ? "critical" : "warning",
        actionItems: [
          "Conduct on-site safety assessment",
          "Increase security presence during peak hours",
          "Review environmental factors contributing to issues",
        ],
        affectedAreas: [hotspot.location],
        confidence: 0.8,
      })
    }
  })

  // General recommendations
  if (trends.urgencyDistribution.high > trends.totalReports * 0.3) {
    insights.push({
      type: "recommendation",
      title: "High Priority Report Volume",
      description: "Unusually high number of urgent reports requiring immediate attention",
      severity: "critical",
      actionItems: [
        "Review emergency response procedures",
        "Consider additional staffing for critical issues",
        "Implement proactive safety measures",
      ],
      affectedAreas: trends.locationHotspots.slice(0, 5).map((h) => h.location),
      confidence: 0.95,
    })
  }

  return insights.sort((a, b) => {
    const severityOrder = { critical: 3, warning: 2, info: 1 }
    return severityOrder[b.severity] - severityOrder[a.severity]
  })
}

export const aiEngine = {
  analyzeReport: analyzeReportWithAI,
  clusterReports,
  analyzeTrends,
  generateInsights: generateSafetyInsights,
}
