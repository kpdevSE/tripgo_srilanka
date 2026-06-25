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
      <div className="lg:col-span-1 space-y-6">
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 space-y-4 shadow-xs">
          <div className="flex justify-between items-center">
            <h3 className="font-bold text-lg text-primary">{t.planner}</h3>
            <button
              onClick={handleExport}
              className="text-xs font-semibold px-3 py-1.5 rounded-lg border border-border-custom hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center gap-1.5 transition-colors"
            >
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
              </svg>
              {t.exportShare}
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {daysArray.map((day) => {
              const dayAlertsCount = itinerary
                .filter((item) => item.day === day)
                .reduce((acc, item) => acc + getAlertsForItem(item.name).length, 0);

              return (
                <button
                  key={day}
                  onClick={() => setActiveDay(day)}
                  className={`relative px-4 py-2 rounded-xl text-xs font-bold transition-all ${
                    activeDay === day
                      ? "bg-primary text-white"
                      : "bg-slate-100 dark:bg-slate-800 text-slate-600 hover:bg-slate-200"
                  }`}
                >
                  {t.day} {day}
                  {dayAlertsCount > 0 && (
                    <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-red-500 text-white text-[8px] flex items-center justify-center font-bold">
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
                // Trigger add modal automatically for new day
                setFormDay(nextD);
                setShowAddModal(true);
              }}
              className="px-3 py-2 rounded-xl border border-dashed border-slate-300 text-slate-400 hover:border-slate-500 hover:text-slate-600 text-xs font-bold"
            >
              + Add Day
            </button>
          </div>

          <button
            onClick={() => {
              setFormDay(activeDay);
              setShowAddModal(true);
            }}
            className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v3m0 0v3m0-3h3m-3 0H9m12 0a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            Add Timeline Item
          </button>

          <button
            onClick={handleGenerateAIItinerary}
            disabled={loadingAI}
            className="w-full mt-2 bg-amber-500 hover:bg-amber-600 disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <svg className="w-4 h-4 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
            </svg>
            {loadingAI ? "Generating 3-Day Plan..." : "AI Auto-Generate Plan"}
          </button>
        </div>

        {/* Itinerary Disruption Summary Box */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 space-y-4 shadow-xs">
          <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 flex items-center gap-1.5 uppercase tracking-wider">
            <svg className="w-4 h-4 text-red-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            {t.activeDisruptions}
          </h4>

          {allItineraryAlerts.length === 0 ? (
            <p className="text-slate-500 text-xs">{t.noAlerts}</p>
          ) : (
            <div className="space-y-3">
              {allItineraryAlerts.map((alert, idx) => (
                <div
                  key={`${alert.id}-${idx}`}
                  className={`p-3 rounded-lg border text-xs space-y-1 ${
                    alert.severity === "danger"
                      ? "bg-red-50 dark:bg-red-950/20 border-red-200 text-red-900 dark:text-red-200"
                      : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 text-amber-950 dark:text-amber-200"
                  }`}
                >
                  <div className="font-bold flex items-center justify-between">
                    <span>{alert.title}</span>
                    <span className="text-[9px] bg-slate-200/50 dark:bg-slate-800 px-1.5 py-0.5 rounded">
                      Day {alert.itemDay}
                    </span>
                  </div>
                  <p className="opacity-90 leading-relaxed">{alert.message}</p>
                  <div className="text-[10px] text-slate-400 font-semibold italic">
                    Affects: {alert.itemName}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Main Timeline View */}
      <div className="lg:col-span-2">
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs min-h-[400px]">
          <h3 className="font-bold text-lg mb-6 border-b border-border-custom pb-3 flex items-center justify-between">
            <span>Day {activeDay} Schedule</span>
            <span className="text-slate-400 text-xs font-normal">
              {activeDayItems.length} items planned
            </span>
          </h3>

          {activeDayItems.length === 0 ? (
            <div className="flex flex-col items-center justify-center py-20 text-center space-y-4">
              <div className="w-12 h-12 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-400">
                <svg className="w-6 h-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <div className="space-y-1">
                <p className="font-bold text-slate-600 dark:text-slate-300">Nothing planned for this day yet.</p>
                <p className="text-xs text-slate-400 max-w-xs">
                  Click &apos;Add Timeline Item&apos; above or choose an attraction from the &apos;Explore Guides&apos; tab.
                </p>
              </div>
            </div>
          ) : (
            <div className="relative border-l border-slate-200 dark:border-slate-800 ml-3 pl-8 space-y-8">
              {activeDayItems.map((item) => {
                const itemAlerts = getAlertsForItem(item.name);

                return (
                  <div key={item.id} className="relative group">
                    {/* Time dot */}
                    <div className="absolute -left-[41px] top-1.5 w-6.5 h-6.5 rounded-full bg-white dark:bg-slate-900 border-2 border-primary flex items-center justify-center text-xs shadow-xs z-10">
                      {item.type === "destination" && "📍"}
                      {item.type === "accommodation" && "🏨"}
                      {item.type === "activity" && "🎟️"}
                      {item.type === "transport" && "🚂"}
                    </div>

                    <div className="space-y-2">
                      <div className="flex items-start justify-between">
                        <div>
                          <span className="text-[10px] uppercase font-bold tracking-wider text-slate-400 bg-slate-100 dark:bg-slate-850 px-2 py-0.5 rounded">
                            {item.time} - {item.type}
                          </span>
                          <h4 className="font-bold text-base mt-1 text-slate-800 dark:text-slate-100">
                            {item.name}
                          </h4>
                        </div>
                        <button
                          onClick={() => handleDeleteItem(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1.5 rounded-lg text-slate-400 hover:text-red-500 hover:bg-slate-100 dark:hover:bg-slate-800 transition-all"
                        >
                          <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                          </svg>
                        </button>
                      </div>

                      <p className="text-slate-600 dark:text-slate-400 text-xs md:text-sm">
                        {item.details}
                      </p>

                      {/* Display Alert inline */}
                      {itemAlerts.map((alert) => (
                        <div
                          key={alert.id}
                          className={`mt-2 p-2.5 rounded-lg border text-xs flex gap-2 items-start ${
                            alert.severity === "danger"
                              ? "bg-red-50 dark:bg-red-950/20 border-red-200 text-red-800 dark:text-red-300"
                              : "bg-amber-50 dark:bg-amber-950/20 border-amber-200 text-amber-855 dark:text-amber-300"
                          }`}
                        >
                          <svg className="w-4 h-4 shrink-0 mt-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                          </svg>
                          <div>
                            <span className="font-bold uppercase text-[9px] mr-1 border border-current px-1.5 py-0.2 rounded">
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
      </div>

      {/* Add Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={handleAddItem}
            className="bg-card-bg border border-border-custom rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-4"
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
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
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
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                >
                  <option value="destination">📍 Destination</option>
                  <option value="accommodation">🏨 Hotel</option>
                  <option value="activity">🎟️ Activity</option>
                  <option value="transport">🚂 Transport</option>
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
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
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
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Details & Notes</label>
              <textarea
                rows={3}
                placeholder="e.g. Meet guide at gate. Bring sunscreen and water."
                value={formDetails}
                onChange={(e) => setFormDetails(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
              />
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-lg transition-colors"
            >
              Add to Timeline
            </button>
          </form>
        </div>
      )}
    </div>
  );
}
