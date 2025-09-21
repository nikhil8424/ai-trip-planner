import React, { useState, useEffect } from "react";
import { Trip } from "@/entities/Trip";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Plus, Search, MapPin } from "lucide-react";
import { Link } from "react-router-dom";
import { createPageUrl } from "@/utils";
import { motion, AnimatePresence } from "framer-motion";

import TripCard from "../Components/Trip/TripCard";
import ItineraryDisplay from "../Components/Trip/ItineraryDisplay";

export default function MyTrips() {
  const [trips, setTrips] = useState([]);
  const [filteredTrips, setFilteredTrips] = useState([]);
  const [selectedTrip, setSelectedTrip] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadTrips();
  }, []);

  useEffect(() => {
    let filtered = trips;

    if (searchTerm) {
      filtered = filtered.filter(trip => 
        trip.destination?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        trip.trip_name?.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (statusFilter !== "all") {
      filtered = filtered.filter(trip => trip.status === statusFilter);
    }

    setFilteredTrips(filtered);
  }, [trips, searchTerm, statusFilter]);

  const loadTrips = async () => {
    setIsLoading(true);
    try {
      const fetchedTrips = await Trip.list("-created_date");
      setTrips(fetchedTrips);
    } catch (error) {
      console.error("Error loading trips:", error);
    }
    setIsLoading(false);
  };

  const handleViewTrip = (trip) => {
    setSelectedTrip(trip);
  };

  const handleDeleteTrip = async (tripId) => {
    if (window.confirm("Are you sure you want to delete this trip?")) {
      try {
        await Trip.delete(tripId);
        await loadTrips();
      } catch (error) {
        console.error("Error deleting trip:", error);
      }
    }
  };

  const handleShare = (trip) => {
    if (navigator.share) {
      navigator.share({
        title: trip.trip_name || `${trip.destination} Trip`,
        text: `Check out this amazing ${trip.duration_days}-day itinerary for ${trip.destination}!`,
        url: window.location.href
      });
    } else {
      navigator.clipboard.writeText(window.location.href);
      alert("Trip link copied to clipboard!");
    }
  };

  if (selectedTrip) {
    return (
      <div className="min-h-screen p-6 lg:p-12">
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <Button
              variant="outline"
              onClick={() => setSelectedTrip(null)}
              className="rounded-xl border-blue-200 hover:bg-blue-50"
            >
              ← Back to My Trips
            </Button>
          </div>
          <ItineraryDisplay 
            trip={selectedTrip}
            onShare={() => handleShare(selectedTrip)}
            showSaveButton={false}
          />
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen p-6 lg:p-12">
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6 mb-8">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-700 to-blue-900 bg-clip-text text-transparent">
              My Trip Collection
            </h1>
            <p className="text-blue-600 font-medium mt-2">
              {trips.length} {trips.length === 1 ? 'trip' : 'trips'} planned
            </p>
          </div>
          
          <Link to={createPageUrl("PlanTrip")}>
            <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl shadow-lg">
              <Plus className="w-5 h-5 mr-2" />
              Plan New Trip
            </Button>
          </Link>
        </div>

        {/* Filters */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search trips by destination or name..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl"
            />
          </div>
          
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-full md:w-48 border-blue-200 focus:border-blue-500 focus:ring-blue-500 rounded-xl">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Trips</SelectItem>
              <SelectItem value="planning">Planning</SelectItem>
              <SelectItem value="generated">Generated</SelectItem>
              <SelectItem value="booked">Booked</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Trips Grid */}
        {isLoading ? (
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array(6).fill(0).map((_, i) => (
              <div key={i} className="h-80 bg-gray-200 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filteredTrips.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-16"
          >
            <div className="w-24 h-24 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
              <MapPin className="w-12 h-12 text-blue-500" />
            </div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">
              {searchTerm || statusFilter !== "all" ? "No trips found" : "No trips yet"}
            </h3>
            <p className="text-gray-600 mb-6">
              {searchTerm || statusFilter !== "all" 
                ? "Try adjusting your search or filters" 
                : "Start planning your first adventure with AI assistance"
              }
            </p>
            <Link to={createPageUrl("PlanTrip")}>
              <Button className="bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800 rounded-xl">
                <Plus className="w-5 h-5 mr-2" />
                Plan Your First Trip
              </Button>
            </Link>
          </motion.div>
        ) : (
          <motion.div 
            layout
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            <AnimatePresence>
              {filteredTrips.map((trip) => (
                <TripCard
                  key={trip.id}
                  trip={trip}
                  onView={handleViewTrip}
                  onDelete={handleDeleteTrip}
                />
              ))}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
