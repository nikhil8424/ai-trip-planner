import React, { useState } from "react";
import { Trip } from "@/entities/Trip";
import { InvokeLLM } from "@/integrations/Core";
import { Button } from "@/components/ui/button";
import { ArrowLeft } from "lucide-react";
import { useNavigate } from "react-router-dom";
import { createPageUrl } from "@/utils";

import TripPlanningForm from "../Components/Trip/TripPlanningForm";
import ItineraryDisplay from "../Components/Trip/ItineraryDisplay";

// Normalize and fill gaps in the AI response so the UI always has sensible values
const normalizeItinerary = (result, formData) => {
  const daysRequested = Number(formData.duration_days) || 1
  const totalBudget = Number(formData.budget) || 0

  const normalized = { overview: {}, days: [] }
  const srcOverview = result?.overview || {}
  const srcDays = Array.isArray(result?.days) ? result.days : []

  // Coerce overview numbers
  const totalEstimatedCost = Number(srcOverview.total_estimated_cost)
  normalized.overview = {
    summary: srcOverview.summary || "",
    total_estimated_cost: Number.isFinite(totalEstimatedCost) && totalEstimatedCost > 0
      ? totalEstimatedCost
      : (totalBudget > 0 ? totalBudget : 0),
    weather_info: srcOverview.weather_info || "",
    local_tips: Array.isArray(srcOverview.local_tips) ? srcOverview.local_tips : [],
    packing_suggestions: Array.isArray(srcOverview.packing_suggestions) ? srcOverview.packing_suggestions : [],
  }

  // Build days list exactly matching daysRequested
  const coerceNumber = (val) => {
    const n = Number(val)
    return Number.isFinite(n) ? n : 0
  }

  const clampLen = (arr, len) => arr.slice(0, len)

  let days = srcDays.map((d, idx) => {
    const dailyBudget = coerceNumber(d?.daily_budget)
    const activities = Array.isArray(d?.activities) ? d.activities : []
    // Coerce activity numbers
    const coercedActivities = activities.map((a) => ({
      ...a,
      estimated_cost: coerceNumber(a?.estimated_cost),
    }))

    return {
      day_number: coerceNumber(d?.day_number) || (idx + 1),
      theme: d?.theme || "",
      daily_budget: dailyBudget > 0 ? dailyBudget : 0,
      activities: coercedActivities,
    }
  })

  // If fewer days than requested, append simple placeholder days with proportional budget
  if (days.length < daysRequested) {
    const remaining = daysRequested - days.length
    const defaultDaily = totalBudget > 0 ? Math.round(totalBudget / daysRequested) : 0
    for (let i = 0; i < remaining; i++) {
      const dayNum = days.length + 1
      days.push({
        day_number: dayNum,
        theme: "Explore",
        daily_budget: defaultDaily,
        activities: [],
      })
    }
  }

  // If more days than requested, trim
  if (days.length > daysRequested) {
    days = clampLen(days, daysRequested)
  }

  // If daily budgets are zero but total budget exists, distribute evenly
  const hasAnyDailyBudget = days.some((d) => (d.daily_budget || 0) > 0)
  if (!hasAnyDailyBudget && totalBudget > 0) {
    const perDay = Math.round(totalBudget / daysRequested)
    days = days.map((d) => ({ ...d, daily_budget: perDay }))
  }

  // If overview total is zero but we have daily budgets, sum them
  if ((normalized.overview.total_estimated_cost || 0) === 0) {
    const sumDaily = days.reduce((acc, d) => acc + (coerceNumber(d.daily_budget) || 0), 0)
    if (sumDaily > 0) normalized.overview.total_estimated_cost = sumDaily
  }

  normalized.days = days
  return normalized
}

export default function PlanTrip() {
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState("form"); // form, results
  const [isGenerating, setIsGenerating] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [generatedTrip, setGeneratedTrip] = useState(null);
  const [error, setError] = useState(null);

  const generateItinerary = async (formData) => {
    setIsGenerating(true);
    setError(null);
    
    try {
      const prompt = `You are an expert travel planner. Create a detailed itinerary that STRICTLY matches the JSON schema and constraints below.

Destination: ${formData.destination}
Trip length (days): ${formData.duration_days}
Total budget (USD): ${formData.budget}
Travel companions: ${formData.travel_companions}
Preferred activities: ${formData.preferred_activities.join(", ")}
Accommodation preference: ${formData.accommodation_preference || "any"}
Transportation preference: ${formData.transportation_preference || "mixed"}

Requirements:
- Return ONLY JSON, no extra text.
- The number of days in the itinerary MUST be exactly ${formData.duration_days}.
- Provide a practical day-by-day plan with times, activities, locations.
- Include a daily_budget for each day (number > 0 when feasible). If unsure, distribute budget evenly.
- Provide an overview.total_estimated_cost (number > 0). If unsure, use the provided total budget.
- Use numbers for all costs and budgets (no strings).
- Use concise descriptions and helpful tips.

Schema summary (you MUST follow this structure):
- overview: { summary (string), total_estimated_cost (number), weather_info (string), local_tips (string[]), packing_suggestions (string[]) }
- days: [
  { day_number (number), theme (string), daily_budget (number), activities: [
    { time (string), activity (string), location (string), description (string), estimated_cost (number), duration (string), tips (string) }
  ] }
]`;

      const itinerarySchema = {
        type: "object",
        properties: {
          days: {
            type: "array",
            items: {
              type: "object",
              properties: {
                day_number: { type: "number" },
                theme: { type: "string" },
                activities: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      time: { type: "string" },
                      activity: { type: "string" },
                      location: { type: "string" },
                      description: { type: "string" },
                      estimated_cost: { type: "number" },
                      duration: { type: "string" },
                      tips: { type: "string" }
                    }
                  }
                },
                daily_budget: { type: "number" }
              }
            }
          },
          overview: {
            type: "object",
            properties: {
              summary: { type: "string" },
              total_estimated_cost: { type: "number" },
              weather_info: { type: "string" },
              local_tips: { type: "array", items: { type: "string" } },
              packing_suggestions: { type: "array", items: { type: "string" } }
            }
          }
        }
      };

      // Temporarily relax schema enforcement for reliability; normalization will enforce structure
      const result = await InvokeLLM({
        prompt,
        add_context_from_internet: true,
        // response_json_schema: itinerarySchema,
      });

      let itinerary
      try {
        itinerary = normalizeItinerary(result, formData)
      } catch (normErr) {
        console.error("Normalization error:", normErr)
        throw normErr
      }

      const tripData = {
        ...formData,
        itinerary,
        status: "generated"
      };

      setGeneratedTrip(tripData);
      setCurrentStep("results");
    } catch (error) {
      console.error("Error generating itinerary:", error);
      setError(`Failed to generate itinerary. ${error?.message ? `Details: ${error.message}` : "Please try again."}`);
    }
    
    setIsGenerating(false);
  };

  const saveTrip = async () => {
    if (!generatedTrip) return;
    
    setIsSaving(true);
    try {
      const savedTrip = await Trip.create(generatedTrip);
      navigate(createPageUrl("MyTrips"));
    } catch (error) {
      setError("Failed to save trip. Please try again.");
    }
    setIsSaving(false);
  };

  const shareTrip = () => {
    if (navigator.share) {
      navigator.share({
        title: generatedTrip?.trip_name || `${generatedTrip?.destination} Trip`,
        text: `Check out this amazing ${generatedTrip?.duration_days}-day itinerary for ${generatedTrip?.destination}!`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Trip link copied to clipboard!");
    }
  };

  const resetForm = () => {
    setCurrentStep("form");
    setGeneratedTrip(null);
    setError(null);
  };

  return (
    <div className="min-h-screen p-6 lg:p-12">
      <div className="max-w-5xl mx-auto">
        {currentStep === "results" && (
          <div className="mb-8">
            <Button
              variant="outline"
              onClick={resetForm}
              className="rounded-xl border-blue-200 hover:bg-blue-50"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Plan Another Trip
            </Button>
          </div>
        )}

        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-xl">
            <p className="text-red-700 font-medium">{error}</p>
          </div>
        )}

        {currentStep === "form" ? (
          <TripPlanningForm 
            onSubmit={generateItinerary}
            isGenerating={isGenerating}
          />
        ) : generatedTrip ? (
          <ItineraryDisplay 
            trip={generatedTrip}
            onSave={saveTrip}
            onShare={shareTrip}
            isSaving={isSaving}
          />
        ) : null}
      </div>
    </div>
  );
}