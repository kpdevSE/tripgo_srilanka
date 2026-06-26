"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { Language, translations } from "@/utils/languages";
import { Destination, initialDestinations } from "@/utils/mockData";

interface ProfileSectionProps {
  language: Language;
}

interface LocalBooking {
  id: string;
  tourId: string;
  tourTitle: string;
  date: string;
  time: string;
  guests: number;
  totalCost: number;
  bookingCode: string;
  status: string;
  bookedAt: string;
}

export default function ProfileSection({ language }: ProfileSectionProps) {
  const { user, token, logout, updateProfile, error } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  // Bookings and destinations state
  const [bookings, setBookings] = useState<LocalBooking[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [bookingsTab, setBookingsTab] = useState<"upcoming" | "past">("upcoming");
  const [activeInvoiceBooking, setActiveInvoiceBooking] = useState<LocalBooking | null>(null);

  // Extended questionnaire states
  const [travelPace, setTravelPace] = useState("standard");
  const [dietaryNeed, setDietaryNeed] = useState("none");

  // Recommendations states
  const [recommendations, setRecommendations] = useState<string>("");
  const [loadingRecs, setLoadingRecs] = useState<boolean>(false);

  // AI Language School states
  interface LocalizedPhrase {
    english: string;
    sinhala: string;
    tamil: string;
    sinhalaPhonetic: string;
    tamilPhonetic: string;
  }
  const [phraseCategory, setPhraseCategory] = useState<string>("Greeting & Basics");
  const [phrasesList, setPhrasesList] = useState<LocalizedPhrase[] | null>(null);
  const [loadingPhrases, setLoadingPhrases] = useState<boolean>(false);

  // AI Budget Optimizer states
  interface BudgetAllocation {
    category: string;
    amount: number;
  }
  interface BudgetPlan {
    allocations: BudgetAllocation[];
    tips: string[];
  }
  const [budgetAmount, setBudgetAmount] = useState<number>(100000);
  const [selectedPlaces, setSelectedPlaces] = useState<string[]>(["Ella", "Kandy"]);
  const [budgetPlan, setBudgetPlan] = useState<BudgetPlan | null>(null);
  const [loadingBudget, setLoadingBudget] = useState<boolean>(false);

  // Settings tabs & forms state
  const [activeRightTab, setActiveRightTab] = useState<"activity" | "settings">("activity");

  // Personal Info Form States
  const [personalName, setPersonalName] = useState("");
  const [phone, setPhone] = useState("");
  const [countryCode, setCountryCode] = useState("+94");
  const [birthday, setBirthday] = useState("");
  const [address, setAddress] = useState("");
  const [nationality, setNationality] = useState("");
  const [savingDetails, setSavingDetails] = useState(false);

  // Security Credentials Form States
  const [securityEmail, setSecurityEmail] = useState("");
  const [securityPassword, setSecurityPassword] = useState("");
  const [securityConfirmPassword, setSecurityConfirmPassword] = useState("");
  const [savingCredentials, setSavingCredentials] = useState(false);

  // Synchronize fields when user object changes
  useEffect(() => {
    if (user) {
      setPersonalName(user.name || "");
      setPhone(user.phone || "");
      setCountryCode(user.countryCode || "+94");
      setBirthday(user.birthday || "");
      setAddress(user.address || "");
      setNationality(user.nationality || "");
      setSecurityEmail(user.email || "");
    }
  }, [user]);

  const handleSaveDetails = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!personalName.trim()) {
      showToast("Name is required.", "error");
      return;
    }
    setSavingDetails(true);
    try {
      const success = await updateProfile({
        name: personalName,
        phone,
        countryCode,
        birthday,
        address,
        nationality,
      });
      if (success) {
        showToast("Personal details updated successfully!", "success");
      } else {
        showToast(error || "Failed to update personal details.", "error");
      }
    } catch (err: any) {
      showToast(err.message || "An error occurred.", "error");
    } finally {
      setSavingDetails(false);
    }
  };

  const handleUpdateCredentials = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!securityEmail.trim()) {
      showToast("Email address is required.", "error");
      return;
    }
    if (securityPassword) {
      if (securityPassword.length < 6) {
        showToast("Password must be at least 6 characters long.", "error");
        return;
      }
      if (securityPassword !== securityConfirmPassword) {
        showToast("Passwords do not match.", "error");
        return;
      }
    }
    setSavingCredentials(true);
    try {
      const success = await updateProfile({
        email: securityEmail,
        ...(securityPassword ? { password: securityPassword } : {}),
      });
      if (success) {
        showToast("Account credentials updated successfully!", "success");
        setSecurityPassword("");
        setSecurityConfirmPassword("");
      } else {
        showToast(error || "Failed to update credentials.", "error");
      }
    } catch (err: any) {
      showToast(err.message || "An error occurred.", "error");
    } finally {
      setSavingCredentials(false);
    }
  };



  // Sync preferences on user load
  useEffect(() => {
    if (user?.preferences) {
      const pace = user.preferences.find(p => p.startsWith("pace:"))?.replace("pace:", "");
      if (pace) setTravelPace(pace);
      const diet = user.preferences.find(p => p.startsWith("diet:"))?.replace("diet:", "");
      if (diet) setDietaryNeed(diet);
    }
  }, [user]);

  // AI recommendations fetcher
  const fetchRecommendations = async () => {
    if (!user) return;
    setLoadingRecs(true);
    try {
      const cleanedPrefs = (user.preferences || []).filter(p => !p.startsWith("pace:") && !p.startsWith("diet:"));
      const requestPayload = {
        message: "Please generate a personalized list of 3 travel tips and 3 recommended attractions or restaurants in Sri Lanka matching my travel style, travel pace, and diet. Format with clear headers and bullet points. Make sure all prices are formatted in LKR.",
        profile: {
          preferences: cleanedPrefs,
          pace: travelPace,
          diet: dietaryNeed
        }
      };

      console.log("[FRONTEND PROFILE SECTION AI RECS] Request Payload:", requestPayload);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify(requestPayload)
      });
      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND PROFILE SECTION AI RECS] Response Success:", data);
        setRecommendations(data.response);
      } else {
        console.error("[FRONTEND PROFILE SECTION AI RECS] Server Error Status:", res.status);
        setRecommendations("Failed to retrieve personalized recommendations. Please click refresh to try again.");
      }
    } catch (err) {
      console.error("Failed to fetch recommendations:", err);
      setRecommendations("Error connecting to AI assistant. Check your connection.");
    } finally {
      setLoadingRecs(false);
    }
  };

  const fetchPhrases = async () => {
    setLoadingPhrases(true);
    try {
      console.log("[FRONTEND PROFILE SECTION AI PHRASES] Requesting category:", phraseCategory);
      const res = await fetch("/api/ai/phrases", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ category: phraseCategory })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND PROFILE SECTION AI PHRASES] Response Success:", data);
        if (Array.isArray(data.phrases)) {
          setPhrasesList(data.phrases);
          showToast("AI phrase guide generated successfully!", "success");
        } else {
          showToast("AI response format was invalid.", "error");
        }
      } else {
        console.error("[FRONTEND PROFILE SECTION AI PHRASES] Server error:", res.status);
        showToast("Failed to fetch translation phrases.", "error");
      }
    } catch (err) {
      console.error("[FRONTEND PROFILE SECTION AI PHRASES] Error:", err);
      showToast("Error generating translations.", "error");
    } finally {
      setLoadingPhrases(false);
    }
  };

  const speakPhrase = (text: string) => {
    if (typeof window === "undefined" || !window.speechSynthesis) return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    const voices = window.speechSynthesis.getVoices();
    const voice = voices.find(v => v.lang.startsWith("en-") || v.lang.startsWith("si-") || v.lang.startsWith("ta-"));
    if (voice) utterance.voice = voice;
    window.speechSynthesis.speak(utterance);
  };

  const fetchBudgetPlan = async () => {
    if (selectedPlaces.length === 0) {
      showToast("Please select at least one destination.", "warning");
      return;
    }
    if (budgetAmount <= 0) {
      showToast("Please enter a valid budget amount.", "warning");
      return;
    }
    setLoadingBudget(true);
    try {
      console.log("[FRONTEND PROFILE SECTION AI BUDGET] Requesting budget plan for:", budgetAmount, selectedPlaces);
      const res = await fetch("/api/ai/budget", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          budgetAmount,
          places: selectedPlaces
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND PROFILE SECTION AI BUDGET] Response Success:", data);
        if (data.budget && Array.isArray(data.budget.allocations)) {
          setBudgetPlan(data.budget);
          showToast("Optimized travel budget chart generated!", "success");
        } else {
          showToast("AI budget response format was invalid.", "error");
        }
      } else {
        console.error("[FRONTEND PROFILE SECTION AI BUDGET] Server error:", res.status);
        showToast("Failed to generate budget advisor plan.", "error");
      }
    } catch (err) {
      console.error("[FRONTEND PROFILE SECTION AI BUDGET] Error:", err);
      showToast("Error generating optimized budget.", "error");
    } finally {
      setLoadingBudget(false);
    }
  };

  const handleTogglePlaceSelection = (place: string) => {
    if (selectedPlaces.includes(place)) {
      setSelectedPlaces(selectedPlaces.filter(p => p !== place));
    } else {
      setSelectedPlaces([...selectedPlaces, place]);
    }
  };

  // Trigger recommendations when user preferences/profile load
  useEffect(() => {
    if (user) {
      fetchRecommendations();
    }
  }, [user?.id]);


  // Helper function to format basic markdown markers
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
          <h4 key={index} className="font-extrabold text-sm text-slate-800 dark:text-slate-200 mt-4 mb-2">
            {line.replace("###", "").trim()}
          </h4>
        );
      }
      if (line.startsWith("##")) {
        return (
          <h3 key={index} className="font-extrabold text-base text-slate-800 dark:text-slate-100 mt-4 mb-2">
            {line.replace("##", "").trim()}
          </h3>
        );
      }
      if (line.startsWith("-") || line.startsWith("*")) {
        const cleanLine = line.replace(/^[-*]\s*/, "");
        return (
          <li key={index} className="list-disc list-inside ml-2 text-xs text-slate-650 dark:text-slate-300 my-1">
            {formatBoldText(cleanLine)}
          </li>
        );
      }
      if (line.trim() === "") {
        return <div key={index} className="h-2" />;
      }
      return (
        <p key={index} className="text-xs text-slate-650 dark:text-slate-350 my-1">
          {formatBoldText(line)}
        </p>
      );
    });
  };

  // Local preferences list
  const availablePreferences = [
    { value: "solo", label: "Solo Backpacker" },
    { value: "family", label: "Family Holiday" },
    { value: "adventure", label: "Adventure & Hiking" },
    { value: "culture", label: "Cultural Heritage" },
    { value: "nature", label: "Wildlife & Nature" },
    { value: "luxury", label: "Luxury & Wellness" },
  ];

  useEffect(() => {
    const fetchBookings = async () => {
      if (token) {
        try {
          const res = await fetch("/api/bookings", {
            headers: {
              Authorization: `Bearer ${token}`
            }
          });
          if (res.ok) {
            const data = await res.json();
            const formatted = data.map((b: any) => ({
              ...b,
              id: b._id || b.id
            }));
            setBookings(formatted);
            return;
          }
        } catch (err) {
          console.error("Error fetching bookings:", err);
        }
      }
      // Fallback to local bookings
      const storedBookings = localStorage.getItem("tipgo_bookings");
      if (storedBookings) {
        setBookings(JSON.parse(storedBookings));
      }
    };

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

    fetchBookings();
    fetchDestinations();
  }, [token]);

  const handlePreferenceToggle = async (pref: string) => {
    if (!user) return;
    const currentPrefs = user.preferences || [];
    let updatedPrefs: string[];

    if (currentPrefs.includes(pref)) {
      updatedPrefs = currentPrefs.filter((p) => p !== pref);
    } else {
      updatedPrefs = [...currentPrefs, pref];
    }

    await updateProfile({ preferences: updatedPrefs });
  };

  const handleAlertsToggle = async () => {
    if (!user) return;
    await updateProfile({ emailAlerts: !user.emailAlerts });
  };

  const handleExtendedPrefsSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    // Filter out old pace and diet preferences
    const cleanedPrefs = (user.preferences || []).filter(p => !p.startsWith("pace:") && !p.startsWith("diet:"));
    const updatedPrefs = [...cleanedPrefs, `pace:${travelPace}`, `diet:${dietaryNeed}`];
    
    const success = await updateProfile({ preferences: updatedPrefs });
    if (success) {
      showToast("Travel profile preferences updated successfully!", "success");
    } else {
      showToast("Failed to update preferences.", "error");
    }
  };

  const handleCancelRequest = (bookingId: string) => {
    showToast("Cancellation request submitted! A support operator will contact you.", "warning");
    setBookings(prev => prev.map(b => b.id === bookingId ? { ...b, status: "cancellation pending" } : b));
  };

  const handleProfilePicChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1500000) {
      showToast("Image is too large. Please select an image under 1.5MB.", "error");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      const success = await updateProfile({ profilePicture: base64String });
      if (success) {
        showToast("Profile picture updated successfully!", "success");
      } else {
        showToast("Failed to update profile picture.", "error");
      }
    };
    reader.readAsDataURL(file);
  };

  // Find saved destinations objects
  const savedDestIds = user?.savedFavorites?.destinations || [];
  const savedDestinations = (destinations.length > 0 ? destinations : initialDestinations).filter((d) => savedDestIds.includes(d.id));

  if (!user) {
    return (
      <div className="bg-card-bg border border-border-custom rounded-2xl p-8 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-2xl">
          🔒
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Access Restricted</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            Please log in or register using the options in the header to view your profile, manage travel preferences, and track saved destinations.
          </p>
        </div>
      </div>
    );
  }

  // Stats calculations
  const upcomingBookings = bookings.filter(b => {
    const today = new Date().toISOString().split("T")[0];
    return b.date >= today;
  });
  const pastBookings = bookings.filter(b => {
    const today = new Date().toISOString().split("T")[0];
    return b.date < today;
  });

  let explorerLevel = "Bronze Explorer";
  let explorerBadge = "🥉";
  let badgeColor = "text-amber-700 bg-amber-50 dark:bg-amber-950/20 border-amber-200/50";
  if (bookings.length >= 4) {
    explorerLevel = "Gold Explorer";
    explorerBadge = "🥇";
    badgeColor = "text-yellow-600 bg-yellow-50 dark:bg-yellow-950/20 border-yellow-200/50";
  } else if (bookings.length >= 1) {
    explorerLevel = "Silver Explorer";
    explorerBadge = "🥈";
    badgeColor = "text-slate-500 bg-slate-50 dark:bg-slate-800 border-slate-200/50";
  }

  return (
    <div className="space-y-6">
      {/* Travel Stats Dashboard Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className={`border rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg ${badgeColor}`}>
          <span className="text-3xl">{explorerBadge}</span>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">Traveler Level</span>
            <span className="font-extrabold text-sm">{explorerLevel}</span>
          </div>
        </div>

        <div className="border border-border-custom rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg text-slate-700 dark:text-slate-350">
          <span className="text-3xl">🧭</span>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">Trips Explored</span>
            <span className="font-extrabold text-sm">{pastBookings.length} completed</span>
          </div>
        </div>

        <div className="border border-border-custom rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg text-slate-700 dark:text-slate-350">
          <span className="text-3xl">✈️</span>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">Upcoming Excursions</span>
            <span className="font-extrabold text-sm">{upcomingBookings.length} scheduled</span>
          </div>
        </div>

        <div className="border border-border-custom rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg text-slate-700 dark:text-slate-350">
          <span className="text-3xl">💵</span>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">LKR Invested</span>
            <span className="font-extrabold text-sm">LKR {bookings.reduce((sum, b) => sum + b.totalCost, 0).toLocaleString()}</span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
      {/* Left Column: Traveler Card & Preferences */}
      <div className="lg:col-span-1 space-y-6">
        {/* User Card */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs text-center space-y-4 relative overflow-hidden">
          <div className="relative w-20 h-20 mx-auto group">
            {user.profilePicture ? (
              <img
                src={user.profilePicture}
                alt={user.name}
                className="w-20 h-20 rounded-full object-cover border border-border-custom shadow-sm"
              />
            ) : (
              <div className="w-20 h-20 rounded-full bg-primary text-white flex items-center justify-center text-3xl font-extrabold shadow-sm">
                {user.name.charAt(0).toUpperCase()}
              </div>
            )}
            <label className="absolute inset-0 bg-black/40 text-white rounded-full flex flex-col items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer text-[9px] font-bold">
              <svg className="w-4.5 h-4.5 text-white mb-0.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z" />
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 13a3 3 0 11-6 0 3 3 0 016 0z" />
              </svg>
              <span>Change</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleProfilePicChange}
                className="hidden"
              />
            </label>
          </div>
          <div>
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100">{user.name}</h3>
            <p className="text-xs text-slate-500">{user.email}</p>
            <p className="text-[10px] text-slate-400 mt-1">Traveler ID: {user.id.slice(0, 8)}...</p>
          </div>

          {/* Prominent Upload Picture Trigger */}
          <div className="pt-1">
            <label className="inline-block bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold px-4 py-2 rounded-xl cursor-pointer transition-colors border border-primary/20">
              <span>Upload Profile Photo</span>
              <input
                type="file"
                accept="image/*"
                onChange={handleProfilePicChange}
                className="hidden"
              />
            </label>
          </div>

          {error && <p className="text-xs text-red-500 font-semibold">{error}</p>}

          <button
            onClick={logout}
            className="w-full bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-300 text-xs font-bold py-2 rounded-xl transition-colors"
          >
            {t.logout}
          </button>
        </div>

        {/* Preferences Toggle */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <h4 className="font-bold text-sm text-primary uppercase tracking-wider">{t.preferences}</h4>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Select your travel styles to personalize recommendation triggers and itinerary highlights.
          </p>

          <div className="space-y-2">
            {availablePreferences.map((pref) => {
              const isChecked = user.preferences?.includes(pref.value);
              return (
                <button
                  key={pref.value}
                  onClick={() => handlePreferenceToggle(pref.value)}
                  className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${
                    isChecked
                      ? "bg-primary/5 dark:bg-emerald-950/20 border-primary text-primary"
                      : "bg-slate-50 dark:bg-slate-900 border-border-custom text-slate-600 hover:border-slate-300"
                  }`}
                >
                  <span>{pref.label}</span>
                  <span className={`w-2 h-2 rounded-full ${isChecked ? "bg-primary animate-pulse" : "bg-slate-350"}`} />
                </button>
              );
            })}
          </div>
        </div>

        {/* Alert Toggles */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <h4 className="font-bold text-sm text-primary uppercase tracking-wider">{t.notificationSettings}</h4>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Configure how you wish to receive urgent weather advisories or road closure alerts.
          </p>

          <button
            onClick={handleAlertsToggle}
            className={`w-full flex items-center justify-between p-3 rounded-xl border text-xs font-bold transition-all ${
              user.emailAlerts
                ? "bg-primary/5 dark:bg-emerald-950/20 border-primary text-primary"
                : "bg-slate-50 dark:bg-slate-900 border-border-custom text-slate-600 hover:border-slate-300"
            }`}
          >
            <span>{t.emailAlertsToggle}</span>
            <span className="text-xs">{user.emailAlerts ? "ON" : "OFF"}</span>
          </button>
        </div>

        {/* Questionnaire Preferences Profile */}
        <form onSubmit={handleExtendedPrefsSubmit} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <h4 className="font-bold text-sm text-primary uppercase tracking-wider">Refined Travel Profile</h4>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Specify preferred pace and dietary needs to optimize local guide matched options.
          </p>

          <div className="space-y-3">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Travel Pace</label>
              <select
                value={travelPace}
                onChange={(e) => setTravelPace(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
              >
                <option value="relaxed">Relaxed & Slow (Sightseeing & Spa)</option>
                <option value="standard">Standard & Active (Hiking & Tours)</option>
                <option value="fast">Fast-paced (Daily travel relocations)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Dietary Needs</label>
              <select
                value={dietaryNeed}
                onChange={(e) => setDietaryNeed(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
              >
                <option value="none">No Restrictions / Anything</option>
                <option value="vegetarian">Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="halal">Halal-certified meals</option>
                <option value="gluten-free">Gluten-Free</option>
              </select>
            </div>

            <button
              type="submit"
              className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2 rounded-xl transition-all shadow-xs cursor-pointer"
            >
              Update Profile Preferences
            </button>
          </div>
        </form>
      </div>

      {/* Right Columns: Bookings & Favorites */}
      <div className="lg:col-span-2 space-y-6">
        
        {/* Settings Tab Selector */}
        <div className="flex bg-slate-100 dark:bg-slate-800 rounded-xl p-1 text-xs font-bold w-full border border-border-custom">
          <button
            onClick={() => setActiveRightTab("activity")}
            className={`flex-1 py-3 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeRightTab === "activity"
                ? "bg-white dark:bg-slate-900 text-primary shadow-xs font-black"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            🧭 Activity Dashboard
          </button>
          <button
            onClick={() => setActiveRightTab("settings")}
            className={`flex-1 py-3 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeRightTab === "settings"
                ? "bg-white dark:bg-slate-900 text-primary shadow-xs font-black"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            ⚙️ Profile &amp; Security Settings
          </button>
        </div>

        {activeRightTab === "settings" ? (
          <div className="space-y-6">
            {/* Personal Details Form */}
            <form onSubmit={handleSaveDetails} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 pb-2 border-b border-border-custom flex items-center gap-2">
                <span>👤</span>
                <span>Personal Details</span>
              </h3>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Add your phone number (with country code), birthdate, address, and nationality to customize your travel profiles.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={personalName}
                    onChange={(e) => setPersonalName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Nationality</label>
                  <input
                    type="text"
                    placeholder="e.g. Sri Lankan, British, German"
                    value={nationality}
                    onChange={(e) => setNationality(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Birthday</label>
                  <input
                    type="date"
                    value={birthday}
                    onChange={(e) => setBirthday(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Mobile Number</label>
                  <div className="flex gap-2">
                    <select
                      value={countryCode}
                      onChange={(e) => setCountryCode(e.target.value)}
                      className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-2 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden w-28 shrink-0 font-bold text-slate-700 dark:text-slate-200"
                    >
                      <option value="+94">🇱🇰 +94</option>
                      <option value="+1">🇺🇸 +1</option>
                      <option value="+44">🇬🇧 +44</option>
                      <option value="+91">🇮🇳 +91</option>
                      <option value="+61">🇦🇺 +61</option>
                      <option value="+49">🇩🇪 +49</option>
                      <option value="+33">🇫🇷 +33</option>
                      <option value="+960">🇲🇻 +960</option>
                      <option value="+7">🇷🇺 +7</option>
                    </select>
                    <input
                      type="tel"
                      placeholder="77 123 4567"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="flex-1 bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                    />
                  </div>
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Permanent Address</label>
                <textarea
                  placeholder="Street address, City, Country"
                  rows={2}
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                />
              </div>

              <button
                type="submit"
                disabled={savingDetails}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {savingDetails ? "Saving details..." : "Save details"}
              </button>
            </form>

            {/* Security Credentials Form */}
            <form onSubmit={handleUpdateCredentials} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 pb-2 border-b border-border-custom flex items-center gap-2">
                <span>🔑</span>
                <span>Account Credentials &amp; Security</span>
              </h3>
              <p className="text-slate-500 text-[11px] leading-relaxed">
                Update your registration email and password. If updated, a fresh session token will be re-signed automatically.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Email Address</label>
                  <input
                    type="email"
                    required
                    value={securityEmail}
                    onChange={(e) => setSecurityEmail(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">New Password</label>
                    <input
                      type="password"
                      placeholder="Leave blank to keep current"
                      value={securityPassword}
                      onChange={(e) => setSecurityPassword(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Confirm New Password</label>
                    <input
                      type="password"
                      placeholder="Confirm new password"
                      value={securityConfirmPassword}
                      onChange={(e) => setSecurityConfirmPassword(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                    />
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={savingCredentials}
                className="bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2.5 px-6 rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {savingCredentials ? "Updating credentials..." : "Update Credentials"}
              </button>
            </form>
          </div>
        ) : (
          <>
            {/* Confirmed Bookings with tabs */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 pb-2 border-b border-border-custom flex items-center justify-between flex-wrap gap-2">
            <span>{t.myBookings}</span>
            
            <div className="flex bg-slate-100 dark:bg-slate-800 rounded-lg p-0.5 text-xs font-bold">
              <button
                onClick={() => setBookingsTab("upcoming")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  bookingsTab === "upcoming"
                    ? "bg-white dark:bg-slate-900 text-primary shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                Upcoming ({upcomingBookings.length})
              </button>
              <button
                onClick={() => setBookingsTab("past")}
                className={`px-3 py-1 rounded-md transition-colors ${
                  bookingsTab === "past"
                    ? "bg-white dark:bg-slate-900 text-primary shadow-xs"
                    : "text-slate-500 hover:text-slate-700"
                }`}
              >
                History ({pastBookings.length})
              </button>
            </div>
          </h3>

          {((bookingsTab === "upcoming" ? upcomingBookings : pastBookings).length === 0) ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              {bookingsTab === "upcoming"
                ? "No upcoming excursions booked. Go to 'Book Tours' to schedule trips!"
                : "No past trip history found."}
            </div>
          ) : (
            <div className="space-y-4">
              {(bookingsTab === "upcoming" ? upcomingBookings : pastBookings).map((booking) => (
                <div
                  key={booking.id}
                  className="p-4.5 rounded-xl border border-border-custom bg-slate-50 dark:bg-slate-900 flex justify-between items-center gap-4 text-xs hover:border-slate-350 transition-colors"
                >
                  <div className="space-y-1.5 min-w-0 flex-1">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200 truncate">{booking.tourTitle}</h4>
                    <p className="text-slate-500 text-[11px]">
                      📅 {booking.date} • ⏱️ {booking.time} • 👥 {booking.guests} travelers
                    </p>
                    <div className="flex gap-2 items-center">
                      <p className="text-[10px] text-slate-400">Booked: {new Date(booking.bookedAt).toLocaleDateString()}</p>
                      <span>•</span>
                      <button
                        onClick={() => setActiveInvoiceBooking(booking)}
                        className="text-primary hover:underline text-[10px] font-bold"
                      >
                        📄 View Receipt
                      </button>
                    </div>
                  </div>

                  <div className="text-right shrink-0">
                    <span className={`text-[10px] font-extrabold px-2 py-0.5 rounded uppercase tracking-wider block text-center mb-1 ${
                      booking.status === "confirmed" 
                        ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-450"
                        : "bg-amber-100 text-amber-800 dark:bg-amber-950/20 dark:text-amber-450"
                    }`}>
                      {booking.status}
                    </span>
                    <span className="font-mono text-slate-400 text-[9px] block">REF: {booking.bookingCode}</span>
                    <span className="font-bold text-primary text-sm">LKR {booking.totalCost.toLocaleString()}</span>
                    {bookingsTab === "upcoming" && booking.status === "confirmed" && (
                      <button
                        onClick={() => handleCancelRequest(booking.id)}
                        className="block w-full mt-2 text-right text-red-500 hover:text-red-600 hover:underline text-[10px] font-semibold"
                      >
                        Cancel Tour
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Smart Recommendations */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex justify-between items-center border-b border-border-custom pb-2">
            <div className="flex items-center gap-2">
              <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
              </svg>
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
                AI Smart Recommendations
              </h3>
            </div>
            <button
              onClick={fetchRecommendations}
              disabled={loadingRecs}
              className="text-primary hover:text-primary-hover disabled:opacity-50 text-xs font-bold flex items-center gap-1 transition-colors"
            >
              <svg className={`w-3.5 h-3.5 ${loadingRecs ? "animate-spin" : ""}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
              </svg>
              Refresh
            </button>
          </div>

          {loadingRecs ? (
            <div className="py-8 flex flex-col items-center justify-center space-y-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin"></div>
              <p className="text-[11px] text-slate-500">Curating travel tips matching your profile...</p>
            </div>
          ) : recommendations ? (
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
              {formatMarkdown(recommendations)}
            </div>
          ) : (
            <div className="text-center py-6 text-slate-500 text-xs">
              <p className="mb-2">No recommendations generated yet.</p>
              <button
                onClick={fetchRecommendations}
                className="bg-primary text-white px-3 py-1.5 rounded-xl font-bold hover:bg-primary-hover transition-colors"
              >
                Generate Recommendations
              </button>
            </div>
          )}
        </div>

        {/* Saved Favorites */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-4 border-b border-border-custom pb-2 flex items-center justify-between">
            <span>{t.favorites}</span>
            <span className="text-slate-400 text-xs font-normal">{savedDestinations.length} saved</span>
          </h3>

          {savedDestinations.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              Your favorite list is empty. Click the heart icon on destination guides to save them here!
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {savedDestinations.map((dest) => (
                <div
                  key={dest.id}
                  className="flex gap-3 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-border-custom text-xs"
                >
                  <img
                    src={dest.image}
                    alt={dest.name}
                    className="w-16 h-16 object-cover rounded-lg shrink-0"
                  />
                  <div className="flex flex-col justify-between flex-1 min-w-0">
                    <div>
                      <h4 className="font-bold text-slate-800 dark:text-slate-150 truncate">{dest.name}</h4>
                      <p className="text-slate-400 text-[10px] truncate">{dest.region}</p>
                    </div>
                    <button
                      onClick={async () => {
                        const updated = savedDestIds.filter((id) => id !== dest.id);
                        await updateProfile({
                          savedFavorites: {
                            ...user.savedFavorites,
                            destinations: updated,
                          },
                        });
                      }}
                      className="text-red-500 font-semibold text-[10px] self-start hover:underline mt-1"
                    >
                      Remove favorite
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* AI Phrase Guide (Language School) */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border-custom">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span> AI Language school</span>
              <span className="text-[10px] bg-primary/10 text-primary px-2 py-0.5 rounded-full font-bold uppercase">
                Sinhala &amp; Tamil phonetic pronunciation
              </span>
            </h3>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={phraseCategory}
              onChange={(e) => setPhraseCategory(e.target.value)}
              className="bg-slate-50 dark:bg-slate-900 border border-border-custom text-xs rounded-xl p-2.5 flex-1 focus:outline-hidden text-slate-700 dark:text-slate-300"
            >
              <option value="Greeting & Basics">Greeting &amp; Basics</option>
              <option value="Dining & Ordering">Dining &amp; Ordering</option>
              <option value="Shopping & Bargaining">Shopping &amp; Bargaining</option>
              <option value="Transport & Directions">Transport &amp; Directions</option>
            </select>
            <button
              onClick={fetchPhrases}
              disabled={loadingPhrases}
              className="bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-bold px-4 py-2.5 rounded-xl transition-all cursor-pointer shrink-0"
            >
              {loadingPhrases ? "Translating..." : "Learn phrases"}
            </button>
          </div>

          {loadingPhrases ? (
            <div className="py-8 flex flex-col items-center justify-center space-y-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500">Querying Gemini localized phrase book...</p>
            </div>
          ) : phrasesList && phrasesList.length > 0 ? (
            <div className="border border-border-custom rounded-xl overflow-hidden bg-slate-50 dark:bg-slate-900">
              <div className="overflow-x-auto">
                <table className="w-full text-xs text-left border-collapse">
                  <thead>
                    <tr className="bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-350 border-b border-border-custom text-[10px] font-black uppercase tracking-wider">
                      <th className="p-3">English</th>
                      <th className="p-3">Sinhala (phonetic)</th>
                      <th className="p-3">Tamil (phonetic)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-custom text-slate-600 dark:text-slate-300">
                    {phrasesList.map((phrase, index) => (
                      <tr key={index} className="hover:bg-slate-100/50 dark:hover:bg-slate-800/30">
                        <td className="p-3 font-semibold">{phrase.english}</td>
                        <td className="p-3 space-y-1">
                          <div className="font-bold text-slate-800 dark:text-slate-200">{phrase.sinhala}</div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                            <span>"{phrase.sinhalaPhonetic}"</span>
                            <button
                              onClick={() => speakPhrase(phrase.sinhalaPhonetic)}
                              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-750 text-primary transition-colors cursor-pointer"
                              title="Listen to Sinhala pronunciation"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                              </svg>
                            </button>
                          </div>
                        </td>
                        <td className="p-3 space-y-1">
                          <div className="font-bold text-slate-800 dark:text-slate-200">{phrase.tamil}</div>
                          <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                            <span>"{phrase.tamilPhonetic}"</span>
                            <button
                              onClick={() => speakPhrase(phrase.tamilPhonetic)}
                              className="p-1 rounded-md hover:bg-slate-200 dark:hover:bg-slate-750 text-primary transition-colors cursor-pointer"
                              title="Listen to Tamil pronunciation"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                              </svg>
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 leading-normal">
              Select a category and click "Learn Phrases" to get useful translations and listen to phonetic audio spoken out loud.
            </p>
          )}
        </div>

        {/* AI Travel Budget Optimizer */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-2 border-b border-border-custom">
            <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 flex items-center gap-2">
              <span>AI Travel Budget Optimizer</span>
            </h3>
          </div>

          <div className="space-y-4.5">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-350">Total Budget (LKR)</label>
                <input
                  type="number"
                  value={budgetAmount}
                  onChange={(e) => setBudgetAmount(Math.max(0, Number(e.target.value)))}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-2.5 focus:outline-hidden text-slate-700 dark:text-slate-200 font-extrabold"
                  placeholder="e.g. LKR 100,000"
                />
              </div>

              <div className="space-y-1.5">
                <label className="font-bold text-slate-600 dark:text-slate-350">Target Places (Toggle)</label>
                <div className="flex flex-wrap gap-1.5 pt-1">
                  {["Colombo", "Kandy", "Sigiriya", "Ella", "Galle", "Yala"].map((place) => {
                    const selected = selectedPlaces.includes(place);
                    return (
                      <button
                        key={place}
                        type="button"
                        onClick={() => handleTogglePlaceSelection(place)}
                        className={`text-[9px] font-bold px-2 py-1 rounded-md border transition-all cursor-pointer ${
                          selected
                            ? "bg-primary border-primary text-white"
                            : "bg-slate-50 dark:bg-slate-900 border-border-custom text-slate-500 hover:text-slate-700"
                        }`}
                      >
                        {place}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <button
              onClick={fetchBudgetPlan}
              disabled={loadingBudget}
              className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer"
            >
              {loadingBudget ? "Optimizing budget structure..." : "Generate Budget Optimization plan"}
            </button>
          </div>

          {loadingBudget ? (
            <div className="py-8 flex flex-col items-center justify-center space-y-2">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <p className="text-xs text-slate-500">Calculating cost-saving distributions &amp; packing estimates...</p>
            </div>
          ) : budgetPlan ? (
            <div className="space-y-5 bg-slate-50 dark:bg-slate-900/60 p-4.5 rounded-xl border border-border-custom">
              
              {/* Dynamic SVG Budget Bar Chart */}
              <div>
                <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-wider mb-3">LKR Allocation Breakdown</h4>
                <div className="space-y-3">
                  {budgetPlan.allocations.map((alloc, idx) => {
                    const totalAllocated = budgetPlan.allocations.reduce((sum, a) => sum + a.amount, 0);
                    const percentage = totalAllocated > 0 ? (alloc.amount / totalAllocated) * 100 : 0;
                    return (
                      <div key={idx} className="space-y-1 text-xs">
                        <div className="flex justify-between font-bold">
                          <span className="text-slate-700 dark:text-slate-300">{alloc.category}</span>
                          <span className="text-slate-800 dark:text-slate-200">
                            LKR {alloc.amount.toLocaleString()} ({percentage.toFixed(0)}%)
                          </span>
                        </div>
                        <svg className="w-full h-3 rounded-md" viewBox="0 0 100 10" preserveAspectRatio="none">
                          <rect x="0" y="0" width="100" height="10" className="fill-slate-200 dark:fill-slate-800" />
                          <rect
                            x="0"
                            y="0"
                            width={percentage}
                            height="10"
                            className="fill-primary transition-all duration-1000 ease-out"
                          />
                        </svg>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Cost-saving tips */}
              <div className="pt-4 border-t border-border-custom space-y-2">
                <h4 className="text-[10px] font-black text-primary uppercase tracking-wider flex items-center gap-1">
                  <span>💡 Smart Budget Advisor Advice</span>
                </h4>
                <ul className="list-disc list-inside text-xs text-slate-600 dark:text-slate-350 space-y-1.5 pl-1 leading-normal">
                  {budgetPlan.tips.map((tip, idx) => (
                    <li key={idx} className="list-none flex items-start gap-2">
                      <span className="text-primary mt-0.5">•</span>
                      <span>{tip}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          ) : (
            <p className="text-xs text-slate-500 leading-normal">
              Input your trip budget and select destinations. Gemini will structure a LKR allocation chart and suggest 3 key savings options.
            </p>
          )}
        </div>
        </>
        )}
      </div>

      {/* Invoice receipt modal popup */}
      {activeInvoiceBooking && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white text-slate-800 border border-slate-300 rounded-2xl max-w-md w-full p-6 shadow-2xl relative space-y-6">
            <button
              onClick={() => setActiveInvoiceBooking(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {/* Receipt layout */}
            <div className="border-b-2 border-dashed border-slate-200 pb-4 text-center space-y-1">
              <span className="bg-emerald-50 text-emerald-700 text-[9px] font-black px-2 py-0.5 rounded uppercase tracking-wider">
                Voucher Invoice
              </span>
              <h3 className="text-base font-black tracking-wide uppercase text-slate-800 pt-1">
                TipGo Sri Lanka Travel
              </h3>
              <p className="text-[10px] text-slate-400">Sri Lanka Tourism Board Partner Excursion Booking</p>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Excursion Title:</span>
                <span className="font-bold text-right text-slate-700 max-w-[240px] truncate">{activeInvoiceBooking.tourTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Client Name:</span>
                <span className="font-bold text-slate-700">{user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Client Email:</span>
                <span className="font-bold text-slate-700">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Date & Slot:</span>
                <span className="font-bold text-slate-700">{activeInvoiceBooking.date} ({activeInvoiceBooking.time})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Guests Count:</span>
                <span className="font-bold text-slate-700">{activeInvoiceBooking.guests} Travelers</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Reference Code:</span>
                <span className="font-mono font-bold text-primary">{activeInvoiceBooking.bookingCode}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs bg-slate-50 p-3.5 rounded-xl border border-dashed">
              <div className="flex justify-between text-slate-400 font-medium">
                <span>Base Charge</span>
                <span>LKR {(activeInvoiceBooking.totalCost * 0.85).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-450 font-medium">
                <span>Local Excursion Levy (VAT 15%)</span>
                <span>LKR {(activeInvoiceBooking.totalCost * 0.15).toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-200/80 pt-2 flex justify-between font-black text-sm text-slate-800">
                <span>Amount Paid</span>
                <span>LKR {activeInvoiceBooking.totalCost.toLocaleString()}</span>
              </div>
            </div>

            {/* Faux Barcode decoration */}
            <div className="flex flex-col items-center space-y-1">
              <div className="flex gap-0.5 justify-center h-10 w-44">
                {[1, 2, 4, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 1, 2, 3, 1, 1, 2].map((w, idx) => (
                  <div key={idx} className="bg-slate-700 h-full" style={{ width: `${w}px` }} />
                ))}
              </div>
              <span className="font-mono text-[9px] text-slate-400">REF-{activeInvoiceBooking.bookingCode}</span>
            </div>

            {/* Action buttons */}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  window.print();
                }}
                className="flex-1 bg-slate-850 hover:bg-slate-900 text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer text-center"
              >
                Print Receipt
              </button>
              <button
                onClick={() => {
                  showToast("Invoice PDF download initiated!", "success");
                }}
                className="flex-1 bg-primary hover:bg-primary-hover text-white font-bold text-xs py-2.5 rounded-xl transition-all cursor-pointer text-center"
              >
                Download PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  </div>
);
}
