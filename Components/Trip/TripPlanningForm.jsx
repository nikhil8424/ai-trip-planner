import React, { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { MapPin, Calendar, DollarSign, Users, Sparkles } from "lucide-react";
import { motion } from "framer-motion";

const activities = [
  { id: "adventure", label: "Adventure", icon: "🏔️" },
  { id: "culture", label: "Culture", icon: "🏛️" },
  { id: "relaxation", label: "Relaxation", icon: "🧘" },
  { id: "food", label: "Food & Dining", icon: "🍽️" },
  { id: "nightlife", label: "Nightlife", icon: "🌙" },
  { id: "nature", label: "Nature", icon: "🌿" },
  { id: "shopping", label: "Shopping", icon: "🛍️" },
  { id: "history", label: "History", icon: "📚" },
  { id: "art", label: "Art", icon: "🎨" },
  { id: "photography", label: "Photography", icon: "📸" }
];

const companions = [
  { id: "solo", label: "Solo Travel", icon: "👤" },
  { id: "couple", label: "Couple", icon: "💑" },
  { id: "family_with_kids", label: "Family with Kids", icon: "👨‍👩‍👧‍👦" },
  { id: "family_adult", label: "Adult Family", icon: "👥" },
  { id: "friends", label: "Friends", icon: "👯" },
  { id: "group", label: "Large Group", icon: "👥👥" }
];

export default function TripPlanningForm({ onSubmit, isGenerating }) {
  const [formData, setFormData] = useState({
    destination: "",
    trip_name: "",
    duration_days: "",
    budget: "",
    travel_companions: "",
    preferred_activities: [],
    accommodation_preference: "",
    transportation_preference: ""
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    onSubmit(formData);
  };

  const handleActivityChange = (activityId, checked) => {
    setFormData(prev => ({
      ...prev,
      preferred_activities: checked 
        ? [...prev.preferred_activities, activityId]
        : prev.preferred_activities.filter(id => id !== activityId)
    }));
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6 }}
    >
      <Card className="shadow-xl border-0 bg-white/90 backdrop-blur-sm">
        <CardHeader className="text-center pb-8">
          <CardTitle className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent">
            Plan Your Perfect Trip
          </CardTitle>
          <p className="text-blue-600 font-medium mt-2">
            Tell us about your dream destination and we'll craft a personalized itinerary
          </p>
        </CardHeader>
        
        <CardContent className="p-8">
          <form onSubmit={handleSubmit} className="space-y-8">
            {/* Trip Name & Destination */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="trip_name" className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                  <Sparkles className="w-4 h-4 text-orange-500" />
                  Trip Name
                </Label>
                <Input
                  id="trip_name"
                  placeholder="My Amazing Adventure"
                  value={formData.trip_name}
                  onChange={(e) => setFormData(prev => ({...prev, trip_name: e.target.value}))}
                  className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl py-3"
                />
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="destination" className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                  <MapPin className="w-4 h-4 text-blue-500" />
                  Destination
                </Label>
                <Input
                  id="destination"
                  placeholder="Tokyo, Japan"
                  value={formData.destination}
                  onChange={(e) => setFormData(prev => ({...prev, destination: e.target.value}))}
                  className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl py-3"
                  required
                />
              </div>
            </div>

            {/* Duration & Budget */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="duration" className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                  <Calendar className="w-4 h-4 text-green-500" />
                  Duration (Days)
                </Label>
                <Input
                  id="duration"
                  type="number"
                  min="1"
                  max="30"
                  placeholder="7"
                  value={formData.duration_days}
                  onChange={(e) => setFormData(prev => ({...prev, duration_days: parseInt(e.target.value) || ""}))}
                  className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl py-3"
                  required
                />
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="budget" className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                  <DollarSign className="w-4 h-4 text-green-500" />
                  Total Budget (USD)
                </Label>
                <Input
                  id="budget"
                  type="number"
                  min="0"
                  placeholder="2000"
                  value={formData.budget}
                  onChange={(e) => setFormData(prev => ({...prev, budget: parseInt(e.target.value) || ""}))}
                  className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl py-3"
                  required
                />
              </div>
            </div>

            {/* Travel Companions */}
            <div className="space-y-4">
              <Label className="flex items-center gap-2 text-sm font-semibold text-blue-900">
                <Users className="w-4 h-4 text-purple-500" />
                Travel Companions
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                {companions.map((companion) => (
                  <motion.div
                    key={companion.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Button
                      type="button"
                      variant={formData.travel_companions === companion.id ? "default" : "outline"}
                      className={`w-full h-20 flex flex-col gap-1 rounded-xl transition-all duration-200 ${
                        formData.travel_companions === companion.id 
                          ? 'bg-gradient-to-r from-blue-500 to-blue-600 text-white shadow-lg' 
                          : 'border-blue-200 hover:border-blue-300 hover:bg-blue-50'
                      }`}
                      onClick={() => setFormData(prev => ({...prev, travel_companions: companion.id}))}
                    >
                      <span className="text-xl">{companion.icon}</span>
                      <span className="text-xs font-medium">{companion.label}</span>
                    </Button>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Preferred Activities */}
            <div className="space-y-4">
              <Label className="text-sm font-semibold text-blue-900">
                Preferred Activities (select all that apply)
              </Label>
              <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                {activities.map((activity) => (
                  <motion.div
                    key={activity.id}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <label className={`flex flex-col items-center gap-2 p-4 rounded-xl border-2 cursor-pointer transition-all duration-200 ${
                      formData.preferred_activities.includes(activity.id)
                        ? 'border-orange-400 bg-gradient-to-br from-orange-50 to-orange-100 shadow-md'
                        : 'border-blue-200 hover:border-blue-300 hover:bg-blue-50'
                    }`}>
                      <span className="text-2xl">{activity.icon}</span>
                      <span className="text-xs font-medium text-blue-900 text-center">{activity.label}</span>
                      <Checkbox
                        checked={formData.preferred_activities.includes(activity.id)}
                        onCheckedChange={(checked) => handleActivityChange(activity.id, checked)}
                        className="mt-1"
                      />
                    </label>
                  </motion.div>
                ))}
              </div>
            </div>

            {/* Preferences */}
            <div className="grid md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <Label htmlFor="accommodation" className="text-sm font-semibold text-blue-900">
                  Accommodation Preference
                </Label>
                <Select value={formData.accommodation_preference} onValueChange={(value) => setFormData(prev => ({...prev, accommodation_preference: value}))}>
                  <SelectTrigger className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl py-3">
                    <SelectValue placeholder="Choose accommodation style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="budget">Budget-Friendly</SelectItem>
                    <SelectItem value="mid_range">Mid-Range</SelectItem>
                    <SelectItem value="luxury">Luxury</SelectItem>
                    <SelectItem value="unique">Unique/Local Experience</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="space-y-3">
                <Label htmlFor="transportation" className="text-sm font-semibold text-blue-900">
                  Transportation Preference
                </Label>
                <Select value={formData.transportation_preference} onValueChange={(value) => setFormData(prev => ({...prev, transportation_preference: value}))}>
                  <SelectTrigger className="border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl py-3">
                    <SelectValue placeholder="Choose transportation style" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="walking">Walking</SelectItem>
                    <SelectItem value="public_transport">Public Transport</SelectItem>
                    <SelectItem value="rental_car">Rental Car</SelectItem>
                    <SelectItem value="rideshare">Rideshare</SelectItem>
                    <SelectItem value="mixed">Mixed Options</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="pt-6">
              <Button
                type="submit"
                disabled={isGenerating || !formData.destination || !formData.duration_days || !formData.budget || !formData.travel_companions}
                className="w-full py-4 text-lg font-semibold bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl shadow-lg transition-all duration-200 transform hover:scale-[1.02] disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
              >
                {isGenerating ? (
                  <>
                    <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin mr-3" />
                    Creating Your Perfect Itinerary...
                  </>
                ) : (
                  <>
                    <Sparkles className="w-5 h-5 mr-2" />
                    Generate My Trip Plan
                  </>
                )}
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </motion.div>
  );
}