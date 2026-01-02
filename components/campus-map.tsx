"use client"

import type React from "react"
import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { MapPin, Building, Car, Trees, Users, AlertTriangle } from "lucide-react"

interface MapLocation {
  id: string
  name: string
  x: number
  y: number
  type: "building" | "parking" | "outdoor" | "facility"
}

interface ReportMarker {
  id: string
  x: number
  y: number
  category: string
  urgency: "low" | "medium" | "high"
  status: "open" | "in-progress" | "resolved"
}

interface CampusMapProps {
  onLocationSelect?: (location: string) => void
  selectedLocation?: string
  showReports?: boolean
  reports?: ReportMarker[]
}

const campusLocations: MapLocation[] = [
  { id: "library", name: "Main Library", x: 200, y: 150, type: "building" },
  { id: "student-center", name: "Student Center", x: 350, y: 200, type: "building" },
  { id: "admin", name: "Administration Building", x: 150, y: 100, type: "building" },
  { id: "science", name: "Science Hall", x: 400, y: 120, type: "building" },
  { id: "dorms", name: "Residence Halls", x: 100, y: 250, type: "building" },
  { id: "gym", name: "Recreation Center", x: 450, y: 280, type: "building" },
  { id: "parking-a", name: "Parking Lot A", x: 80, y: 180, type: "parking" },
  { id: "parking-b", name: "Parking Lot B", x: 480, y: 180, type: "parking" },
  { id: "quad", name: "Central Quad", x: 280, y: 180, type: "outdoor" },
  { id: "cafeteria", name: "Dining Hall", x: 320, y: 250, type: "facility" },
]

const mockReports: ReportMarker[] = [
  { id: "1", x: 200, y: 150, category: "maintenance", urgency: "medium", status: "in-progress" },
  { id: "2", x: 480, y: 180, category: "safety", urgency: "high", status: "open" },
  { id: "3", x: 350, y: 200, category: "security", urgency: "low", status: "resolved" },
]

export function CampusMap({
  onLocationSelect,
  selectedLocation,
  showReports = false,
  reports = mockReports,
}: CampusMapProps) {
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null)
  const [selectedPoint, setSelectedPoint] = useState<{ x: number; y: number } | null>(null)

  const handleLocationClick = (location: MapLocation) => {
    if (onLocationSelect) {
      onLocationSelect(location.name)
      setSelectedPoint({ x: location.x, y: location.y })
    }
  }

  const handleMapClick = (event: React.MouseEvent<SVGElement>) => {
    if (!onLocationSelect) return

    const rect = event.currentTarget.getBoundingClientRect()
    const x = ((event.clientX - rect.left) / rect.width) * 560
    const y = ((event.clientY - rect.top) / rect.height) * 320

    setSelectedPoint({ x, y })
    onLocationSelect(`Custom location (${Math.round(x)}, ${Math.round(y)})`)
  }

  const getLocationIcon = (type: string) => {
    switch (type) {
      case "building":
        return Building
      case "parking":
        return Car
      case "outdoor":
        return Trees
      case "facility":
        return Users
      default:
        return MapPin
    }
  }

  const getReportColor = (urgency: string, status: string) => {
    if (status === "resolved") return "#84cc16"
    switch (urgency) {
      case "high":
        return "#dc2626"
      case "medium":
        return "#f97316"
      case "low":
        return "#15803d"
      default:
        return "#6b7280"
    }
  }

  return (
    <Card className="w-full">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MapPin className="h-5 w-5" />
          Campus Map
        </CardTitle>
        {onLocationSelect && (
          <p className="text-sm text-muted-foreground">
            Click on a building or anywhere on the map to select a location
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="relative bg-muted/20 rounded-lg overflow-hidden">
          <svg viewBox="0 0 560 320" className="w-full h-80 cursor-pointer" onClick={handleMapClick}>
            {/* Campus Background */}
            <rect width="560" height="320" fill="#f0fdf4" />

            {/* Pathways */}
            <path d="M 50 160 Q 280 160 280 180 Q 280 200 510 200" stroke="#e5e7eb" strokeWidth="8" fill="none" />
            <path d="M 280 50 L 280 270" stroke="#e5e7eb" strokeWidth="6" fill="none" />

            {/* Green spaces */}
            <circle cx="280" cy="180" r="40" fill="#dcfce7" opacity="0.7" />
            <rect x="50" y="50" width="80" height="60" rx="10" fill="#dcfce7" opacity="0.5" />
            <rect x="430" y="50" width="80" height="80" rx="10" fill="#dcfce7" opacity="0.5" />

            {/* Location markers */}
            {campusLocations.map((location) => {
              const Icon = getLocationIcon(location.type)
              const isSelected = selectedLocation === location.name
              const isHovered = hoveredLocation === location.id

              return (
                <g key={location.id}>
                  <circle
                    cx={location.x}
                    cy={location.y}
                    r={isSelected ? 20 : isHovered ? 16 : 12}
                    fill={isSelected ? "#15803d" : location.type === "building" ? "#374151" : "#84cc16"}
                    className="transition-all duration-200 cursor-pointer"
                    onClick={(e) => {
                      e.stopPropagation()
                      handleLocationClick(location)
                    }}
                    onMouseEnter={() => setHoveredLocation(location.id)}
                    onMouseLeave={() => setHoveredLocation(null)}
                  />
                  <foreignObject
                    x={location.x - 6}
                    y={location.y - 6}
                    width="12"
                    height="12"
                    className="pointer-events-none"
                  >
                    <Icon className="h-3 w-3 text-white" />
                  </foreignObject>

                  {/* Location label */}
                  {(isHovered || isSelected) && (
                    <g>
                      <rect
                        x={location.x - location.name.length * 3}
                        y={location.y - 35}
                        width={location.name.length * 6}
                        height="20"
                        rx="4"
                        fill="rgba(0,0,0,0.8)"
                      />
                      <text
                        x={location.x}
                        y={location.y - 22}
                        textAnchor="middle"
                        className="text-xs fill-white font-medium"
                      >
                        {location.name}
                      </text>
                    </g>
                  )}
                </g>
              )
            })}

            {/* Report markers */}
            {showReports &&
              reports.map((report) => (
                <g key={report.id}>
                  <circle
                    cx={report.x}
                    cy={report.y}
                    r="8"
                    fill={getReportColor(report.urgency, report.status)}
                    stroke="white"
                    strokeWidth="2"
                  />
                  <foreignObject x={report.x - 4} y={report.y - 4} width="8" height="8" className="pointer-events-none">
                    <AlertTriangle className="h-2 w-2 text-white" />
                  </foreignObject>
                </g>
              ))}

            {/* Custom selected point */}
            {selectedPoint && !campusLocations.find((loc) => loc.name === selectedLocation) && (
              <g>
                <circle
                  cx={selectedPoint.x}
                  cy={selectedPoint.y}
                  r="15"
                  fill="#15803d"
                  stroke="white"
                  strokeWidth="3"
                />
                <foreignObject
                  x={selectedPoint.x - 6}
                  y={selectedPoint.y - 6}
                  width="12"
                  height="12"
                  className="pointer-events-none"
                >
                  <MapPin className="h-3 w-3 text-white" />
                </foreignObject>
              </g>
            )}
          </svg>
        </div>

        {/* Legend */}
        <div className="mt-4 flex flex-wrap gap-4 text-sm">
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-gray-600"></div>
            <span>Buildings</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-3 h-3 rounded-full bg-accent"></div>
            <span>Facilities</span>
          </div>
          {showReports && (
            <>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-destructive"></div>
                <span>High Priority</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-orange-500"></div>
                <span>Medium Priority</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full bg-primary"></div>
                <span>Low Priority</span>
              </div>
            </>
          )}
        </div>

        {selectedLocation && (
          <div className="mt-4 p-3 bg-primary/10 rounded-lg border border-primary/20">
            <div className="flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              <span className="font-medium">Selected Location:</span>
              <Badge variant="secondary">{selectedLocation}</Badge>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  )
}
