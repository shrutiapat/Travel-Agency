"use client"

import { useState, useEffect } from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Loader2, TrendingUp, Lightbulb, BarChart3, RefreshCw } from "lucide-react"

interface Insights {
  summary: string
  trends: string[]
  recommendations: string[]
}

export function AIInsightsCard() {
  const [insights, setInsights] = useState<Insights | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchInsights = async () => {
    setIsLoading(true)
    setError(null)
    try {
      const response = await fetch("/api/admin/insights")
      if (!response.ok) {
        throw new Error("Failed to fetch insights")
      }
      const data = await response.json()
      setInsights(data.insights)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load insights")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchInsights()
  }, [])

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-purple-600" />
            <CardTitle>AI Business Insights</CardTitle>
          </div>
          <Button variant="outline" size="sm" onClick={fetchInsights} disabled={isLoading}>
            <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
          </Button>
        </div>
        <CardDescription>AI-powered analysis of your travel agency performance</CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-purple-600" />
            <span className="ml-2">Analyzing data...</span>
          </div>
        ) : error ? (
          <div className="text-center py-8">
            <p className="text-red-600 mb-4">{error}</p>
            <Button variant="outline" onClick={fetchInsights}>
              Try Again
            </Button>
          </div>
        ) : insights ? (
          <div className="space-y-6">
            {/* Summary */}
            <div>
              <h4 className="font-semibold mb-2">Summary</h4>
              <p className="text-gray-700">{insights.summary}</p>
            </div>

            {/* Trends */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <TrendingUp className="h-4 w-4 text-green-600" />
                Key Trends
              </h4>
              <div className="space-y-2">
                {insights.trends.map((trend, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Badge variant="outline" className="mt-0.5 bg-green-50 text-green-700 border-green-200">
                      {index + 1}
                    </Badge>
                    <p className="text-sm text-gray-700">{trend}</p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recommendations */}
            <div>
              <h4 className="font-semibold mb-3 flex items-center gap-2">
                <Lightbulb className="h-4 w-4 text-amber-600" />
                Recommendations
              </h4>
              <div className="space-y-2">
                {insights.recommendations.map((rec, index) => (
                  <div key={index} className="flex items-start gap-2">
                    <Badge variant="outline" className="mt-0.5 bg-amber-50 text-amber-700 border-amber-200">
                      {index + 1}
                    </Badge>
                    <p className="text-sm text-gray-700">{rec}</p>
                  </div>
                ))}
              </div>
            </div>
          </div>
        ) : null}
      </CardContent>
    </Card>
  )
}
