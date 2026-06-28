"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { Language, translations } from "@/utils/languages";
import { TravelAlert } from "@/utils/mockData";

interface ItineraryPlannerProps {
  language: Language;
  alerts: TravelAlert[];
  initialAddItemTrigger?: string | null;
  onClearTrigger?: () => void;
  initialPlannerTab?: "timeline" | "warnings" | "aigen";
}

interface ItineraryItem {
  id: string;
  day: number;
  type: "destination" | "accommodation" | "activity" | "transport";
  name: string;
  details: string;
  time: string;
}

export default function ItineraryPlanner({
  language,
  alerts,
  initialAddItemTrigger,
  onClearTrigger,
  initialPlannerTab,
}: ItineraryPlannerProps) {
  const { user, token, updateProfile } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  // AI Plan Generator State
  const [loadingAI, setLoadingAI] = useState(false);

  // Itinerary state
  const [itinerary, setItinerary] = useState<ItineraryItem[]>([]);
  const [activeDay, setActiveDay] = useState(1);
  const [showAddModal, setShowAddModal] = useState(false);
  const [activePlannerTab, setActivePlannerTab] = useState<"timeline" | "warnings" | "aigen">(
    initialPlannerTab || "timeline"
  );

  useEffect(() => {
    if (initialPlannerTab) {
      setActivePlannerTab(initialPlannerTab);
    }
  }, [initialPlannerTab]);

  // Form state
  const [formDay, setFormDay] = useState(1);
  const [formType, setFormType] = useState<"destination" | "accommodation" | "activity" | "transport">("destination");
  const [formName, setFormName] = useState("");
  const [formDetails, setFormDetails] = useState("");
  const [formTime, setFormTime] = useState("09:00");

  useEffect(() => {
    // Load itinerary from localStorage
    const defaultItinerary: ItineraryItem[] = [
      {
        id: "i1",
        day: 1,
        type: "destination",
        name: "Colombo Metropolis",
        details: "Arrive at Bandaranaike International Airport (CMB) and check in.",
        time: "08:30 AM",
      },
      {
        id: "i2",
        day: 1,
        type: "accommodation",
        name: "Galle Face Hotel",
        details: "Historic sea-facing hotel close to local markets.",
        time: "02:00 PM",
      },
      {
        id: "i3",
        day: 2,
        type: "transport",
        name: "Train ride to Kandy",
        details: "Scenic railway transit from Colombo Fort station to Kandy.",
        time: "07:00 AM",
      },
      {
        id: "i4",
        day: 2,
        type: "destination",
        name: "Kandy Sacred City",
        details: "Explore the Temple of the Sacred Tooth Relic.",
        time: "11:30 AM",
      },
      {
        id: "i5",
        day: 3,
        type: "destination",
        name: "Ella Mountain Village",
        details: "Travel to Ella. Hike Little Adam's Peak at sunset.",
        time: "09:00 AM",
      },
      {
        id: "i6",
        day: 3,
        type: "activity",
        name: "Nine Arch Bridge",
        details: "Capture photos of the afternoon blue train crossing.",
        time: "03:30 PM",
      },
    ];

    const loadItinerary = async () => {
      if (token) {
        try {
          const res = await fetch("/api/itineraries", {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          });
          if (res.ok) {
            const data = await res.json();
            const formatted = data.map((item: any) => ({
              id: item._id || item.id,
              day: item.day,
              type: item.type,
              name: item.name,
              details: item.details,
              time: item.time,
            }));
            setItinerary(formatted);
          } else {
            const stored = localStorage.getItem("tipgo_itinerary");
            setItinerary(stored ? JSON.parse(stored) : defaultItinerary);
          }
        } catch (err) {
          console.error("Error loading itinerary:", err);
          const stored = localStorage.getItem("tipgo_itinerary");
          setItinerary(stored ? JSON.parse(stored) : defaultItinerary);
        }
      } else {
        const stored = localStorage.getItem("tipgo_itinerary");
        if (stored) {
          setItinerary(JSON.parse(stored));
        } else {
          setItinerary(defaultItinerary);
          localStorage.setItem("tipgo_itinerary", JSON.stringify(defaultItinerary));
        }
      }
    };

    loadItinerary();
  }, [token]);

  // Handle addition of destination from Explore tab
  useEffect(() => {
    if (initialAddItemTrigger) {
      setFormName(initialAddItemTrigger);
      setFormType("destination");
      setFormDay(activeDay);
      setShowAddModal(true);
      if (onClearTrigger) onClearTrigger();
    }
  }, [initialAddItemTrigger, activeDay, onClearTrigger]);

  const maxDay = itinerary.reduce((max, item) => (item.day > max ? item.day : max), 3);
  const daysArray = Array.from({ length: Math.max(maxDay, 3) }, (_, i) => i + 1);

  const saveItinerary = async (updated: ItineraryItem[]) => {
    setItinerary(updated);
    localStorage.setItem("tipgo_itinerary", JSON.stringify(updated));

    if (user && token) {
      try {
        await fetch("/api/itineraries", {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ items: updated }),
        });
      } catch (err) {
        console.error("Error saving itinerary to backend:", err);
      }
    }
  };

  const handleGenerateAIItinerary = async () => {
    setLoadingAI(true);
    try {
      const cleanedPrefs = user ? (user.preferences || []).filter(p => !p.startsWith("pace:") && !p.startsWith("diet:")) : ["culture", "nature"];
      const travelPace = user?.preferences?.find(p => p.startsWith("pace:"))?.replace("pace:", "") || "standard";
      const dietaryNeed = user?.preferences?.find(p => p.startsWith("diet:"))?.replace("diet:", "") || "none";

      const requestPayload = {
        preferences: cleanedPrefs,
        pace: travelPace,
        diet: dietaryNeed
      };

      console.log("[FRONTEND ITINERARY PLANNER AI] Requesting itinerary generation:", requestPayload);

      const res = await fetch("/api/ai/itinerary", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(requestPayload)
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND ITINERARY PLANNER AI] Generation success data:", data);

        if (data.itinerary && Array.isArray(data.itinerary)) {
          const generatedItems: ItineraryItem[] = [];
          
          data.itinerary.forEach((dayData: any) => {
            const dayNum = Number(dayData.day);
            
            generatedItems.push({
              id: `ai-dest-${dayNum}-${Math.random().toString(36).substr(2, 5)}`,
              day: dayNum,
              type: "destination",
              name: dayData.title || `Day ${dayNum} Focus`,
              details: `AI Curated Exploration Day`,
              time: "08:00 AM"
            });

            if (Array.isArray(dayData.activities)) {
              dayData.activities.forEach((act: any) => {
                generatedItems.push({
                  id: `ai-act-${Math.random().toString(36).substr(2, 9)}`,
                  day: dayNum,
                  type: "activity",
                  name: act.activity,
                  details: `${act.description} (Location: ${act.location || "N/A"}. Cost: ${act.cost || "Free"})`,
                  time: act.time || "10:00 AM"
                });
              });
            }

            if (Array.isArray(dayData.diningRecommendations)) {
              dayData.diningRecommendations.forEach((dining: any) => {
                const times = ["07:30 AM", "01:00 PM", "07:30 PM"];
                const mealTime = dining.meal?.toLowerCase().includes("breakfast") ? times[0] : 
                                 dining.meal?.toLowerCase().includes("lunch") ? times[1] : times[2];
                generatedItems.push({
                  id: `ai-dine-${Math.random().toString(36).substr(2, 9)}`,
                  day: dayNum,
                  type: "activity",
                  name: `${dining.meal || "Meal"}: ${dining.venue || "Local Cafe"}`,
                  details: dining.note || "Recommended dining venue matching preferences.",
                  time: mealTime
                });
              });
            }
          });

          const sorted = generatedItems.sort((a, b) => {
            if (a.day !== b.day) return a.day - b.day;
            return a.time.localeCompare(b.time);
          });

          await saveItinerary(sorted);
          showToast("Successfully generated custom 3-day AI itinerary!", "success");
        } else {
          console.error("[FRONTEND ITINERARY PLANNER AI] Invalid itinerary format in response:", data);
          showToast("AI response format was invalid.", "error");
        }
      } else {
        console.error("[FRONTEND ITINERARY PLANNER AI] Server error status code:", res.status);
        showToast("Failed to fetch generated itinerary from backend.", "error");
      }
    } catch (err) {
      console.error("[FRONTEND ITINERARY PLANNER AI] Generation failed with error:", err);
      showToast("Error connecting to itinerary planner AI.", "error");
    } finally {
      setLoadingAI(false);
    }
  };

  const handleAddItem = (e: React.FormEvent) => {
    e.preventDefault();
    const newItem: ItineraryItem = {
      id: Math.random().toString(36).substr(2, 9),
      day: Number(formDay),
      type: formType,
      name: formName,
      details: formDetails,
      time: formTime,
    };

    const updated = [...itinerary, newItem].sort((a, b) => {
      if (a.day !== b.day) return a.day - b.day;
      return a.time.localeCompare(b.time);
    });

    saveItinerary(updated);
    setShowAddModal(false);

    // Reset fields
    setFormName("");
    setFormDetails("");
    setFormTime("09:00");
  };

  const handleDeleteItem = (id: string) => {
    const updated = itinerary.filter((item) => item.id !== id);
    saveItinerary(updated);
  };

  const handleExport = () => {
    const printContent = itinerary
      .map(
        (item) =>
          `[Day ${item.day} - ${item.time}] ${item.type.toUpperCase()}: ${item.name} (${item.details})`
      )
      .join("\n");

    const blob = new Blob([`TipGo Sri Lanka Itinerary\n=========================\n\n${printContent}`], {
      type: "text/plain;charset=utf-8",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${user ? user.name.replace(/\s+/g, "_") : "Guest"}_SriLanka_Itinerary.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const handleClearItinerary = async () => {
    if (window.confirm("Are you sure you want to clear your entire itinerary? This cannot be undone.")) {
      await saveItinerary([]);
      showToast("Itinerary cleared successfully.", "success");
    }
  };

  // Find alerts affecting active day itinerary items
  const activeDayItems = itinerary.filter((item) => item.day === activeDay);
  
  const getAlertsForItem = (itemName: string) => {
    // Match alerts where destinationId is substring of item name (e.g. "Ella" in "Ella Mountain Village" or "Nine Arch Bridge")
    return alerts.filter((alert) => {
      if (alert.destinationId === "all") return true;
      const term = alert.destinationId.toLowerCase();
      return itemName.toLowerCase().includes(term);
    });
  };

  const allItineraryAlerts = itinerary.flatMap((item) => {
    const itemAlerts = getAlertsForItem(item.name);
    return itemAlerts.map((alert) => ({ ...alert, itemName: item.name, itemDay: item.day }));
  });

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Timeline Controls & Left Bar */}
      <div className="lg:col-span-1 space-y-6 animate-fade-in">
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 space-y-5 shadow-xs">
          <div className="flex justify-between items-center pb-2 border-b border-border-custom">
            <h3 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
              <span>{t.planner}</span>
            </h3>
            <div className="flex items-center gap-1.5">
              <button
                onClick={handleExport}
                title={t.exportShare}
                className="p-2 rounded-xl border border-border-custom hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-650 dark:text-slate-350 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                </svg>
              </button>
              <button
                onClick={handleClearItinerary}
                title="Clear Itinerary"
                className="p-2 rounded-xl border border-red-205 dark:border-red-950/40 hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 transition-colors cursor-pointer"
              >
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                </svg>
              </button>
            </div>
          </div>

          {/* Quick Stats Grid */}
          <div className="grid grid-cols-3 gap-2 bg-slate-50 dark:bg-slate-900/60 p-3.5 rounded-xl border border-border-custom text-center">
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Days</span>
              <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">{daysArray.length}</span>
            </div>
            <div className="border-x border-border-custom">
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Items</span>
              <span className="text-sm font-extrabold text-slate-700 dark:text-slate-200">{itinerary.length}</span>
            </div>
            <div>
              <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Warnings</span>
              <span className={`text-sm font-extrabold ${allItineraryAlerts.length > 0 ? "text-amber-600 dark:text-amber-400 animate-pulse" : "text-emerald-600"}`}>
                {allItineraryAlerts.length}
              </span>
            </div>
          </div>

          {/* Day Selection List */}
          <div className="space-y-2">
            <label className="block text-[10px] font-bold text-slate-500 uppercase tracking-wider">Select Active Day</label>
            <div className="flex flex-wrap gap-2">
              {daysArray.map((day) => {
                const dayAlertsCount = itinerary
                  .filter((item) => item.day === day)
                  .reduce((acc, item) => acc + getAlertsForItem(item.name).length, 0);

                return (
                  <button
                    key={day}
                    onClick={() => {
                      setActiveDay(day);
                      setActivePlannerTab("timeline");
                    }}
                    className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                      activeDay === day
                        ? "bg-primary text-white shadow-xs"
                        : "bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-350 hover:bg-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    {t.day} {day}
                    {dayAlertsCount > 0 && (
                      <span className="absolute -top-1.5 -right-1.5 w-4.5 h-4.5 rounded-full bg-red-500 text-white text-[8px] flex items-center justify-center font-black border border-white dark:border-slate-900 animate-bounce">
                        {dayAlertsCount}
                      </span>
                    )}
                  </button>
                );
              })}
              <button
                onClick={() => {
                  const nextD = daysArray.length + 1;
                  setActiveDay(nextD);
                  setFormDay(nextD);
                  setShowAddModal(true);
                  setActivePlannerTab("timeline");
                }}
                className="px-3 py-2 rounded-xl border border-dashed border-slate-300 dark:border-slate-700 text-slate-400 hover:border-slate-500 hover:text-slate-650 text-xs font-bold cursor-pointer"
              >
                + Add Day
              </button>
            </div>
          </div>

          {/* Action buttons */}
          <div className="space-y-2.5 pt-2">
            <button
              onClick={() => {
                setFormDay(activeDay);
                setShowAddModal(true);
              }}
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer shadow-xs"
            >
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
              </svg>
              Add Timeline Item
            </button>

            <button
              onClick={() => setActivePlannerTab("aigen")}
              className={`w-full font-bold text-xs py-2.5 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
                activePlannerTab === "aigen"
                  ? "bg-amber-500 text-white border-amber-500"
                  : "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20 hover:bg-amber-500/15"
              }`}
            >
              <svg className="w-4.5 h-4.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              {loadingAI ? "Generating Plan..." : "AI Auto-Generate Plan"}
            </button>
          </div>
        </div>

        {/* Small Active Warnings Card inside Left Bar as Quick Peek */}
        {allItineraryAlerts.length > 0 && (
          <div 
            onClick={() => setActivePlannerTab("warnings")}
            className="bg-amber-500/5 hover:bg-amber-500/10 border border-amber-500/20 rounded-2xl p-4 shadow-xs flex items-start gap-3 cursor-pointer transition-all animate-pulse"
          >
            <svg className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <div className="space-y-0.5">
              <h5 className="font-extrabold text-xs text-amber-700 dark:text-amber-400">
                Itinerary Warnings Active
              </h5>
              <p className="text-[10px] text-slate-500 leading-relaxed">
                There are {allItineraryAlerts.length} warning(s) affecting your travel stops. Click to view details.
              </p>
            </div>
          </div>
        )}
      </div>

      {/* Main Content Pane with View Tabs */}
      <div className="lg:col-span-2 space-y-6">
        {/* Navigation Tabs Bar */}
        <div className="flex bg-slate-100 dark:bg-slate-900 border border-border-custom rounded-2xl p-1.5 gap-1 shadow-xs">
          <button
            onClick={() => setActivePlannerTab("timeline")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activePlannerTab === "timeline"
                ? "bg-card-bg text-primary border border-border-custom shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-6 9l2 2 4-4" /></svg>
            <span>Daily Timeline</span>
          </button>
          <button
            onClick={() => setActivePlannerTab("warnings")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer relative ${
              activePlannerTab === "warnings"
                ? "bg-card-bg text-amber-600 border border-border-custom shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
            <span>Active Warnings</span>
            {allItineraryAlerts.length > 0 && (
              <span className="bg-red-500 text-white w-4.5 h-4.5 rounded-full text-[9px] flex items-center justify-center font-black animate-pulse">
                {allItineraryAlerts.length}
              </span>
            )}
          </button>
          <button
            onClick={() => setActivePlannerTab("aigen")}
            className={`flex-1 flex items-center justify-center gap-2 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
              activePlannerTab === "aigen"
                ? "bg-card-bg text-amber-650 border border-border-custom shadow-xs"
                : "text-slate-500 hover:text-slate-800 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
            <span>AI Smart Planner</span>
          </button>
        </div>

        {/* Tab Content Rendering */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs min-h-[420px] animate-fade-in">
          {/* TAB 1: DAILY TIMELINE */}
          {activePlannerTab === "timeline" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border-custom pb-3">
                <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <span>Day {activeDay} Schedule</span>
                </h4>
                <span className="text-[10px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-800 px-2.5 py-1 rounded-md">
                  {activeDayItems.length} items planned
                </span>
              </div>

              {activeDayItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
                  <div className="w-14 h-14 rounded-full bg-slate-50 dark:bg-slate-900 border border-border-custom flex items-center justify-center text-slate-400">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <p className="font-bold text-sm text-slate-700 dark:text-slate-350">Nothing planned for this day yet.</p>
                    <p className="text-[11px] text-slate-500 max-w-xs leading-relaxed">
                      Click the &quot;Add Timeline Item&quot; button on the left or select destinations from the &quot;Explore Guides&quot; tab.
                    </p>
                  </div>
                </div>
              ) : (
                <div className="relative border-l-2 border-dashed border-slate-200 dark:border-slate-800 ml-4 pl-8 space-y-6.5">
                  {activeDayItems.map((item) => {
                    const itemAlerts = getAlertsForItem(item.name);

                    return (
                      <div key={item.id} className="relative group">
                        {/* Time dot with category SVG */}
                        <div className="absolute -left-[45px] top-1.5 w-8 h-8 rounded-full bg-white dark:bg-slate-900 border-2 border-primary flex items-center justify-center shadow-xs z-10 transition-transform group-hover:scale-110 p-1.5 text-primary">
                          {item.type === "destination" && (
                            <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                          )}
                          {item.type === "accommodation" && (
                            <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5" /></svg>
                          )}
                          {item.type === "activity" && (
                            <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>
                          )}
                          {item.type === "transport" && (
                            <svg className="w-4 h-4 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 4H6a2 2 0 00-2 2v12a2 2 0 002 2h12a2 2 0 002-2V6a2 2 0 00-2-2h-2m-4-1v8m0 0l3-3m-3 3L9 8m-5 5h16" /></svg>
                          )}
                        </div>

                        <div className="bg-slate-50/50 dark:bg-slate-900/40 border border-border-custom rounded-xl p-4.5 space-y-2 hover:border-slate-300 dark:hover:border-slate-700 transition-all">
                          <div className="flex items-start justify-between">
                            <div>
                              <span className="text-[9px] uppercase font-black tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded mr-2">
                                {item.time}
                              </span>
                              <span className="text-[9px] uppercase font-black tracking-wider text-primary bg-primary/10 px-2 py-0.5 rounded">
                                {item.type}
                              </span>
                              <h4 className="font-extrabold text-sm mt-1.5 text-slate-800 dark:text-slate-100">
                                {item.name}
                              </h4>
                            </div>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all cursor-pointer"
                              title="Delete Item"
                            >
                              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                              </svg>
                            </button>
                          </div>

                          <p className="text-slate-650 dark:text-slate-400 text-[11px] leading-relaxed">
                            {item.details}
                          </p>

                          {/* Display Alert inline */}
                          {itemAlerts.map((alert) => (
                            <div
                              key={alert.id}
                              className={`mt-2.5 p-2.5 rounded-lg border text-[10px] flex gap-2 items-start ${
                                alert.severity === "danger"
                                  ? "bg-red-50 dark:bg-red-950/20 border-red-200 text-red-800 dark:text-red-300"
                                  : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 text-amber-800 dark:text-amber-300"
                              }`}
                            >
                              <svg className="w-3.5 h-3.5 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                              </svg>
                              <div>
                                <span className="font-bold uppercase text-[8px] mr-1 border border-current px-1.5 py-0.2 rounded">
                                  {alert.type} Alert
                                </span>
                                <strong>{alert.title}:</strong> {alert.message}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* TAB 2: ACTIVE WARNINGS */}
          {activePlannerTab === "warnings" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border-custom pb-3">
                <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                  <span>Active Travel Disruptions</span>
                </h4>
                <span className={`text-[10px] font-black uppercase tracking-wider px-2.5 py-1 rounded-md ${allItineraryAlerts.length > 0 ? "bg-amber-500/10 text-amber-650" : "bg-emerald-500/10 text-emerald-600"}`}>
                  {allItineraryAlerts.length} Affecting Itinerary
                </span>
              </div>

              {/* Status Banner */}
              {allItineraryAlerts.length === 0 ? (
                <div className="bg-emerald-500/5 border border-emerald-500/15 rounded-xl p-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-emerald-600 shrink-0">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <h5 className="font-extrabold text-slate-800 dark:text-slate-200 text-sm">Clear Route Secured</h5>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      No active travel warnings, weather advisories, or road closures correspond to the destinations currently scheduled in your itinerary. Enjoy a safe and clean journey!
                    </p>
                    <div className="text-[10px] text-slate-400 font-semibold pt-1 flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                      <span>Sri Lanka Emergency Contacts: Tourist Police (1912) | Ambulance/Fire (110)</span>
                    </div>
                  </div>
                </div>
              ) : (
                <div className="bg-red-500/5 border border-red-500/15 rounded-xl p-5 flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-red-500/10 border border-red-500/20 flex items-center justify-center text-red-500 shrink-0 animate-pulse">
                    <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                    </svg>
                  </div>
                  <div className="space-y-1">
                    <h5 className="font-extrabold text-red-900 dark:text-red-300 text-sm">Advisories Flagged</h5>
                    <p className="text-slate-650 dark:text-slate-400 text-xs leading-relaxed">
                      There are active travel alerts registered for places on your itinerary. We advise checking coordinates, carrying rain gear, or rescheduling specific excursions to ensure traveler safety.
                    </p>
                  </div>
                </div>
              )}

              {/* Warnings List */}
              {allItineraryAlerts.length > 0 && (
                <div className="space-y-4 pt-2">
                  <h5 className="font-bold text-xs text-slate-400 uppercase tracking-wider">Itinerary Alerts Breakdown</h5>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {allItineraryAlerts.map((alert, idx) => (
                      <div
                        key={`${alert.id}-${idx}`}
                        className={`p-4 rounded-xl border text-xs flex flex-col justify-between space-y-3 ${
                          alert.severity === "danger"
                            ? "bg-red-500/5 border-red-200 text-red-900 dark:text-red-200"
                            : "bg-amber-500/5 border-amber-200 text-amber-950 dark:text-amber-250"
                        }`}
                      >
                        <div className="space-y-1">
                          <div className="flex items-center justify-between font-bold">
                            <span className="flex items-center gap-1.5">
                              {alert.severity === "danger" ? (
                                <span className="w-2.5 h-2.5 rounded-full bg-red-500 shrink-0 inline-block" />
                              ) : (
                                <span className="w-2.5 h-2.5 rounded-full bg-amber-500 shrink-0 inline-block" />
                              )}
                              <span>{alert.title}</span>
                            </span>
                            <span className="text-[9px] bg-slate-200/50 dark:bg-slate-800 px-2 py-0.5 rounded font-black">
                              Day {alert.itemDay}
                            </span>
                          </div>
                          <p className="opacity-90 leading-relaxed text-[11px] pt-1 text-slate-700 dark:text-slate-350">{alert.message}</p>
                        </div>
                        <div className="border-t border-dashed border-slate-200 dark:border-slate-800 pt-2 flex items-center justify-between text-[10px] text-slate-400 font-semibold italic">
                          <span>Affects: {alert.itemName}</span>
                          <span className="uppercase tracking-wide font-black text-slate-400">{alert.type} Alert</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* General Bulletins List */}
              <div className="pt-4 border-t border-border-custom space-y-3">
                <h5 className="font-bold text-xs text-slate-400 uppercase tracking-wider">All Sri Lanka Travel Bulletins</h5>
                <p className="text-[11px] text-slate-500 leading-relaxed">
                  These alerts exist in other regions of Sri Lanka and do not directly overlap with your itinerary items. They are listed for general awareness.
                </p>
                <div className="space-y-2.5">
                  {alerts.filter(a => !allItineraryAlerts.some(ia => ia.id === a.id)).map((alert) => (
                    <div
                      key={alert.id}
                      className="p-3 bg-slate-50 dark:bg-slate-900/60 border border-border-custom rounded-xl text-xs flex items-start gap-2.5"
                    >
                      <span className="text-slate-400 shrink-0 mt-0.5">
                        {alert.severity === "danger" ? (
                          <svg className="w-4 h-4 text-red-550" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        ) : (
                          <svg className="w-4 h-4 text-amber-550" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5.882V19.24a1.76 1.76 0 01-3.417.592l-2.147-6.15M18 13a3 3 0 100-6M5.436 13.683A4.001 4.001 0 017 6h1.832c4.1 0 7.625-1.234 9.168-3v14c-1.543-1.766-5.067-3-9.168-3H7a3.988 3.988 0 01-1.564-.317z" /></svg>
                        )}
                      </span>
                      <div>
                        <div className="font-bold text-slate-750 dark:text-slate-300 flex items-center gap-2">
                          <span>{alert.title}</span>
                          <span className="text-[8.5px] uppercase bg-slate-200 dark:bg-slate-850 text-slate-550 px-1.5 py-0.1 rounded font-black">
                            {alert.destinationId}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed mt-0.5">{alert.message}</p>
                      </div>
                    </div>
                  ))}
                  {alerts.length === 0 && (
                    <p className="text-slate-400 text-xs italic">No other general alerts registered.</p>
                  )}
                </div>
              </div>
            </div>
          )}

          {/* TAB 3: AI SMART PLANNER */}
          {activePlannerTab === "aigen" && (
            <div className="space-y-6">
              <div className="flex justify-between items-center border-b border-border-custom pb-3">
                <h4 className="font-extrabold text-base text-slate-800 dark:text-slate-100 flex items-center gap-2">
                  <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                  </svg>
                  <span>Gemini AI Smart Planner</span>
                </h4>
                <span className="text-[10px] font-black uppercase tracking-wider text-amber-600 bg-amber-500/10 px-2.5 py-1 rounded-md">
                  Powered by Gemini 2.5 Flash
                </span>
              </div>

              <div className="bg-amber-500/5 border border-amber-500/10 rounded-2xl p-5 space-y-4">
                <div className="flex items-start gap-3">
                  <div className="w-10 h-10 rounded-xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center text-amber-500 shrink-0 mt-0.5">
                    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" />
                    </svg>
                  </div>
                  <div className="space-y-1 flex-1">
                    <h5 className="font-extrabold text-sm text-slate-800 dark:text-slate-250">How the AI Auto-Planner Works</h5>
                    <p className="text-slate-500 text-xs leading-relaxed">
                      Our integration utilizes traveler questionnaire parameters saved in your profile preferences. When you generate a plan, Gemini 2.5 Flash calculates travel routes, schedules lunch/dinner stops, matches dietary guidelines, and creates a tailored 3-day itinerary inside your scheduler dashboard.
                    </p>
                  </div>
                </div>

                {/* Traveler Preferences Profile Summary */}
                <div className="bg-white dark:bg-slate-900 border border-border-custom rounded-xl p-4 space-y-3 text-xs">
                  <h6 className="font-bold text-[10px] uppercase tracking-wider text-slate-400">Current Traveler Profile Configuration</h6>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-850 rounded-lg border border-border-custom">
                      <span className="font-bold text-slate-450 block text-[9px] uppercase">Travel Pace</span>
                      <span className="font-extrabold text-slate-700 dark:text-slate-200 capitalize mt-0.5 flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                        <span>{(() => {
                          const pace = user?.preferences?.find(p => p.startsWith("pace:"))?.replace("pace:", "");
                          return pace || "Standard / Normal";
                        })()}</span>
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-850 rounded-lg border border-border-custom">
                      <span className="font-bold text-slate-455 block text-[9px] uppercase">Dietary Restriction</span>
                      <span className="font-extrabold text-slate-700 dark:text-slate-200 capitalize mt-0.5 flex items-center gap-1.5">
                        <svg className="w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 15.582V14M3 15.582V14m0 0a8.003 8.003 0 0116 0M3 14h16m-9-6v3m3-3v3M7 8v3" /></svg>
                        <span>{(() => {
                          const diet = user?.preferences?.find(p => p.startsWith("diet:"))?.replace("diet:", "");
                          return diet || "None / All Foods";
                        })()}</span>
                      </span>
                    </div>
                    <div className="p-2.5 bg-slate-50 dark:bg-slate-850 rounded-lg border border-border-custom">
                      <span className="font-bold text-slate-455 block text-[9px] uppercase">Interests / Styles</span>
                      <span className="font-extrabold text-slate-700 dark:text-slate-200 capitalize mt-0.5 flex items-center gap-1.5 truncate">
                        <svg className="w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
                        <span>{(() => {
                          const styles = user ? (user.preferences || []).filter(p => !p.startsWith("pace:") && !p.startsWith("diet:")) : ["nature", "culture"];
                          return styles.length > 0 ? styles.join(", ") : "Nature & Wildlife";
                        })()}</span>
                      </span>
                    </div>
                  </div>
                  <p className="text-[10px] text-slate-400 italic flex items-center gap-1.5">
                    <svg className="w-3.5 h-3.5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                    <span>If you need to edit these parameters, navigate to the traveler profile settings.</span>
                  </p>
                </div>

                {/* AI Generator Run Status */}
                {loadingAI ? (
                  <div className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-4.5 space-y-3.5 text-xs">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-500">Executing Itinerary Assembly...</span>
                      <svg className="animate-spin h-5 w-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    </div>
                    <div className="space-y-2 text-[10px] font-bold text-slate-455">
                      <div className="flex items-center gap-2 text-emerald-600">
                        <span>✓</span>
                        <span>1. Analyzing traveler profile pace, dietary needs and preferences...</span>
                      </div>
                      <div className="flex items-center gap-2 text-primary">
                        <span className="animate-pulse">●</span>
                        <span>2. Querying Gemini 2.5 Flash for customized attractions and dining spots...</span>
                      </div>
                      <div className="flex items-center gap-2 opacity-50">
                        <span>○</span>
                        <span>3. Converting itinerary items into schedule events...</span>
                      </div>
                      <div className="flex items-center gap-2 opacity-50">
                        <span>○</span>
                        <span>4. Syncing generated itinerary code with database storage...</span>
                      </div>
                    </div>
                  </div>
                ) : (
                  <button
                    onClick={handleGenerateAIItinerary}
                    className="w-full bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs py-3 rounded-xl transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <svg className="w-4.5 h-4.5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                    </svg>
                    <span>Generate Custom 3-Day Plan</span>
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddItem}
            className="bg-card-bg border border-border-custom rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4 animate-scale-up"
          >
            <div className="flex justify-between items-center border-b border-border-custom pb-3">
              <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">Add Timeline Item</h3>
              <button
                type="button"
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-slate-600"
              >
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Day</label>
                <select
                  value={formDay}
                  onChange={(e) => setFormDay(Number(e.target.value))}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-205"
                >
                  {daysArray.map((d) => (
                    <option key={d} value={d}>
                      Day {d}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Type</label>
                <select
                  value={formType}
                  onChange={(e) => setFormType(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-205"
                >
                  <option value="destination">Destination</option>
                  <option value="accommodation">Hotel</option>
                  <option value="activity">Activity</option>
                  <option value="transport">Transport</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Time</label>
              <input
                type="text"
                placeholder="e.g. 09:00 AM, Evening"
                value={formTime}
                onChange={(e) => setFormTime(e.target.value)}
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-750 dark:text-slate-205"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Name</label>
              <input
                type="text"
                placeholder="e.g. Sigiriya Rock, Cinnamon Wild Hotel"
                value={formName}
                onChange={(e) => setFormName(e.target.value)}
                required
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-750 dark:text-slate-205"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Details &amp; Notes</label>
              <textarea
                rows={3}
                placeholder="e.g. Meet guide at gate. Bring sunscreen and water."
                value={formDetails}
                onChange={(e) => setFormDetails(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-750 dark:text-slate-205"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-lg transition-colors cursor-pointer"
            >
              Add to Timeline
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
