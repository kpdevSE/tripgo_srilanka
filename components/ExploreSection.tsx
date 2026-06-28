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
  const [modalTab, setModalTab] = useState<"info" | "alerts" | "reviews" | "map" | "food">("info");

  // Reviews state (local & backend synced)
  const [reviews, setReviews] = useState<Review[]>([]);
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState("");

  // AI Local Insights Summary states and functions
  const [aiInsight, setAiInsight] = useState<string>("");
  const [loadingInsight, setLoadingInsight] = useState<boolean>(false);

  // AI Virtual Audio Guide states
  const [audioGuideScript, setAudioGuideScript] = useState<string>("");
  const [loadingAudioGuide, setLoadingAudioGuide] = useState<boolean>(false);
  const [isSpeaking, setIsSpeaking] = useState<boolean>(false);
  const [isPaused, setIsPaused] = useState<boolean>(false);
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  // AI Sentiment Summary states
  interface SentimentData {
    score: number;
    pros: string[];
    cons: string[];
  }
  const [sentimentData, setSentimentData] = useState<SentimentData | null>(null);
  const [loadingSentiment, setLoadingSentiment] = useState<boolean>(false);

  // AI Gastronomy states
  const [aiFoodGuide, setAiFoodGuide] = useState<string>("");
  const [loadingFoodGuide, setLoadingFoodGuide] = useState<boolean>(false);

  useEffect(() => {
    if (typeof window !== "undefined" && window.speechSynthesis) {
      synthRef.current = window.speechSynthesis;
    }
  }, []);

  // Stop speaking and clear AI data when selectedDest changes
  useEffect(() => {
    setAiInsight("");
    setAudioGuideScript("");
    setSentimentData(null);
    setAiFoodGuide("");
    if (synthRef.current) {
      synthRef.current.cancel();
    }
    setIsSpeaking(false);
    setIsPaused(false);
  }, [selectedDest]);

  const handleFetchAudioGuide = async () => {
    if (!selectedDest) return;
    setLoadingAudioGuide(true);
    try {
      console.log("[FRONTEND EXPLORE SECTION AI AUDIO GUIDE] Generating guide for:", selectedDest.name);
      const res = await fetch("/api/ai/audioguide", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          destinationName: selectedDest.name,
          description: selectedDest.description
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND EXPLORE SECTION AI AUDIO GUIDE] Received:", data);
        setAudioGuideScript(data.script);
      } else {
        console.error("[FRONTEND EXPLORE SECTION AI AUDIO GUIDE] Server error status:", res.status);
        showToast("Failed to fetch audio guide script.", "error");
      }
    } catch (err) {
      console.error("[FRONTEND EXPLORE SECTION AI AUDIO GUIDE] Error:", err);
      showToast("Error generating audio guide.", "error");
    } finally {
      setLoadingAudioGuide(false);
    }
  };

  const handlePlayAudioGuide = () => {
    if (!synthRef.current || !audioGuideScript) return;

    if (isPaused) {
      synthRef.current.resume();
      setIsPaused(false);
      setIsSpeaking(true);
      return;
    }

    synthRef.current.cancel();

    const utterance = new SpeechSynthesisUtterance(audioGuideScript);
    utteranceRef.current = utterance;

    const voices = synthRef.current.getVoices();
    const englishVoice = voices.find(v => v.lang.startsWith("en-"));
    if (englishVoice) {
      utterance.voice = englishVoice;
    }

    utterance.onend = () => {
      setIsSpeaking(false);
      setIsPaused(false);
    };

    utterance.onerror = (e) => {
      console.error("[FRONTEND EXPLORE SECTION AI AUDIO GUIDE] TTS error:", e);
      setIsSpeaking(false);
      setIsPaused(false);
    };

    setIsSpeaking(true);
    setIsPaused(false);
    synthRef.current.speak(utterance);
  };

  const handlePauseAudioGuide = () => {
    if (!synthRef.current) return;
    synthRef.current.pause();
    setIsPaused(true);
    setIsSpeaking(false);
  };

  const handleStopAudioGuide = () => {
    if (!synthRef.current) return;
    synthRef.current.cancel();
    setIsSpeaking(false);
    setIsPaused(false);
  };

  const handleFetchSentiment = async () => {
    if (!selectedDest) return;
    const destReviews = reviews.filter(r => r.destinationId === selectedDest.id);
    if (destReviews.length === 0) {
      showToast("There are no reviews for this destination yet to analyze.", "warning");
      return;
    }

    setLoadingSentiment(true);
    try {
      console.log("[FRONTEND EXPLORE SECTION AI SENTIMENT] Analyzing reviews:", destReviews);
      const res = await fetch("/api/ai/sentiment", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          reviews: destReviews.map(r => r.comment)
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND EXPLORE SECTION AI SENTIMENT] Analysis Success:", data);
        setSentimentData(data.sentiment);
        showToast("Review sentiment analyzed successfully!", "success");
      } else {
        console.error("[FRONTEND EXPLORE SECTION AI SENTIMENT] Server error status:", res.status);
        showToast("Failed to fetch sentiment analysis.", "error");
      }
    } catch (err) {
      console.error("[FRONTEND EXPLORE SECTION AI SENTIMENT] Error:", err);
      showToast("Error generating sentiment summary.", "error");
    } finally {
      setLoadingSentiment(false);
    }
  };

  const handleFetchInsight = async () => {
    if (!selectedDest) return;
    setLoadingInsight(true);
    try {
      const destAlerts = alerts.filter(a => a.destinationId === selectedDest.id || a.destinationId === "all");
      const destReviews = reviews.filter(r => r.destinationId === selectedDest.id);
      
      const alertsText = destAlerts.map(a => `${a.type.toUpperCase()} alert: ${a.title} - ${a.message}`).join("\n") || "No active warnings.";
      const reviewsText = destReviews.map(r => `[Rating: ${r.rating}/5] ${r.comment}`).slice(0, 5).join("\n") || "No traveler reviews yet.";

      const promptMessage = `Provide an "AI Local Insights Summary" for ${selectedDest.name} located in ${selectedDest.region}, Sri Lanka.
Here is the destination information:
Description: ${selectedDest.description}
Highlights: ${selectedDest.highlights.join(", ")}
Active travel alerts/warnings:
${alertsText}
Recent traveler reviews:
${reviewsText}

Create a tailored advice card formatted as a bulleted tip sheet. Include:
1. Destination summary & vibe.
2. Custom packing advice (what to wear, what to bring).
3. Peak hours, crowd patterns, and best times of day to visit.
4. Estimated local costs or budget tips formatted strictly in Sri Lankan Rupees (LKR).
Ensure responses are premium, concise, structured with clear bold headers (e.g. using ###), and contain only valid LKR price references. Do not include raw single quotes in JSX, make sure to escape them or return clean text.`;

      console.log("[FRONTEND EXPLORE SECTION AI INSIGHT] Request Prompt:", promptMessage);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: promptMessage
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND EXPLORE SECTION AI INSIGHT] Response Success:", data);
        setAiInsight(data.response);
      } else {
        console.error("[FRONTEND EXPLORE SECTION AI INSIGHT] Server Error Status:", res.status);
        setAiInsight("Failed to generate AI insights. Please try again.");
      }
    } catch (err) {
      console.error("[FRONTEND EXPLORE SECTION AI INSIGHT] Error occurred:", err);
      setAiInsight("Error connecting to AI helper.");
    } finally {
      setLoadingInsight(false);
    }
  };

  const handleFetchFoodGuide = async () => {
    if (!selectedDest) return;
    setLoadingFoodGuide(true);
    try {
      const dietPref = user?.preferences?.find(p => p.startsWith("diet:"))?.replace("diet:", "") || "None";
      const promptMessage = `Provide a localized gastronomy and traditional food guide for ${selectedDest.name} in ${selectedDest.region}, Sri Lanka.
The traveler has the following dietary preference/restriction: ${dietPref}.
Please recommend 3 traditional dishes or local food experiences in ${selectedDest.name} (or the broader ${selectedDest.region} region) that match this dietary preference.
For each dish/experience, explain:
1. What it is and its main ingredients.
2. Why it fits the dietary preference.
3. 1-2 authentic spots or local eating options in this area.
Also, provide a 1-sentence tip on local dining etiquette in Sri Lanka.
Format the response with clear bold headers (e.g. ###) and bullet points. Make sure all prices or cost estimates are strictly in Sri Lankan Rupees (LKR).
Do not include raw single quotes in JSX, make sure to escape them or return clean text.`;

      console.log("[FRONTEND EXPLORE SECTION AI FOOD GUIDE] Request Prompt:", promptMessage);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          message: promptMessage
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND EXPLORE SECTION AI FOOD GUIDE] Response Success:", data);
        setAiFoodGuide(data.response);
      } else {
        console.error("[FRONTEND EXPLORE SECTION AI FOOD GUIDE] Server Error Status:", res.status);
        setAiFoodGuide("Failed to generate AI culinary recommendations. Please try again.");
      }
    } catch (err) {
      console.error("[FRONTEND EXPLORE SECTION AI FOOD GUIDE] Error occurred:", err);
      setAiFoodGuide("Error connecting to AI helper.");
    } finally {
      setLoadingFoodGuide(false);
    }
  };

  const formatBoldText = (text: string) => {
    const parts = text.split(/(\*\*.*?\*\*)/g);
    return parts.map((part, i) => {
      if (part.startsWith("**") && part.endsWith("**")) {
        return <strong key={i} className="font-bold text-slate-900 dark:text-slate-100">{part.slice(2, -2)}</strong>;
      }
      return part;
    });
  };

  const formatMarkdown = (text: string) => {
    if (!text) return null;
    return text.split("\n").map((line, index) => {
      if (line.startsWith("###")) {
        return (
          <h4 key={index} className="font-extrabold text-sm text-slate-805 dark:text-slate-200 mt-4 mb-2">
            {line.replace("###", "").trim()}
          </h4>
        );
      }
      if (line.startsWith("##")) {
        return (
          <h3 key={index} className="font-extrabold text-base text-slate-805 dark:text-slate-100 mt-4 mb-2">
            {line.replace("##", "").trim()}
          </h3>
        );
      }
      if (line.startsWith("-") || line.startsWith("*")) {
        const cleanLine = line.replace(/^[-*]\s*/, "");
        return (
          <li key={index} className="list-disc list-inside ml-2 text-xs text-slate-600 dark:text-slate-350 my-1">
            {formatBoldText(cleanLine)}
          </li>
        );
      }
      if (line.trim() === "") {
        return <div key={index} className="h-2" />;
      }
      return (
        <p key={index} className="text-xs text-slate-600 dark:text-slate-350 my-1">
          {formatBoldText(line)}
        </p>
      );
    });
  };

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
              <button
                onClick={() => setModalTab("food")}
                className={`flex-1 py-3 text-center text-xs font-bold border-b-2 transition-colors flex items-center justify-center gap-1.5 ${
                  modalTab === "food" ? "border-primary text-primary" : "border-transparent text-slate-500"
                }`}
              >
                <svg className="w-3.5 h-3.5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.582V14M3 15.582V14m0 0a8.003 8.003 0 0116 0M3 14h16m-9-6v3m3-3v3M7 8v3" /></svg>
                <span>Local Food</span>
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

                  {/* AI Local Insights Summary */}
                  <div className="bg-primary/5 border border-primary/10 rounded-xl p-4.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-primary">
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                        </svg>
                        <h4 className="font-bold text-xs uppercase tracking-wider">AI Local Insights &amp; Advice</h4>
                      </div>
                      <button
                        onClick={handleFetchInsight}
                        disabled={loadingInsight}
                        className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        {loadingInsight ? "Analyzing..." : aiInsight ? "Regenerate Insight" : "Generate Insight"}
                      </button>
                    </div>

                    {loadingInsight ? (
                      <div className="py-4 flex flex-col items-center justify-center space-y-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-[10px] text-slate-500">Querying Gemini local guide AI...</p>
                      </div>
                    ) : aiInsight ? (
                      <div className="text-xs space-y-1 bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-border-custom max-h-60 overflow-y-auto">
                        {formatMarkdown(aiInsight)}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Click the button to get Gemini to analyze weather, warnings, traveler reviews, and overview details to generate customized packing list, peak hours, and local price guidelines in LKR.
                      </p>
                    )}
                  </div>

                  {/* AI Virtual Audio Guide */}
                  <div className="bg-primary/5 border border-primary/10 rounded-xl p-4.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-primary">
                        <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                        </svg>
                        <h4 className="font-bold text-xs uppercase tracking-wider">AI Storyteller Audio Guide</h4>
                      </div>
                      {!audioGuideScript && (
                        <button
                          onClick={handleFetchAudioGuide}
                          disabled={loadingAudioGuide}
                          className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {loadingAudioGuide ? "Generating..." : "Generate Audio Guide"}
                        </button>
                      )}
                    </div>

                    {loadingAudioGuide ? (
                      <div className="py-4 flex flex-col items-center justify-center space-y-2">
                        <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-[10px] text-slate-500">Writing custom historical narrative script...</p>
                      </div>
                    ) : audioGuideScript ? (
                      <div className="space-y-3 bg-white dark:bg-slate-900/60 p-3 rounded-lg border border-border-custom">
                        <p className="text-[11px] italic text-slate-600 dark:text-slate-300 leading-relaxed">
                          "{audioGuideScript}"
                        </p>
                        <div className="flex items-center gap-2 pt-1 border-t border-border-custom">
                          {!isSpeaking ? (
                            <button
                              onClick={handlePlayAudioGuide}
                              className="flex items-center gap-1 bg-green-600 hover:bg-green-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M8 5v14l11-7z"/>
                              </svg>
                              {isPaused ? "Resume Audio" : "Play Audio Guide"}
                            </button>
                          ) : (
                            <button
                              onClick={handlePauseAudioGuide}
                              className="flex items-center gap-1 bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z"/>
                              </svg>
                              Pause Audio
                            </button>
                          )}
                          {(isSpeaking || isPaused) && (
                            <button
                              onClick={handleStopAudioGuide}
                              className="flex items-center gap-1 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                            >
                              <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                                <path d="M6 6h12v12H6z"/>
                              </svg>
                              Stop
                            </button>
                          )}
                          <button
                            onClick={handleFetchAudioGuide}
                            disabled={loadingAudioGuide}
                            className="text-[9px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline font-semibold ml-auto cursor-pointer"
                          >
                            Regenerate script
                          </button>
                        </div>
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 leading-relaxed">
                        Generate a localized 3-sentence historical narrative narration script for this place, then play it out loud.
                      </p>
                    )}
                  </div>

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

                  {/* AI Review Sentiment Analyzer */}
                  {reviews.filter((r) => r.destinationId === selectedDest.id).length > 0 && (
                    <div className="bg-primary/5 border border-primary/10 rounded-xl p-4.5 space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1.5 text-primary">
                          <svg className="w-5 h-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                          </svg>
                          <h4 className="font-bold text-xs uppercase tracking-wider">Gemini Sentiment Analytics</h4>
                        </div>
                        <button
                          type="button"
                          onClick={handleFetchSentiment}
                          disabled={loadingSentiment}
                          className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                        >
                          {loadingSentiment ? "Analyzing..." : sentimentData ? "Re-Analyze Sentiment" : "Analyze Reviews"}
                        </button>
                      </div>

                      {loadingSentiment ? (
                        <div className="py-4 flex flex-col items-center justify-center space-y-2">
                          <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
                          <p className="text-[10px] text-slate-500">Aggregating and processing traveler feedback...</p>
                        </div>
                      ) : sentimentData ? (
                        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 bg-white dark:bg-slate-900/60 p-4.5 rounded-lg border border-border-custom items-center">
                          {/* Radial Gauge Column */}
                          <div className="md:col-span-3 flex flex-col items-center justify-center text-center border-r md:border-r border-border-custom pr-4">
                            <svg className="w-18 h-18" viewBox="0 0 36 36">
                              <path
                                className="text-slate-100 dark:text-slate-800"
                                strokeWidth="3"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <path
                                className={`${
                                  sentimentData.score >= 80 ? "text-green-500" :
                                  sentimentData.score >= 60 ? "text-amber-500" : "text-red-500"
                                } transition-all duration-1000 ease-out`}
                                strokeDasharray={`${sentimentData.score}, 100`}
                                strokeWidth="3"
                                strokeLinecap="round"
                                stroke="currentColor"
                                fill="none"
                                d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831"
                              />
                              <text x="18" y="20.5" className="text-[7.5px] font-extrabold fill-slate-800 dark:fill-white" textAnchor="middle">
                                {sentimentData.score}%
                              </text>
                            </svg>
                            <span className="text-[10px] font-bold text-slate-500 mt-2 uppercase tracking-wider">Positivity Index</span>
                          </div>

                          {/* Pros & Cons Columns */}
                          <div className="md:col-span-9 space-y-3 pl-2">
                            <div>
                              <h5 className="text-[10px] font-extrabold text-green-600 dark:text-green-400 uppercase tracking-wider flex items-center gap-1">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-600"></span> Key Strengths (Pros)
                              </h5>
                              <ul className="list-disc list-inside text-[11px] text-slate-600 dark:text-slate-300 mt-1 pl-1 space-y-0.5">
                                {sentimentData.pros.map((pro, index) => (
                                  <li key={index}>{pro}</li>
                                ))}
                              </ul>
                            </div>
                            {sentimentData.cons && sentimentData.cons.length > 0 && (
                              <div>
                                <h5 className="text-[10px] font-extrabold text-red-500 uppercase tracking-wider flex items-center gap-1">
                                  <span className="w-1.5 h-1.5 rounded-full bg-red-500"></span> Common Critiques (Cons)
                                </h5>
                                <ul className="list-disc list-inside text-[11px] text-slate-600 dark:text-slate-300 mt-1 pl-1 space-y-0.5">
                                  {sentimentData.cons.map((con, index) => (
                                    <li key={index}>{con}</li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        </div>
                      ) : (
                        <p className="text-[11px] text-slate-500 leading-relaxed">
                          Analyze overall sentiment, top strengths, and traveler complaints for this destination using AI review text processing.
                        </p>
                      )}
                    </div>
                  )}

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
              {modalTab === "food" && (
                <div className="space-y-6 animate-fade-in">
                  <div className="bg-amber-500/5 border border-amber-500/10 rounded-xl p-4.5 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-1.5 text-amber-655 dark:text-amber-400">
                        <svg className="w-4 h-4 text-amber-600 dark:text-amber-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.582V14M3 15.582V14m0 0a8.003 8.003 0 0116 0M3 14h16m-9-6v3m3-3v3M7 8v3" /></svg>
                        <h4 className="font-bold text-xs uppercase tracking-wider">AI Local Food &amp; Culinary Guide</h4>
                      </div>
                      <button
                        onClick={handleFetchFoodGuide}
                        disabled={loadingFoodGuide}
                        className="bg-amber-600 hover:bg-amber-700 disabled:opacity-50 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        {loadingFoodGuide ? "Preparing..." : aiFoodGuide ? "Regenerate Guide" : "Explore Dishes"}
                      </button>
                    </div>

                    <div className="text-slate-500 text-[11px] leading-relaxed border-t border-amber-500/10 pt-2 flex items-center justify-between">
                      <span>
                        Dietary Preference: <strong className="text-amber-700 dark:text-amber-300 capitalize">{user?.preferences?.find(p => p.startsWith("diet:"))?.replace("diet:", "") || "None / Anything"}</strong>
                      </span>
                      {!user && (
                        <span className="text-red-500 italic text-[10px]">Log in to customize culinary advice to your diet</span>
                      )}
                    </div>

                    {loadingFoodGuide ? (
                      <div className="py-6 flex flex-col items-center justify-center space-y-2">
                        <div className="w-5 h-5 border-2 border-amber-600 border-t-transparent rounded-full animate-spin"></div>
                        <p className="text-[10px] text-slate-500">Querying Gemini culinary advisor...</p>
                      </div>
                    ) : aiFoodGuide ? (
                      <div className="text-xs space-y-1 bg-white dark:bg-slate-900/60 p-4 rounded-lg border border-border-custom max-h-72 overflow-y-auto leading-relaxed text-slate-600 dark:text-slate-350">
                        {formatMarkdown(aiFoodGuide)}
                      </div>
                    ) : (
                      <p className="text-[11px] text-slate-500 leading-relaxed pt-1">
                        Click the button to get Gemini to construct a localized gastronomy profile for {selectedDest.name}. We will filter traditional Sri Lankan dishes (ingredients, prep style) and authentic dining spots in {selectedDest.region} tailored specifically to your diet.
                      </p>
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
