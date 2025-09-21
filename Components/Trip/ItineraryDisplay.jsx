import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Clock, MapPin, DollarSign, Calendar, Lightbulb, Package, Share, Save } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

export default function ItineraryDisplay({ trip, onSave, onShare, isSaving }) {
  const { itinerary } = trip;
  
  if (!itinerary) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="space-y-8"
    >
      {/* Trip Overview */}
      <Card className="shadow-xl border-0 bg-gradient-to-br from-blue-50 via-white to-orange-50">
        <CardHeader className="pb-6">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent">
                {trip.trip_name || `${trip.destination} Adventure`}
              </CardTitle>
              <p className="text-blue-600 font-medium mt-2 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                {trip.destination} • {trip.duration_days} days
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={onShare}
                className="rounded-xl border-blue-200 hover:bg-blue-50"
              >
                <Share className="w-4 h-4 mr-2" />
                Share
              </Button>
              <Button
                onClick={onSave}
                disabled={isSaving}
                className="bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 rounded-xl"
              >
                {isSaving ? (
                  <>
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin mr-2" />
                    Saving...
                  </>
                ) : (
                  <>
                    <Save className="w-4 h-4 mr-2" />
                    Save Trip
                  </>
                )}
              </Button>
            </div>
          </div>
        </CardHeader>
        
        <CardContent className="space-y-6">
          {itinerary.overview && (
            <div className="grid md:grid-cols-2 gap-6">
              <div>
                <h3 className="font-semibold text-blue-900 mb-3 flex items-center gap-2">
                  <Calendar className="w-4 h-4" />
                  Trip Summary
                </h3>
                <p className="text-gray-700 leading-relaxed">{itinerary.overview.summary}</p>
                
                {itinerary.overview.weather_info && (
                  <div className="mt-4 p-4 bg-blue-50 rounded-xl">
                    <p className="text-sm text-blue-800">
                      <strong>Weather:</strong> {itinerary.overview.weather_info}
                    </p>
                  </div>
                )}
              </div>
              
              <div className="space-y-4">
                <div className="bg-green-50 p-4 rounded-xl">
                  <h4 className="font-semibold text-green-900 flex items-center gap-2 mb-2">
                    <DollarSign className="w-4 h-4" />
                    Budget Breakdown
                  </h4>
                  <p className="text-2xl font-bold text-green-700">
                    ${itinerary.overview.total_estimated_cost || 0}
                  </p>
                  <p className="text-sm text-green-600">
                    Total estimated cost
                  </p>
                </div>
                
                {itinerary.overview.packing_suggestions && (
                  <div className="bg-orange-50 p-4 rounded-xl">
                    <h4 className="font-semibold text-orange-900 flex items-center gap-2 mb-2">
                      <Package className="w-4 h-4" />
                      Packing Essentials
                    </h4>
                    <ul className="text-sm text-orange-800 space-y-1">
                      {itinerary.overview.packing_suggestions.slice(0, 3).map((item, index) => (
                        <li key={index}>• {item}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            </div>
          )}
          
          {itinerary.overview?.local_tips && (
            <div className="bg-purple-50 p-4 rounded-xl">
              <h4 className="font-semibold text-purple-900 flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4" />
                Local Insider Tips
              </h4>
              <div className="grid md:grid-cols-2 gap-2 text-sm text-purple-800">
                {itinerary.overview.local_tips.map((tip, index) => (
                  <p key={index}>• {tip}</p>
                ))}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Daily Itinerary */}
      <div className="space-y-6">
        <h2 className="text-2xl font-bold text-blue-900 text-center">
          Day-by-Day Itinerary
        </h2>
        
        {itinerary.days?.map((day, dayIndex) => (
          <motion.div
            key={dayIndex}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.5, delay: dayIndex * 0.1 }}
          >
            <Card className="shadow-lg border-0 overflow-hidden">
              <CardHeader className="bg-gradient-to-r from-blue-600 to-blue-700 text-white">
                <div className="flex justify-between items-center">
                  <div>
                    <CardTitle className="text-xl font-bold">
                      Day {day.day_number}
                    </CardTitle>
                    {day.theme && (
                      <p className="text-blue-100 font-medium">{day.theme}</p>
                    )}
                  </div>
                  {day.daily_budget && (
                    <Badge className="bg-white/20 text-white border-white/30">
                      ${day.daily_budget} budget
                    </Badge>
                  )}
                </div>
              </CardHeader>
              
              <CardContent className="p-0">
                {day.activities?.map((activity, actIndex) => (
                  <div key={actIndex}>
                    <div className="p-6 hover:bg-gray-50 transition-colors duration-200">
                      <div className="flex gap-4">
                        <div className="text-sm font-semibold text-blue-600 bg-blue-100 px-3 py-1 rounded-full min-w-fit">
                          {activity.time}
                        </div>
                        <div className="flex-1 space-y-3">
                          <div>
                            <h4 className="font-bold text-gray-900 text-lg">{activity.activity}</h4>
                            {activity.location && (
                              <p className="text-blue-600 font-medium flex items-center gap-1 mt-1">
                                <MapPin className="w-3 h-3" />
                                {activity.location}
                              </p>
                            )}
                          </div>
                          
                          {activity.description && (
                            <p className="text-gray-700 leading-relaxed">{activity.description}</p>
                          )}
                          
                          <div className="flex flex-wrap gap-3 text-sm">
                            {activity.duration && (
                              <div className="flex items-center gap-1 text-gray-600">
                                <Clock className="w-3 h-3" />
                                {activity.duration}
                              </div>
                            )}
                            {activity.estimated_cost && (
                              <div className="flex items-center gap-1 text-green-600 font-medium">
                                <DollarSign className="w-3 h-3" />
                                ${activity.estimated_cost}
                              </div>
                            )}
                          </div>
                          
                          {activity.tips && (
                            <div className="bg-yellow-50 border border-yellow-200 p-3 rounded-lg">
                              <p className="text-yellow-800 text-sm">
                                <strong>Tip:</strong> {activity.tips}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    {actIndex < (day.activities?.length || 0) - 1 && (
                      <Separator className="mx-6" />
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
}