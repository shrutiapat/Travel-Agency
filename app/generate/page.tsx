import { TripGeneratorForm } from "@/components/trip-generator-form"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import Link from "next/link"
import { ArrowLeft, Compass } from "lucide-react"

export default function GeneratePage() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-emerald-50">
      {/* Header */}
      <header className="border-b bg-white/80 backdrop-blur-sm sticky top-0 z-50">
        <div className="container mx-auto px-4 py-4 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="sm" asChild>
              <Link href="/">
                <ArrowLeft className="h-4 w-4 mr-2" />
                Back
              </Link>
            </Button>
            <div className="flex items-center gap-2">
              <Compass className="h-6 w-6 text-blue-600" />
              <span className="text-xl font-bold text-gray-900">TravelCraft</span>
            </div>
          </div>
          <nav className="hidden md:flex items-center gap-4">
            <Link href="/auth/login" className="text-gray-600 hover:text-blue-600 transition-colors">
              Sign In
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-12 px-4">
        <div className="container mx-auto max-w-4xl">
          <div className="text-center mb-8">
            <h1 className="text-4xl font-bold text-gray-900 mb-4 text-balance">Generate Your Perfect Trip</h1>
            <p className="text-lg text-gray-600 text-pretty">
              Tell us about your travel preferences and we'll create a personalized itinerary just for you.
            </p>
          </div>

          <Card className="shadow-xl border-0">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-2xl">Trip Preferences</CardTitle>
              <CardDescription>
                Fill out the form below to get started with your AI-generated travel itinerary
              </CardDescription>
            </CardHeader>
            <CardContent>
              <TripGeneratorForm />
            </CardContent>
          </Card>
        </div>
      </main>
    </div>
  )
}
