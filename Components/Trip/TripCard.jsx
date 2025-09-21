import React from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { MapPin, Calendar, DollarSign, Users, Eye, Trash2 } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

const companionLabels = {
  solo: "Solo",
  couple: "Couple",
  family_with_kids: "Family w/ Kids",
  family_adult: "Adult Family", 
  friends: "Friends",
  group: "Group"
};

const statusColors = {
  planning: "bg-yellow-100 text-yellow-800 border-yellow-200",
  generated: "bg-blue-100 text-blue-800 border-blue-200",
  booked: "bg-green-100 text-green-800 border-green-200",
  completed: "bg-purple-100 text-purple-800 border-purple-200"
};

export default function TripCard({ trip, onView, onDelete }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      whileHover={{ y: -4 }}
      transition={{ duration: 0.3 }}
    >
      <Card className="h-full shadow-lg border-0 bg-white/90 backdrop-blur-sm hover:shadow-xl transition-all duration-300">
        <CardHeader className="pb-4">
          <div className="flex justify-between items-start">
            <div className="flex-1">
              <CardTitle className="text-xl font-bold text-gray-900 truncate">
                {trip.trip_name || `${trip.destination} Trip`}
              </CardTitle>
              <p className="text-blue-600 font-medium flex items-center gap-1 mt-1">
                <MapPin className="w-3 h-3" />
                {trip.destination}
              </p>
            </div>
            <Badge className={`${statusColors[trip.status]} border font-medium`}>
              {trip.status}
            </Badge>
          </div>
        </CardHeader>
        
        <CardContent className="pt-0 space-y-4">
          <div className="grid grid-cols-2 gap-4 text-sm">
            <div className="flex items-center gap-2 text-gray-600">
              <Calendar className="w-4 h-4 text-green-500" />
              <span>{trip.duration_days} days</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <DollarSign className="w-4 h-4 text-green-500" />
              <span>${trip.budget}</span>
            </div>
            <div className="flex items-center gap-2 text-gray-600">
              <Users className="w-4 h-4 text-purple-500" />
              <span>{companionLabels[trip.travel_companions]}</span>
            </div>
            <div className="text-gray-500 text-xs">
              {format(new Date(trip.created_date), "MMM d, yyyy")}
            </div>
          </div>

          {trip.preferred_activities && trip.preferred_activities.length > 0 && (
            <div>
              <p className="text-xs text-gray-500 mb-2">Activities:</p>
              <div className="flex flex-wrap gap-1">
                {trip.preferred_activities.slice(0, 3).map((activity, index) => (
                  <Badge key={index} variant="outline" className="text-xs px-2 py-0.5">
                    {activity.replace(/_/g, ' ')}
                  </Badge>
                ))}
                {trip.preferred_activities.length > 3 && (
                  <Badge variant="outline" className="text-xs px-2 py-0.5">
                    +{trip.preferred_activities.length - 3} more
                  </Badge>
                )}
              </div>
            </div>
          )}

          <div className="flex gap-2 pt-4">
            <Button
              onClick={() => onView(trip)}
              className="flex-1 bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl"
            >
              <Eye className="w-4 h-4 mr-2" />
              View Details
            </Button>
            <Button
              variant="outline"
              size="icon"
              onClick={() => onDelete(trip.id)}
              className="text-red-500 hover:text-red-700 hover:bg-red-50 rounded-xl border-red-200"
            >
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}