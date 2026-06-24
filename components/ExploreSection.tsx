"use client";

import React, { useState, useEffect, useRef } from "react";
import { Destination, TravelAlert, initialDestinations } from "@/utils/mockData";
import { useAuth } from "@/context/AuthContext";
import { Language, translations } from "@/utils/languages";
import { useNotification } from "@/context/NotificationContext";

interface ExploreSectionProps {
  language: Language;
  alerts: TravelAlert[];
  onAddToItinerary: (destName: string) => void;
}

interface Review {
  id: string;
  destinationId: string;
  author: string;
  rating: number;
  comment: string;
  date: string;
  verified: boolean;
}

const getWeatherInfo = (destId: string) => {
  const weatherDb: Record<string, { temp: number; condition: string; humidity: number; wind: number; forecast: any[] }> = {
    sigiriya: {
      temp: 34,
      condition: "Sunny & Dry",
      humidity: 58,
      wind: 12,
      forecast: [
        { day: "Thu", temp: 34, condition: "Sunny" },
        { day: "Fri", temp: 35, condition: "Sunny" },
        { day: "Sat", temp: 34, condition: "Partly Cloudy" },
        { day: "Sun", temp: 33, condition: "Partly Cloudy" },
        { day: "Mon", temp: 34, condition: "Sunny" },
      ]
    },
    galle: {
      temp: 29,
      condition: "Coastal Showers",
      humidity: 85,
      wind: 18,
      forecast: [
        { day: "Thu", temp: 28, condition: "Heavy Rain" },
        { day: "Fri", temp: 29, condition: "Rain Showers" },
        { day: "Sat", temp: 30, condition: "Partly Cloudy" },
        { day: "Sun", temp: 31, condition: "Sunny" },
        { day: "Mon", temp: 30, condition: "Sunny" },
      ]
    },
    ella: {
      temp: 21,
      condition: "Cool Mountain Mist",
      humidity: 75,
      wind: 10,
      forecast: [
        { day: "Thu", temp: 20, condition: "Mist & Rain" },
        { day: "Fri", temp: 21, condition: "Mist & Sun" },
        { day: "Sat", temp: 22, condition: "Sunny & Cool" },
        { day: "Sun", temp: 23, condition: "Sunny" },
        { day: "Mon", temp: 22, condition: "Sunny" },
      ]
    },
    kandy: {
      temp: 26,
      condition: "Misty Showers",
      humidity: 88,
      wind: 8,
      forecast: [
        { day: "Thu", temp: 25, condition: "Rain" },
        { day: "Fri", temp: 26, condition: "Heavy Rain" },
        { day: "Sat", temp: 27, condition: "Cloudy" },
        { day: "Sun", temp: 28, condition: "Partly Cloudy" },
        { day: "Mon", temp: 27, condition: "Sunny Intervals" },
      ]
    },
    colombo: {
      temp: 31,
      condition: "Heavy Rain & Storm",
      humidity: 82,
      wind: 14,
      forecast: [
        { day: "Thu", temp: 30, condition: "Heavy Rain" },
        { day: "Fri", temp: 31, condition: "Thunderstorms" },
        { day: "Sat", temp: 31, condition: "Partly Cloudy" },
        { day: "Sun", temp: 32, condition: "Partly Cloudy" },
        { day: "Mon", temp: 31, condition: "Sunny Intervals" },
      ]
    },
    yala: {
      temp: 33,
      condition: "Hot & Breezy",
      humidity: 60,
      wind: 22,
      forecast: [
        { day: "Thu", temp: 32, condition: "Sunny" },
        { day: "Fri", temp: 33, condition: "Sunny" },
        { day: "Sat", temp: 33, condition: "Breezy & Sun" },
        { day: "Sun", temp: 34, condition: "Sunny" },
        { day: "Mon", temp: 33, condition: "Sunny" },
      ]
    }
  };

  return weatherDb[destId.toLowerCase()] || {
    temp: 30,
    condition: "Tropical Sunshine",
    humidity: 65,
    wind: 10,
    forecast: [
      { day: "Thu", temp: 30, condition: "Sunny" },
      { day: "Fri", temp: 31, condition: "Sunny" },
      { day: "Sat", temp: 30, condition: "Partly Cloudy" },
      { day: "Sun", temp: 29, condition: "Partly Cloudy" },
      { day: "Mon", temp: 30, condition: "Sunny" },
    ]
  };
};

export default function ExploreSection({
  language,
  alerts,
  onAddToItinerary,
}: ExploreSectionProps) {
  const { user, token, updateProfile } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  // Destinations state
  const [destinations, setDestinations] = useState<Destination[]>([]);

  // Filters state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRegion, setSelectedRegion] = useState("all");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedBudget, setSelectedBudget] = useState("all");

  // Selected destination for detail modal
  const [selectedDest, setSelectedDest] = useState<Destination | null>(null);
  const [modalTab, setModalTab] = useState<"info" | "alerts" | "reviews" | "map">("info");

  // Reviews state (local & backend synced)
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");

  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  useEffect(() => {
    const fetchDestinations = async () => {
      try {
        const res = await fetch("/api/destinations");
        if (res.ok) {
          const data = await res.json();
          setDestinations(data);
        } else {
          setDestinations(initialDestinations);
        }
      } catch (err) {
        console.error("Error fetching destinations:", err);
        setDestinations(initialDestinations);
      }
    };

    const fetchReviews = async () => {
      try {
        const res = await fetch("/api/reviews");
        if (res.ok) {
          const data = await res.json();
          const formatted = data.map((r: any) => ({
            ...r,
            id: r._id || r.id
          }));
          setReviews(formatted);
        } else {
          const stored = localStorage.getItem("tipgo_reviews");
          if (stored) {
            setReviews(JSON.parse(stored));
          } else {
            setReviews(defaultReviews);
          }
        }
      } catch (err) {
        console.error("Error fetching reviews:", err);
        const stored = localStorage.getItem("tipgo_reviews");
        if (stored) setReviews(JSON.parse(stored));
      }
    };

    const defaultReviews: Review[] = [
      {
        id: "r1",
        destinationId: "sigiriya",
        author: "Sarah Connor",
        rating: 5,
        comment: "Absolutely breathtaking! Getting there at 7 AM is highly recommended to beat the crowds and heat. The views from the top are worth every single step.",
        date: "2026-06-20",
        verified: true,
      },
      {
        id: "r2",
        destinationId: "ella",
        author: "John Doe",
        rating: 4,
        comment: "Ella is wonderful and so green. The hike up Little Adam's Peak was easy, but the Nine Arch Bridge was crowded. Watch out for train timings!",
        date: "2026-06-22",
        verified: true,
      },
      {
        id: "r3",
        destinationId: "galle",
        author: "Amelie Poulain",
        rating: 5,
        comment: "Felt like walking through a southern European seaside village but with warm tropical wind. Excellent coffee shops inside the Fort walls.",
        date: "2026-06-21",
        verified: false,
      },
    ];

    fetchDestinations();
    fetchReviews();
  }, []);

  // Dynamic Leaflet Loader
  useEffect(() => {
    if ((window as any).L) {
      setLeafletLoaded(true);
      return;
    }

    const cssLink = document.createElement("link");
    cssLink.rel = "stylesheet";
    cssLink.href = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.css";
    cssLink.integrity = "sha256-p4NxAoJBhIIN+hmNHrzRCf9tD/miZyoHS5obTRR9BMY=";
    cssLink.crossOrigin = "";
    document.head.appendChild(cssLink);

    const jsScript = document.createElement("script");
    jsScript.src = "https://unpkg.com/leaflet@1.9.4/dist/leaflet.js";
    jsScript.integrity = "sha256-20nQCchB9co0qIjJZRGuk2/Z9VM+kNiyxNV1lvTlZBo=";
    jsScript.crossOrigin = "";
    jsScript.async = true;
    jsScript.onload = () => {
      setLeafletLoaded(true);
    };
    document.head.appendChild(jsScript);
  }, []);

  // Map drawing
  useEffect(() => {
    if (!leafletLoaded || !selectedDest || modalTab !== "map" || !mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    const lat = selectedDest.latitude || 7.8731;
    const lon = selectedDest.longitude || 80.7718;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current, { zoomControl: false }).setView([lat, lon], 12);
      L.control.zoom({ position: "topright" }).addTo(map);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      mapRef.current = map;
      markerRef.current = L.marker([lat, lon]).addTo(map);
      
      const popupContent = `
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px;">
          <h4 style="margin: 0 0 4px 0; color: #0f172a; font-weight: 800;">${selectedDest.name}</h4>
          <p style="margin: 0; color: #10b981; font-weight: 700;">LKR ${selectedDest.priceMin?.toLocaleString()} - LKR ${selectedDest.priceMax?.toLocaleString()}</p>
        </div>
      `;
      markerRef.current.bindPopup(popupContent).openPopup();
    } else {
      const map = mapRef.current;
      const marker = markerRef.current;
      map.setView([lat, lon], 12, { animate: true, duration: 1 });
      marker.setLatLng([lat, lon]);
      
      const popupContent = `
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px;">
          <h4 style="margin: 0 0 4px 0; color: #0f172a; font-weight: 800;">${selectedDest.name}</h4>
          <p style="margin: 0; color: #10b981; font-weight: 700;">LKR ${selectedDest.priceMin?.toLocaleString()} - LKR ${selectedDest.priceMax?.toLocaleString()}</p>
        </div>
      `;
      marker.setPopupContent(popupContent);
      setTimeout(() => marker.openPopup(), 1000);
    }
  }, [leafletLoaded, selectedDest?.id, modalTab]);

  // Cleanup map when closing modal or changing tabs
  useEffect(() => {
    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markerRef.current = null;
      }
    };
  }, [selectedDest?.id, modalTab]);

  const handleSaveFavorite = async (destId: string) => {
    if (!user || !token) {
      showToast("Please log in to save favorites.", "warning");
      return;
    }

    const currentFavs = user.savedFavorites?.destinations || [];
    let updatedFavs: string[];

    if (currentFavs.includes(destId)) {
      updatedFavs = currentFavs.filter((id) => id !== destId);
      showToast("Removed from saved favorites.", "info");
    } else {
      updatedFavs = [...currentFavs, destId];
      showToast("Added to saved favorites.", "success");
    }

    const success = await updateProfile({
      savedFavorites: {
        ...user.savedFavorites,
        destinations: updatedFavs,
      },
    });

    if (!success) {
      showToast("Error saving favorite.", "error");
    }
  };

  const handleAddReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedDest) return;

    const reviewerName = user ? user.name : "Anonymous Traveler";
    const isVerified = user ? true : false; // Logged in users are verified

    const reviewData = {
      destinationId: selectedDest.id,
      author: reviewerName,
      rating: newRating,
      comment: newComment,
      verified: isVerified,
    };

    try {
      const res = await fetch("/api/reviews", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(reviewData),
      });

      if (res.ok) {
        const saved = await res.json();
        const formatted = {
          ...saved,
          id: saved._id || saved.id,
        };
        setReviews([formatted, ...reviews]);
        showToast("Review submitted successfully!", "success");
      } else {
        showToast("Error saving review to backend.", "error");
      }
    } catch (err) {
      console.error("Error submitting review:", err);
      // Fallback local save in case server isn't up
      const review: Review = {
        id: Math.random().toString(36).substr(2, 9),
        destinationId: selectedDest.id,
        author: reviewerName,
        rating: newRating,
        comment: newComment,
        date: new Date().toISOString().split("T")[0],
        verified: isVerified,
      };
      setReviews([review, ...reviews]);
      showToast("Review added locally.", "info");
    }

    setNewComment("");
    setNewRating(5);
  };

  // Get distinct regions for filter dropdown
  const regions = [
    { value: "all", label: t.all },
    { value: "Cultural Triangle", label: language === "si" ? "සංස්කෘතික ත්‍රිකෝණය" : language === "ta" ? "கலாச்சார முக்கோணம்" : "Cultural Triangle" },
    { value: "South Coast", label: language === "si" ? "දකුණු වෙරළ තීරය" : language === "ta" ? "தெற்கு கடற்கரை" : "South Coast" },
    { value: "Hill Country", label: language === "si" ? "කඳුකර ප්‍රදේශය" : language === "ta" ? "மலை நாடு" : "Hill Country" },
    { value: "West Coast", label: language === "si" ? "බටහිර වෙරළ තීරය" : language === "ta" ? "மேற்கு கடற்கரை" : "West Coast" },
    { value: "Southern Wilds", label: language === "si" ? "දකුණු වනගත කලාපය" : language === "ta" ? "தெற்கு வனப்பகுதி" : "Southern Wilds" },
  ];

  const filteredDestinations = destinations.filter((dest) => {
    const searchString = `${dest.name} ${dest.description} ${dest.region}`.toLowerCase();
    const matchesSearch = searchString.includes(searchQuery.toLowerCase());
    const matchesRegion = selectedRegion === "all" || dest.region === selectedRegion;
    const matchesCategory = selectedCategory === "all" || dest.category === selectedCategory;
    const matchesBudget = selectedBudget === "all" || dest.budget === selectedBudget;

    return matchesSearch && matchesRegion && matchesCategory && matchesBudget;
  });

  return (
    <div className="space-y-8">
      {/* Search and Filters Header */}
      <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs transition-all duration-300">
        <h2 className="text-xl font-bold mb-4 flex items-center gap-2 text-primary">
          <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          Search & Filters
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {/* Search bar */}
          <div className="relative md:col-span-1">
            <input
              type="text"
              placeholder={t.searchPlaceholder}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 pl-10 pr-4 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary focus:border-transparent transition-all"
            />
            <svg className="absolute left-3 top-2.5 h-4.5 w-4.5 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>

          {/* Region Filter */}
          <div>
            <select
              value={selectedRegion}
              onChange={(e) => setSelectedRegion(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">{t.filterRegion}: {t.all}</option>
              {regions.slice(1).map((r) => (
                <option key={r.value} value={r.value}>
                  {r.label}
                </option>
              ))}
            </select>
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={selectedCategory}
              onChange={(e) => setSelectedCategory(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">{t.filterCategory}: {t.all}</option>
              <option value="historical">{t.historical}</option>
              <option value="nature">{t.nature}</option>
              <option value="beach">{t.beach}</option>
              <option value="adventure">{t.adventure}</option>
            </select>
          </div>

          {/* Budget Filter */}
          <div>
            <select
              value={selectedBudget}
              onChange={(e) => setSelectedBudget(e.target.value)}
              className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-sm focus:outline-hidden focus:ring-2 focus:ring-primary transition-all"
            >
              <option value="all">{t.filterBudget}: {t.all}</option>
              <option value="budget">{t.budget}</option>
              <option value="midRange">{t.midRange}</option>
              <option value="luxury">{t.luxury}</option>
            </select>
          </div>
        </div>
      </div>

      {/* Grid of Destinations */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredDestinations.map((dest) => {
          // Check if this destination has active alerts
          const destAlerts = alerts.filter((a) => a.destinationId === dest.id || a.destinationId === "all");
          const hasDanger = destAlerts.some((a) => a.severity === "danger");
          const hasWarning = destAlerts.some((a) => a.severity === "warning");

          const isSaved = user?.savedFavorites?.destinations?.includes(dest.id);

          return (
            <div
              key={dest.id}
              className="group bg-card-bg border border-border-custom rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col"
            >
              {/* Destination Image */}
              <div className="relative h-48 w-full overflow-hidden">
                <img
                  src={dest.image}
                  alt={dest.name}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/60 to-transparent" />

                {/* Badges */}
                <div className="absolute top-3 left-3 flex flex-wrap gap-1.5">
                  <span className="bg-primary/95 text-white text-xs font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider">
                    {t[dest.category]}
                  </span>
                  <span className="bg-amber-500/90 text-white text-xs font-semibold px-2.5 py-1 rounded-full">
                    {dest.budget === "budget" ? "$" : dest.budget === "midRange" ? "$$" : "$$$"}
                  </span>
                </div>

                {/* Favorite Button */}
                <button
                  onClick={() => handleSaveFavorite(dest.id)}
                  className="absolute top-3 right-3 p-2 rounded-full bg-white/20 hover:bg-white/40 text-white backdrop-blur-md transition-all duration-200"
                >
                  <svg
                    className={`w-5 h-5 ${isSaved ? "fill-red-500 text-red-500" : "text-white"}`}
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z"
                    />
                  </svg>
                </button>

                {/* Destination Name Overlay */}
                <div className="absolute bottom-3 left-4 right-4">
                  <h3 className="text-white font-bold text-lg leading-tight">
                    {language === "si" ? dest.nameSi : language === "ta" ? dest.nameTa : dest.name}
                  </h3>
                  <p className="text-slate-300 text-xs flex items-center gap-1 mt-0.5">
                    <svg className="w-3.5 h-3.5 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {language === "si" ? dest.regionSi : language === "ta" ? dest.regionTa : dest.region}
                  </p>
                </div>
              </div>

              {/* Card Body */}
              <div className="p-5 flex-1 flex flex-col justify-between">
                <div>
                  <p className="text-slate-600 dark:text-slate-400 text-sm line-clamp-3 mb-2">
                    {language === "si" ? dest.descriptionSi : language === "ta" ? dest.descriptionTa : dest.description}
                  </p>
                  {(dest.priceMin !== undefined && dest.priceMax !== undefined) && (
                    <p className="text-[11px] font-extrabold text-primary dark:text-emerald-450 mb-4 bg-primary/5 dark:bg-emerald-950/20 px-2.5 py-1 rounded-lg inline-block">
                      LKR {dest.priceMin === 0 && dest.priceMax === 0 ? "Free Admission" : `${dest.priceMin.toLocaleString()} - ${dest.priceMax.toLocaleString()} / person`}
                    </p>
                  )}
                </div>

                {/* Inline Alert Indicator */}
                {destAlerts.length > 0 && (
                  <div className={`mb-4 px-3 py-2 rounded-lg border text-xs flex items-start gap-2 ${
                    hasDanger
                      ? "bg-red-50 dark:bg-red-950/20 border-red-200 text-red-700 dark:text-red-300"
                      : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 text-amber-700 dark:text-amber-300"
                  }`}>
                    <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                    <div>
                      <span className="font-semibold">{t.disruptions}: </span>
                      {destAlerts[0].title}
                    </div>
                  </div>
                )}

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedDest(dest);
                      setModalTab("info");
                    }}
                    className="flex-1 text-center py-2 rounded-xl bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 font-semibold text-xs transition-colors"
                  >
                    View Guide
                  </button>
                  <button
                    onClick={() => onAddToItinerary(dest.name)}
                    className="flex-1 text-center py-2 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-xs transition-colors"
                  >
                    {t.addToItinerary}
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {filteredDestinations.length === 0 && (
        <div className="text-center py-12 bg-card-bg border border-border-custom rounded-2xl">
          <p className="text-slate-500">No destinations match your filters. Try adjusting them!</p>
        </div>
      )}

      {/* Guide Detail Modal */}
      {selectedDest && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-card-bg border border-border-custom rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative max-h-[90vh] flex flex-col">
            {/* Cover photo */}
            <div className="relative h-60 w-full shrink-0">
              <img src={selectedDest.image} alt={selectedDest.name} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/30 to-transparent" />

              {/* Close Button */}
              <button
                onClick={() => setSelectedDest(null)}
                className="absolute top-4 right-4 p-2 rounded-full bg-black/50 text-white hover:bg-black/70 transition-colors"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              <div className="absolute bottom-4 left-6 right-6">
                <span className="bg-accent text-slate-900 text-xs font-bold px-2 py-0.5 rounded-full uppercase mr-2">
                  {t[selectedDest.category]}
                </span>
                <h3 className="text-white text-2xl font-bold mt-1">
                  {language === "si" ? selectedDest.nameSi : language === "ta" ? selectedDest.nameTa : selectedDest.name}
                </h3>
                <p className="text-slate-300 text-sm mt-0.5 flex items-center gap-1">
                  <svg className="w-4 h-4 text-accent" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  </svg>
                  {language === "si" ? selectedDest.regionSi : language === "ta" ? selectedDest.regionTa : selectedDest.region}
                </p>
              </div>
            </div>

            {/* Modal Tabs */}
            <div className="flex border-b border-border-custom shrink-0 bg-slate-50 dark:bg-slate-950">
              <button
                onClick={() => setModalTab("info")}
                className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors ${
                  modalTab === "info" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                Overview
              </button>
              <button
                onClick={() => setModalTab("map")}
                className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors ${
                  modalTab === "map" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                Weather & Map
              </button>
              <button
                onClick={() => setModalTab("alerts")}
                className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                  modalTab === "alerts" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                {t.disruptions}
                {alerts.filter((a) => a.destinationId === selectedDest.id || a.destinationId === "all").length > 0 && (
                  <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse" />
                )}
              </button>
              <button
                onClick={() => setModalTab("reviews")}
                className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors ${
                  modalTab === "reviews" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                {t.reviews} ({reviews.filter((r) => r.destinationId === selectedDest.id).length})
              </button>
            </div>

            {/* Modal Scrollable Content */}
            <div className="p-6 overflow-y-auto flex-1 space-y-6">
              {modalTab === "info" && (
                <div className="space-y-6">
                  {/* LKR Price range per person indicator */}
                  {(selectedDest.priceMin !== undefined && selectedDest.priceMax !== undefined) && (
                    <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-3.5 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Estimated Price Range</p>
                        <p className="font-black text-primary text-sm mt-0.5">
                          {selectedDest.priceMin === 0 && selectedDest.priceMax === 0
                            ? "Free Admission"
                            : `LKR ${selectedDest.priceMin?.toLocaleString()} - LKR ${selectedDest.priceMax?.toLocaleString()} per person`}
                        </p>
                      </div>
                      <span className="text-[10px] bg-amber-500/10 text-amber-600 dark:text-amber-400 px-2 py-0.5 rounded font-bold uppercase">Rupees (LKR)</span>
                    </div>
                  )}

                  <div>
                    <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider mb-2">Description</h4>
                    <p className="text-slate-600 dark:text-slate-300 text-sm leading-relaxed">
                      {language === "si"
                        ? selectedDest.descriptionSi
                        : language === "ta"
                        ? selectedDest.descriptionTa
                        : selectedDest.description}
                    </p>
                  </div>

                  <div>
                    <h4 className="font-bold text-sm text-slate-400 uppercase tracking-wider mb-3">Key Highlights</h4>
                    <ul className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm text-slate-600 dark:text-slate-300">
                      {(language === "si"
                        ? selectedDest.highlightsSi
                        : language === "ta"
                        ? selectedDest.highlightsTa
                        : selectedDest.highlights
                      ).map((h, i) => (
                        <li key={i} className="flex items-center gap-2">
                          <svg className="w-4 h-4 text-emerald-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                          </svg>
                          <span>{h}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}

              {modalTab === "map" && (
                <div className="space-y-6 animate-fade-in">
                  {/* Weather Metrics display */}
                  {(() => {
                    const weather = getWeatherInfo(selectedDest.id);
                    return (
                      <div className="space-y-4">
                        <div className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-4.5 grid grid-cols-2 md:grid-cols-4 gap-4 shadow-inner">
                          <div className="text-center space-y-1">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Temperature</span>
                            <span className="block text-xl font-extrabold text-primary">{weather.temp}°C</span>
                            <span className="block text-[10px] text-slate-500 font-medium">{weather.condition}</span>
                          </div>
                          <div className="text-center space-y-1 border-l border-border-custom/50">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Humidity</span>
                            <span className="block text-xl font-extrabold text-slate-700 dark:text-slate-200">{weather.humidity}%</span>
                            <span className="block text-[10px] text-slate-500 font-medium">Relative</span>
                          </div>
                          <div className="text-center space-y-1 border-l border-border-custom/50">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Wind Speed</span>
                            <span className="block text-xl font-extrabold text-slate-700 dark:text-slate-200">{weather.wind} km/h</span>
                            <span className="block text-[10px] text-slate-500 font-medium">Breezy</span>
                          </div>
                          <div className="text-center space-y-1 border-l border-border-custom/50">
                            <span className="block text-[9px] font-bold text-slate-400 uppercase tracking-wider">Coordinates</span>
                            <span className="block text-xs font-bold text-slate-700 dark:text-slate-200 mt-2 truncate font-mono">
                              {selectedDest.latitude?.toFixed(4) || "7.8731"}, {selectedDest.longitude?.toFixed(4) || "80.7718"}
                            </span>
                          </div>
                        </div>

                        {/* 5-day Weather Forecast */}
                        <div>
                          <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider mb-2">5-Day Weather Forecast</h4>
                          <div className="grid grid-cols-5 gap-2">
                            {weather.forecast.map((f, i) => (
                              <div key={i} className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg p-2 text-center text-xs space-y-0.5">
                                <span className="block font-bold text-slate-400 text-[10px] uppercase">{f.day}</span>
                                <span className="block font-extrabold text-slate-800 dark:text-slate-200">{f.temp}°C</span>
                                <span className="block text-[9px] text-slate-500 leading-tight truncate">{f.condition}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Leaflet Map container */}
                  <div className="space-y-2">
                    <h4 className="font-bold text-[10px] text-slate-400 uppercase tracking-wider">Interactive Map (Zoom & Scan)</h4>
                    <div className="relative rounded-xl overflow-hidden border border-border-custom shadow-inner bg-slate-100 dark:bg-slate-950">
                      <div ref={mapContainerRef} style={{ height: "250px", width: "100%" }} className="z-10" />
                    </div>
                  </div>
                </div>
              )}

              {modalTab === "alerts" && (
                <div className="space-y-4">
                  {alerts.filter((a) => a.destinationId === selectedDest.id || a.destinationId === "all").length === 0 ? (
                    <div className="text-center py-6 text-slate-500 text-sm">
                      No active travel warnings for this destination. Safe travels!
                    </div>
                  ) : (
                    alerts
                      .filter((a) => a.destinationId === selectedDest.id || a.destinationId === "all")
                      .map((alert) => (
                        <div
                          key={alert.id}
                          className={`p-4 rounded-xl border flex gap-3 ${
                            alert.severity === "danger"
                              ? "bg-red-50 dark:bg-red-950/20 border-red-200 text-red-950 dark:text-red-200"
                              : alert.severity === "warning"
                              ? "bg-amber-50 dark:bg-amber-950/20 border-amber-200 text-amber-950 dark:text-amber-200"
                              : "bg-sky-50 dark:bg-sky-950/20 border-sky-200 text-sky-950 dark:text-sky-200"
                          }`}
                        >
                          <svg className="w-5 h-5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <div className="text-sm">
                            <div className="font-bold flex items-center gap-2">
                              <span>{alert.title}</span>
                              <span className={`text-[10px] uppercase font-semibold px-2 py-0.2 rounded-full ${
                                alert.severity === "danger"
                                  ? "bg-red-200 text-red-800"
                                  : alert.severity === "warning"
                                  ? "bg-amber-200 text-amber-800"
                                  : "bg-sky-200 text-sky-800"
                              }`}>
                                {alert.type}
                              </span>
                            </div>
                            <p className="mt-1 text-xs opacity-90">{alert.message}</p>
                          </div>
                        </div>
                      ))
                  )}
                </div>
              )}

              {modalTab === "reviews" && (
                <div className="space-y-6">
                  {/* Write a Review */}
                  <form onSubmit={handleAddReview} className="bg-slate-50 dark:bg-slate-900 border border-border-custom p-4 rounded-xl space-y-4">
                    <h4 className="font-bold text-sm text-slate-700 dark:text-slate-300">{t.writeReview}</h4>

                    <div className="flex gap-2 items-center">
                      <span className="text-xs text-slate-500">{t.rating}:</span>
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setNewRating(star)}
                          className="focus:outline-hidden"
                        >
                          <svg
                            className={`w-5 h-5 ${star <= newRating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`}
                            fill="none"
                            viewBox="0 0 24 24"
                            stroke="currentColor"
                          >
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                          </svg>
                        </button>
                      ))}
                    </div>

                    <div>
                      <textarea
                        required
                        rows={3}
                        placeholder="Share your experience (crowd sizes, best times, transport modes...)"
                        value={newComment}
                        onChange={(e) => setNewComment(e.target.value)}
                        className="w-full bg-white dark:bg-slate-950 border border-border-custom rounded-lg p-2.5 text-xs focus:outline-hidden focus:ring-2 focus:ring-primary"
                      />
                    </div>

                    <button
                      type="submit"
                      className="bg-primary hover:bg-primary-hover text-white font-bold text-xs px-4 py-2 rounded-lg transition-colors"
                    >
                      {t.submit}
                    </button>
                  </form>

                  {/* Reviews List */}
                  <div className="space-y-4">
                    {reviews.filter((r) => r.destinationId === selectedDest.id).length === 0 ? (
                      <div className="text-center py-4 text-slate-500 text-xs">
                        No reviews yet. Be the first to share your thoughts!
                      </div>
                    ) : (
                      reviews
                        .filter((r) => r.destinationId === selectedDest.id)
                        .map((review) => (
                          <div key={review.id} className="border-b border-border-custom pb-4 last:border-b-0 space-y-1">
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-2">
                                <span className="font-semibold text-sm text-slate-700 dark:text-slate-300">{review.author}</span>
                                {review.verified && (
                                  <span className="bg-emerald-100 text-emerald-800 text-[10px] font-bold px-1.5 py-0.2 rounded-sm flex items-center gap-0.5">
                                    <svg className="w-3 h-3 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                    </svg>
                                    {t.verifiedUser}
                                  </span>
                                )}
                              </div>
                              <span className="text-[10px] text-slate-400">{review.date}</span>
                            </div>

                            <div className="flex gap-0.5">
                              {[1, 2, 3, 4, 5].map((star) => (
                                <svg
                                  key={star}
                                  className={`w-3.5 h-3.5 ${star <= review.rating ? "text-amber-400 fill-amber-400" : "text-slate-300"}`}
                                  fill="none"
                                  viewBox="0 0 24 24"
                                  stroke="currentColor"
                                >
                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.915c.969 0 1.371 1.24.588 1.81l-3.976 2.888a1 1 0 00-.363 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.888a1 1 0 00-1.176 0l-3.976 2.888c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.363-1.118l-3.976-2.888c-.784-.57-.38-1.81.588-1.81h4.914a1 1 0 00.951-.69l1.519-4.674z" />
                                </svg>
                              ))}
                            </div>

                            <p className="text-slate-600 dark:text-slate-300 text-xs leading-relaxed pt-1">
                              {review.comment}
                            </p>
                          </div>
                        ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Bottom Actions */}
            <div className="border-t border-border-custom p-4 bg-slate-50 dark:bg-slate-950 flex gap-3 shrink-0">
              <button
                onClick={() => handleSaveFavorite(selectedDest.id)}
                className="flex-1 text-center py-2.5 rounded-xl border border-border-custom hover:bg-slate-100 dark:hover:bg-slate-900 font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <svg
                  className={`w-4 h-4 ${user?.savedFavorites?.destinations?.includes(selectedDest.id) ? "fill-red-500 text-red-500" : ""}`}
                  fill="none"
                  viewBox="0 0 24 24"
                  stroke="currentColor"
                >
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4.318 6.318a4.5 4.5 0 000 6.364L12 20.364l7.682-7.682a4.5 4.5 0 00-6.364-6.364L12 7.636l-1.318-1.318a4.5 4.5 0 00-6.364 0z" />
                </svg>
                {user?.savedFavorites?.destinations?.includes(selectedDest.id)
                  ? t.removeFromFavorites
                  : t.addToFavorites}
              </button>
              <button
                onClick={() => {
                  onAddToItinerary(selectedDest.name);
                  setSelectedDest(null);
                }}
                className="flex-1 text-center py-2.5 rounded-xl bg-primary hover:bg-primary-hover text-white font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
                {t.addToItinerary}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
