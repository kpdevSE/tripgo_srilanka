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

  // SVG Render Helper for Explorer Levels
  const renderLevelBadge = (level: string) => {
    if (level === "Gold Explorer") {
      return (
        <svg className="w-10 h-10 shrink-0 text-amber-500" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="goldGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#fef08a" />
              <stop offset="100%" stopColor="#eab308" />
            </linearGradient>
          </defs>
          <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z" fill="url(#goldGrad)" stroke="#ca8a04" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 6l1.5 3.5H17l-3 2.5 1 3.5-3-2.5-3 2.5 1-3.5-3-2.5h3.5L12 6z" fill="#fef08a" />
        </svg>
      );
    }
    if (level === "Silver Explorer") {
      return (
        <svg className="w-10 h-10 shrink-0 text-slate-400" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <defs>
            <linearGradient id="silverGrad" x1="0%" y1="0%" x2="100%" y2="100%">
              <stop offset="0%" stopColor="#f1f5f9" />
              <stop offset="100%" stopColor="#94a3b8" />
            </linearGradient>
          </defs>
          <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z" fill="url(#silverGrad)" stroke="#475569" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M12 6l1.5 3.5H17l-3 2.5 1 3.5-3-2.5-3 2.5 1-3.5-3-2.5h3.5L12 6z" fill="#cbd5e1" />
        </svg>
      );
    }
    // Bronze Explorer / default
    return (
      <svg className="w-10 h-10 shrink-0 text-amber-700" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
        <defs>
          <linearGradient id="bronzeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#ffedd5" />
            <stop offset="100%" stopColor="#c2410c" />
          </linearGradient>
        </defs>
        <path d="M12 2L3 5v6c0 5.55 3.84 10.74 9 12 5.16-1.26 9-6.45 9-12V5l-9-3z" fill="url(#bronzeGrad)" stroke="#9a3412" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
        <path d="M12 6l1.5 3.5H17l-3 2.5 1 3.5-3-2.5-3 2.5 1-3.5-3-2.5h3.5L12 6z" fill="#fed7aa" />
      </svg>
    );
  };

  // SVG Render Helper for Achievements
  const renderAchievementSVG = (id: string) => {
    if (id === "wildlife") {
      return (
        <svg className="w-6 h-6 text-amber-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 10c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM5 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM19 14c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zM12 20c-1.65 0-3-1.35-3-3s1.35-3 3-3 3 1.35 3 3-1.35 3-3 3z" />
        </svg>
      );
    }
    if (id === "trekker") {
      return (
        <svg className="w-6 h-6 text-emerald-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M17 21l-5-5-5 5M3 21h18M12 3L2 17h20L12 3z" />
        </svg>
      );
    }
    if (id === "culture") {
      return (
        <svg className="w-6 h-6 text-red-650 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M4 21h16M6 14h12M8 10h8M12 3v3M4 14v7M20 14v7M6 10v4M18 10v4M10 6h4v4h-4V6z" />
        </svg>
      );
    }
    if (id === "coast") {
      return (
        <svg className="w-6 h-6 text-blue-600 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M2 17c3-3 6-3 9 0s6 3 9 0M2 13c3-3 6-3 9 0s6 3 9 0M2 9c3-3 6-3 9 0s6 3 9 0" />
        </svg>
      );
    }
    // explorer
    return (
      <svg className="w-6 h-6 text-indigo-650 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <polygon points="16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76" />
      </svg>
    );
  };

  // SVG Render Helper for Stamps
  const renderStampSVG = (theme: string) => {
    if (theme === "misty") {
      return (
        <svg className="w-8 h-8 text-emerald-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 21h18M3 21l8-14 4 7 4-5 3 7" />
        </svg>
      );
    }
    if (theme === "tropical") {
      return (
        <svg className="w-8 h-8 text-amber-500" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="12" cy="12" r="5" />
          <path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32l1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
        </svg>
      );
    }
    if (theme === "ancient") {
      return (
        <svg className="w-8 h-8 text-amber-805" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5" />
        </svg>
      );
    }
    // safari
    return (
      <svg className="w-8 h-8 text-orange-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <circle cx="12" cy="12" r="10" />
        <path d="M12 15a3 3 0 100-6 3 3 0 000 6z" />
      </svg>
    );
  };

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

  // Cash Guide states
  const [cashAmount, setCashAmount] = useState<number>(500);
  const [cashCurrency, setCashCurrency] = useState<string>("USD");
  const [aiCashGuide, setAiCashGuide] = useState<string>("");
  const [loadingCashGuide, setLoadingCashGuide] = useState<boolean>(false);

  // Postcard Generator states
  const [diaryInput, setDiaryInput] = useState<string>("");
  const [postcardTheme, setPostcardTheme] = useState<string>("misty");
  const [generatedPostcard, setGeneratedPostcard] = useState<{ title: string; message: string } | null>(null);
  const [generatingPostcard, setGeneratingPostcard] = useState<boolean>(false);

  // Settings tabs & forms state
  const [activeRightTab, setActiveRightTab] = useState<"activity" | "settings" | "tools">("activity");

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

  const handleFetchCashGuide = async () => {
    setLoadingCashGuide(true);
    try {
      const lkrRateMap: Record<string, number> = {
        USD: 300,
        EUR: 320,
        GBP: 380,
        AUD: 195,
        CAD: 215
      };
      const rate = lkrRateMap[cashCurrency] || 300;
      const convertedLkr = cashAmount * rate;

      const promptMessage = `Provide a traveler cash-carry, tipping guidelines, and local spending guide for Sri Lanka.
The traveler wants to exchange ${cashAmount} ${cashCurrency} (approximately LKR ${convertedLkr.toLocaleString()}).
Please tell them:
1. Is LKR ${convertedLkr.toLocaleString()} sufficient for a 3-day, 7-day, or 14-day budget in Sri Lanka? (Specify what style it supports: budget, mid-range, or luxury).
2. Tipping guidelines in LKR for tour guides, tuk-tuk drivers, hotel staff, and restaurants in Sri Lanka.
3. Card acceptance vs. cash carry (tuk-tuks, local markets, supermarkets, upscale hotels) in Sri Lanka.
Format the response with clear bold headers (e.g. ###) and bullet points. Make sure all prices or cost estimates are strictly in LKR. Do not include raw single quotes in JSX, make sure to escape them or return clean text.`;

      console.log("[FRONTEND PROFILE SECTION CASH GUIDE] Request:", promptMessage);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: promptMessage })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND PROFILE SECTION CASH GUIDE] Success:", data);
        setAiCashGuide(data.response);
      } else {
        setAiCashGuide("Failed to generate cash guide. Please try again.");
      }
    } catch (err) {
      console.error("[CASH GUIDE FETCH ERROR]", err);
      setAiCashGuide("Error connecting to expense assistant.");
    } finally {
      setLoadingCashGuide(false);
    }
  };

  const handleGeneratePostcard = async () => {
    if (!diaryInput.trim()) {
      showToast("Please write a diary entry first!", "warning");
      return;
    }
    setGeneratingPostcard(true);
    try {
      const promptMessage = `You are a creative postcard writer. Compile the following travel log into a beautiful, engaging, poetic, and concise postcard message (max 100 words) from Sri Lanka.
Also, output a catchy postcard title/headline.
Here is the traveler log: "${diaryInput}".
Ensure the tone matches the theme "${postcardTheme}" (e.g. misty mountain, coastal beach, ancient heritage).
Format the response as a valid JSON object ONLY. Do not wrap in markdown code blocks like \`\`\`json. Return only raw JSON string:
{"title": "Title here", "message": "Postcard message here"}
Ensure there are no raw single quotes in the output text that could break JSX rendering.`;

      console.log("[FRONTEND PROFILE SECTION POSTCARD] Request:", promptMessage);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: promptMessage })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND PROFILE SECTION POSTCARD] Raw Response:", data.response);
        
        let cleanedResponse = data.response.trim();
        if (cleanedResponse.startsWith("```json")) {
          cleanedResponse = cleanedResponse.replace(/^```json/, "").replace(/```$/, "").trim();
        } else if (cleanedResponse.startsWith("```")) {
          cleanedResponse = cleanedResponse.replace(/^```/, "").replace(/```$/, "").trim();
        }

        try {
          const parsed = JSON.parse(cleanedResponse);
          setGeneratedPostcard({
            title: parsed.title || "Greetings from Sri Lanka",
            message: parsed.message || parsed.body || cleanedResponse
          });
        } catch {
          setGeneratedPostcard({
            title: "My Sri Lankan Journey",
            message: cleanedResponse
          });
        }
      } else {
        showToast("Failed to compile postcard. Please try again.", "error");
      }
    } catch (err) {
      console.error("[POSTCARD GENERATOR ERROR]", err);
      showToast("Error connecting to postcard writer.", "error");
    } finally {
      setGeneratingPostcard(false);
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
        <div className="w-16 h-16 rounded-full bg-slate-100 dark:bg-slate-800 flex items-center justify-center mx-auto text-primary">
          <svg className="w-7 h-7" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z" /></svg>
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
  if (bookings.length >= 4) {
    explorerLevel = "Gold Explorer";
  } else if (bookings.length >= 1) {
    explorerLevel = "Silver Explorer";
  }

  // Achievements milestones
  const hasSafari = bookings.some(b => 
    b.tourTitle.toLowerCase().includes("safari") || 
    b.tourTitle.toLowerCase().includes("yala") || 
    b.tourTitle.toLowerCase().includes("udawalawe") || 
    b.tourTitle.toLowerCase().includes("minneriya") || 
    b.tourTitle.toLowerCase().includes("wildlife")
  );
  
  const hasTrek = bookings.some(b => 
    b.tourTitle.toLowerCase().includes("hike") || 
    b.tourTitle.toLowerCase().includes("trek") || 
    b.tourTitle.toLowerCase().includes("ella rock") || 
    b.tourTitle.toLowerCase().includes("peak") || 
    b.tourTitle.toLowerCase().includes("mountain") || 
    b.tourTitle.toLowerCase().includes("horton")
  );

  const hasCulture = bookings.some(b => 
    b.tourTitle.toLowerCase().includes("temple") || 
    b.tourTitle.toLowerCase().includes("relic") || 
    b.tourTitle.toLowerCase().includes("sigiriya") || 
    b.tourTitle.toLowerCase().includes("polonnaruwa") || 
    b.tourTitle.toLowerCase().includes("anuradhapura") || 
    b.tourTitle.toLowerCase().includes("tooth") || 
    b.tourTitle.toLowerCase().includes("dambulla")
  );

  const hasCoast = bookings.some(b => 
    b.tourTitle.toLowerCase().includes("beach") || 
    b.tourTitle.toLowerCase().includes("galle") || 
    b.tourTitle.toLowerCase().includes("mirissa") || 
    b.tourTitle.toLowerCase().includes("surf") || 
    b.tourTitle.toLowerCase().includes("whale") || 
    b.tourTitle.toLowerCase().includes("bentota") || 
    b.tourTitle.toLowerCase().includes("snorkel") || 
    b.tourTitle.toLowerCase().includes("boat")
  );

  const isAvidExplorer = bookings.length >= 3;

  const achievements = [
    {
      id: "wildlife",
      name: "Wildlife Tracker",
      desc: "Booked a safari excursion or national park expedition.",
      unlocked: hasSafari
    },
    {
      id: "trekker",
      name: "Active Trekker",
      desc: "Booked a mountain hike or highland scenic trail trekking.",
      unlocked: hasTrek
    },
    {
      id: "culture",
      name: "Cultural Scholar",
      desc: "Booked a historic temple or ancient heritage fortress tour.",
      unlocked: hasCulture
    },
    {
      id: "coast",
      name: "Coastal Cruiser",
      desc: "Booked a coastal activity, surfing, or boat tour.",
      unlocked: hasCoast
    },
    {
      id: "explorer",
      name: "Avid Explorer",
      desc: "Successfully locked 3 or more travel reservations.",
      unlocked: isAvidExplorer
    }
  ];

  return (
    <div className="space-y-6">
      {/* Travel Stats Dashboard Banner */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="border rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg border-amber-200/50">
          {renderLevelBadge(explorerLevel)}
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">Traveler Level</span>
            <span className="font-extrabold text-sm">{explorerLevel}</span>
          </div>
        </div>

        <div className="border border-border-custom rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg text-slate-700 dark:text-slate-350">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-550 shrink-0">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">Trips Explored</span>
            <span className="font-extrabold text-sm">{pastBookings.length} completed</span>
          </div>
        </div>

        <div className="border border-border-custom rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg text-slate-700 dark:text-slate-350">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-550 shrink-0">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 19l9 2-9-18-9 18 9-2zm0 0v-8" /></svg>
          </div>
          <div>
            <span className="text-[10px] uppercase font-black tracking-wider block opacity-70">Upcoming Excursions</span>
            <span className="font-extrabold text-sm">{upcomingBookings.length} scheduled</span>
          </div>
        </div>

        <div className="border border-border-custom rounded-2xl p-4 shadow-xs flex items-center gap-3 bg-card-bg text-slate-700 dark:text-slate-350">
          <div className="w-10 h-10 rounded-xl bg-slate-100 dark:bg-slate-800 flex items-center justify-center text-slate-550 shrink-0">
            <svg className="w-5 h-5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
          </div>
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
            <svg className="w-4.5 h-4.5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" /></svg>
            Activity Dashboard
          </button>
          <button
            onClick={() => setActiveRightTab("tools")}
            className={`flex-1 py-3 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeRightTab === "tools"
                ? "bg-white dark:bg-slate-900 text-primary shadow-xs font-black"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            <svg className="w-4.5 h-4.5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8.228 9c.549-1.165 2.03-2 3.772-2 2.21 0 4 1.343 4 3 0 1.4-1.278 2.575-3.006 2.907-.542.104-.994.54-.994 1.093m0 3h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            AI Travel Tools
          </button>
          <button
            onClick={() => setActiveRightTab("settings")}
            className={`flex-1 py-3 rounded-lg transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
              activeRightTab === "settings"
                ? "bg-white dark:bg-slate-900 text-primary shadow-xs font-black"
                : "text-slate-500 hover:text-slate-700 dark:hover:text-slate-350"
            }`}
          >
            <svg className="w-4.5 h-4.5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10.325 4.317c.426-1.756 2.924-1.756 3.35 0a1.724 1.724 0 002.573 1.066c1.543-.94 3.31.826 2.37 2.37a1.724 1.724 0 001.065 2.572c1.756.426 1.756 2.924 0 3.35a1.724 1.724 0 00-1.066 2.573c.94 1.543-.826 3.31-2.37 2.37a1.724 1.724 0 00-2.572 1.065c-.426 1.756-2.924 1.756-3.35 0a1.724 1.724 0 00-2.573-1.066c-1.543.94-3.31-.826-2.37-2.37a1.724 1.724 0 00-1.065-2.572c-1.756-.426-1.756-2.924 0-3.35a1.724 1.724 0 001.066-2.573c-.94-1.543.826-3.31 2.37-2.37.996.608 2.296.07 2.572-1.065z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
            Profile &amp; Security Settings
          </button>
        </div>

        {activeRightTab === "settings" && (
          <div className="space-y-6">
            {/* Personal Details Form */}
            <form onSubmit={handleSaveDetails} className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 pb-2 border-b border-b-slate-100 dark:border-b-slate-800 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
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
                      className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-2 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden w-40 shrink-0 font-bold text-slate-700 dark:text-slate-200"
                    >
                      <option value="+94">Sri Lanka (+94)</option>
                      <option value="+1">United States (+1)</option>
                      <option value="+44">United Kingdom (+44)</option>
                      <option value="+91">India (+91)</option>
                      <option value="+61">Australia (+61)</option>
                      <option value="+49">Germany (+49)</option>
                      <option value="+33">France (+33)</option>
                      <option value="+960">Maldives (+960)</option>
                      <option value="+7">Russia (+7)</option>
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
              <h3 className="font-bold text-base text-slate-800 dark:text-slate-100 pb-2 border-b border-b-slate-100 dark:border-b-slate-800 flex items-center gap-2">
                <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 7a2 2 0 012 2m-5-3a5 5 0 015 5v2a1.5 1.5 0 01.5 1.084V18a1.5 1.5 0 01-1.5 1.5H5A1.5 1.5 0 013.5 18v-4.416A1.5 1.5 0 014 12.5V11a5 5 0 015-5z" /></svg>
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
        )}

        {activeRightTab === "activity" && (
          <div className="space-y-6">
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
                ? "No upcoming excursions booked. Go to &quot;Book Tours&quot; to schedule trips!"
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
                    <p className="text-slate-500 text-[11px] flex items-center gap-2 flex-wrap">
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                      <span>{booking.date}</span>
                      <span className="text-slate-350 dark:text-slate-700">•</span>
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                      <span>{booking.time}</span>
                      <span className="text-slate-350 dark:text-slate-700">•</span>
                      <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0z" /></svg>
                      <span>{booking.guests} travelers</span>
                    </p>
                    <div className="flex gap-2 items-center">
                      <p className="text-[10px] text-slate-400">Booked: {new Date(booking.bookedAt).toLocaleDateString()}</p>
                      <span>•</span>
                      <button
                        onClick={() => setActiveInvoiceBooking(booking)}
                        className="text-primary hover:underline text-[10px] font-bold flex items-center gap-1"
                      >
                        <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                        </svg>
                        <span>View Receipt</span>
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

        {/* Travel Milestones & Achievements Panel */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4 animate-fade-in">
          <div className="flex items-center gap-2 border-b border-border-custom pb-2">
            <svg className="w-5 h-5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Travel Milestones &amp; Achievements
            </h3>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Unlock digital travel badges automatically by booking safaris, mountain treks, heritage ruins, or coastal excursions in Sri Lanka!
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-2">
            {achievements.map((ach) => (
              <div
                key={ach.id}
                className={`p-3 rounded-xl border flex gap-3 items-center transition-all ${
                  ach.unlocked
                    ? "bg-emerald-500/5 border-emerald-500/20 text-slate-800 dark:text-slate-200"
                    : "bg-slate-500/5 border-slate-500/10 grayscale opacity-60 text-slate-500"
                }`}
              >
                <div className="relative flex items-center justify-center w-11 h-11 rounded-full bg-slate-100 dark:bg-slate-800 border border-border-custom shrink-0 shadow-xs">
                  {renderAchievementSVG(ach.id)}
                  {ach.unlocked && (
                    <span className="absolute -top-1 -right-1 bg-emerald-500 text-white w-4.5 h-4.5 rounded-full flex items-center justify-center text-[9px] border border-white font-extrabold font-sans">✓</span>
                  )}
                </div>
                <div>
                  <h4 className="font-extrabold text-xs flex items-center gap-1.5">
                    <span>{ach.name}</span>
                    <span className={`text-[8.5px] uppercase px-1.5 py-0.2 rounded font-black tracking-wider ${
                      ach.unlocked
                        ? "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400"
                        : "bg-slate-500/10 text-slate-500"
                    }`}>
                      {ach.unlocked ? "Unlocked" : "Locked"}
                    </span>
                  </h4>
                  <p className="text-[10px] text-slate-500 leading-snug mt-0.5">{ach.desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    )}

    {activeRightTab === "tools" && (
      <div className="space-y-6">
        {/* Local Cash & Expense Guide Widget */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4 animate-fade-in">
          <div className="flex items-center gap-2 border-b border-border-custom pb-2">
            <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
              Local Cash &amp; Expense Guide
            </h3>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Estimate how much Sri Lankan Rupees (LKR) you will receive, and query Gemini to get custom tipping guidelines and cash-carry advisories.
          </p>
          
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 pt-1">
            <div className="sm:col-span-2">
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Exchange Amount</label>
              <input
                type="number"
                min={1}
                value={cashAmount}
                onChange={(e) => setCashAmount(Number(e.target.value))}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
              />
            </div>
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Source Currency</label>
              <select
                value={cashCurrency}
                onChange={(e) => setCashCurrency(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
              >
                <option value="USD">USD ($)</option>
                <option value="EUR">EUR (€)</option>
                <option value="GBP">GBP (£)</option>
                <option value="AUD">AUD ($)</option>
                <option value="CAD">CAD ($)</option>
              </select>
            </div>
          </div>

          {/* Dynamic conversion display */}
          <div className="bg-primary/5 border border-primary/10 rounded-xl p-3.5 flex items-center justify-between text-xs">
            <div>
              <p className="font-bold text-slate-400 uppercase tracking-wider text-[10px]">Estimated Conversion</p>
              <p className="font-black text-primary text-sm mt-0.5">
                LKR {(() => {
                  const rates: Record<string, number> = { USD: 300, EUR: 320, GBP: 380, AUD: 195, CAD: 215 };
                  return (cashAmount * (rates[cashCurrency] || 300)).toLocaleString();
                })()}
              </p>
            </div>
            <span className="text-[10px] bg-primary/10 text-primary px-2.5 py-1 rounded font-bold uppercase tracking-wider">Exchange Rate Applied</span>
          </div>

          <button
            type="button"
            onClick={handleFetchCashGuide}
            disabled={loadingCashGuide}
            className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs cursor-pointer text-center"
          >
            {loadingCashGuide ? "Analyzing exchange value..." : "Get AI Tipping & Spending Advisory"}
          </button>

          {aiCashGuide && (
            <div className="text-xs bg-white dark:bg-slate-900/60 p-4 rounded-xl border border-border-custom max-h-60 overflow-y-auto leading-relaxed text-slate-650 dark:text-slate-350 space-y-1">
              {formatMarkdown(aiCashGuide)}
            </div>
          )}
        </div>

        {/* AI Travel Log & Postcard Generator */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4 animate-fade-in">
          <div className="flex items-center gap-2 border-b border-border-custom pb-2">
            <svg className="w-5 h-5 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 19v-8.93a2 2 0 01.89-1.664l8-5.333a2 2 0 012.22 0l8 5.333A2 2 0 0121 10.07V19a2 2 0 01-2 2H5a2 2 0 01-2-2z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 14l8-5.333a2 2 0 012.22 0L21 14" /></svg>
            <h3 className="font-bold text-base text-slate-800 dark:text-slate-100">
              AI Travel Log &amp; Postcard Generator
            </h3>
          </div>
          <p className="text-slate-500 text-[11px] leading-relaxed">
            Jot down your travel diary thoughts below, select a postcard design, and let Gemini weave them into a gorgeous, printable postcard layout complete with custom styling!
          </p>

          <div className="space-y-3.5">
            <div>
              <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Your Travel Diary Log</label>
              <textarea
                rows={3}
                placeholder="e.g. Spent the day exploring Sigiriya. Climbed the steep steps to the top and saw the frescoes. Had fresh coconut water afterwards and then took a train through tea estates to Ella. Simply magical!"
                value={diaryInput}
                onChange={(e) => setDiaryInput(e.target.value)}
                className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Postcard Theme Design</label>
                <select
                  value={postcardTheme}
                  onChange={(e) => setPostcardTheme(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden font-bold text-slate-700 dark:text-slate-200"
                >
                  <option value="misty">Mist Mountain Greens</option>
                  <option value="tropical">Tropical Coast Beach</option>
                  <option value="ancient">Ancient Royal Ruins</option>
                  <option value="safari">Wild Elephant Safari</option>
                </select>
              </div>
              <div className="flex items-end">
                <button
                  type="button"
                  onClick={handleGeneratePostcard}
                  disabled={generatingPostcard || !diaryInput.trim()}
                  className="w-full bg-primary hover:bg-primary-hover disabled:opacity-50 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs cursor-pointer text-center"
                >
                  {generatingPostcard ? "Generating Postcard..." : "Generate AI Postcard"}
                </button>
              </div>
            </div>
          </div>

          {/* Generated Postcard Mockup */}
          {generatedPostcard && (
            <div className="pt-2">
              <div 
                id="postcard-print-area"
                className="border border-amber-800/10 rounded-2xl p-6 relative overflow-hidden font-mono shadow-md text-xs grid grid-cols-1 md:grid-cols-12 gap-6 bg-amber-500/5 dark:bg-slate-900/60"
                style={{
                  backgroundImage: postcardTheme === "misty" ? "linear-gradient(135deg, rgba(16,185,129,0.08) 0%, rgba(20,184,166,0.03) 100%)" :
                                   postcardTheme === "tropical" ? "linear-gradient(135deg, rgba(245,158,11,0.08) 0%, rgba(14,165,233,0.03) 100%)" :
                                   postcardTheme === "ancient" ? "linear-gradient(135deg, rgba(180,83,9,0.08) 0%, rgba(120,53,4,0.03) 100%)" :
                                                                "linear-gradient(135deg, rgba(34,197,94,0.08) 0%, rgba(101,163,13,0.03) 100%)"
                }}
              >
                {/* Left Column: Postcard Message */}
                <div className="md:col-span-7 flex flex-col justify-between space-y-4 border-r border-dashed border-amber-800/20 pr-4">
                  <div className="space-y-2">
                    <h4 className="text-sm font-black text-amber-955 dark:text-amber-400 capitalize tracking-wide italic flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-amber-800 dark:text-amber-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
                      </svg>
                      <span>{generatedPostcard.title}</span>
                    </h4>
                    <p className="text-slate-700 dark:text-slate-350 italic text-[11px] leading-relaxed font-serif whitespace-pre-line">
                      "{generatedPostcard.message}"
                    </p>
                  </div>
                  <div className="text-[10px] text-amber-700/60 dark:text-slate-400 font-bold uppercase tracking-wider">
                    From Sri Lanka with Love • TipGo AI Log
                  </div>
                </div>
 
                {/* Right Column: Stamp & Recipient info */}
                <div className="md:col-span-5 flex flex-col justify-between pl-2">
                  <div className="flex justify-end">
                    {/* Stamp design */}
                    <div className="w-16 h-20 border-2 border-dashed border-amber-700/40 rounded bg-white dark:bg-slate-900 p-1 flex flex-col items-center justify-between text-center relative rotate-3 shrink-0">
                      <span className="flex items-center justify-center pt-2">
                        {renderStampSVG(postcardTheme)}
                      </span>
                      <span className="text-[7px] font-black text-amber-800 dark:text-amber-400 uppercase tracking-tighter">Sri Lanka</span>
                      <span className="text-[7.5px] font-mono text-slate-400 font-bold">LKR 150</span>
                    </div>
                  </div>
 
                  <div className="space-y-2 pt-6">
                    <div className="border-b border-slate-400/50 pb-1 text-slate-650 dark:text-slate-400 italic text-[10px] font-sans">
                      To: {user?.name || "Avid Traveler"}
                    </div>
                    <div className="border-b border-slate-400/50 pb-1 text-slate-650 dark:text-slate-400 italic text-[10px] font-sans">
                      Location: {nationality || user?.nationality || "Global Citizen"}
                    </div>
                    <div className="border-b border-slate-400/50 pb-1 text-slate-650 dark:text-slate-400 italic text-[10px] font-sans">
                      Destination: Colombo, Sri Lanka
                    </div>
                  </div>
                </div>
              </div>
 
              <div className="flex justify-end mt-3">
                <button
                  type="button"
                  onClick={() => {
                    const printContent = document.getElementById("postcard-print-area");
                    if (!printContent) return;
                    const printWindow = window.open("", "_blank");
                    if (printWindow) {
                      printWindow.document.write(`
                        <html>
                          <head>
                            <title>Print Postcard - TipGo Sri Lanka</title>
                            <style>
                              body { margin: 40px; display: flex; justify-content: center; align-items: center; min-height: 80vh; background-color: #fcfbf7; font-family: monospace; }
                              .print-card { border: 2px solid #854d0e; border-radius: 16px; padding: 32px; width: 600px; display: grid; grid-template-columns: 7fr 5fr; gap: 24px; box-shadow: 0 4px 12px rgba(0,0,0,0.05); background: white; }
                              h4 { margin: 0 0 12px 0; color: #854d0e; font-style: italic; font-size: 16px; }
                              p { font-style: italic; line-height: 1.5; font-size: 12px; color: #334155; }
                              .stamp { border: 2px dashed #854d0e; border-radius: 4px; padding: 6px; width: 60px; height: 80px; display: flex; flex-direction: column; justify-content: space-between; align-items: center; float: right; margin-bottom: 20px; }
                              .stamp-country { font-weight: bold; font-size: 8px; color: #854d0e; }
                              .address-line { border-bottom: 1px solid #94a3b8; padding-bottom: 4px; margin-top: 12px; font-size: 11px; }
                            </style>
                          </head>
                          <body>
                            <div class="print-card">
                              <div style="border-right: 1px dashed #cbd5e1; padding-right: 24px;">
                                <h4 style="display: flex; align-items: center; gap: 6px;">
                                  <span>Postcard:</span>
                                  <span>${generatedPostcard.title}</span>
                                </h4>
                                <p>"${generatedPostcard.message}"</p>
                                <div style="font-size: 9px; font-weight: bold; color: #94a3b8; margin-top: 40px;">FROM SRI LANKA WITH LOVE</div>
                              </div>
                              <div style="padding-left: 12px;">
                                <div class="stamp">
                                  <span style="font-size: 8px; font-weight: bold; text-align: center; color: #854d0e;">
                                    ${postcardTheme === "misty" ? "MISTY" :
                                      postcardTheme === "tropical" ? "TROPICAL" :
                                      postcardTheme === "ancient" ? "ANCIENT" : "SAFARI"}
                                  </span>
                                  <span class="stamp-country">SRI LANKA</span>
                                  <span style="font-size: 8px; color: #94a3b8;">LKR 150</span>
                                </div>                               </div>
                                <div style="clear: both; margin-top: 32px;">
                                  <div class="address-line">To: ${user?.name || "Avid Traveler"}</div>
                                  <div class="address-line">Location: ${nationality || user?.nationality || "Global Citizen"}</div>
                                  <div class="address-line">Destination: Colombo, Sri Lanka</div>
                                </div>
                              </div>
                            </div>
                            <script>window.onload = function() { window.print(); }</script>
                          </body>
                        </html>
                      `);
                      printWindow.document.close();
                    }
                  }}
                  className="bg-amber-600 hover:bg-amber-700 text-white text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1"
                >
                  <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                  </svg>
                  Print Postcard
                </button>
              </div>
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
                <h4 className="text-[10px] font-black text-primary uppercase tracking-wider flex items-center gap-1.5">
                  <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                  <span>Smart Budget Advisor Advice</span>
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
      </div>
    )}
      </div>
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
              <p className="text-[10px] text-slate-450">Sri Lanka Tourism Board Partner Excursion Booking</p>
            </div>

            <div className="space-y-3 text-xs leading-relaxed">
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Excursion Title:</span>
                <span className="font-bold text-slate-750 max-w-[240px] truncate text-right">{activeInvoiceBooking.tourTitle}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Client Name:</span>
                <span className="font-bold text-slate-750">{user.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Client Email:</span>
                <span className="font-bold text-slate-750">{user.email}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Date &amp; Slot:</span>
                <span className="font-bold text-slate-750">{activeInvoiceBooking.date} ({activeInvoiceBooking.time})</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Guests Count:</span>
                <span className="font-bold text-slate-750">{activeInvoiceBooking.guests} Travelers</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-400 font-semibold">Reference Code:</span>
                <span className="font-mono font-bold text-primary">{activeInvoiceBooking.bookingCode}</span>
              </div>
            </div>

            <div className="border-t border-slate-100 pt-4 space-y-2 text-xs bg-slate-50 dark:bg-slate-900 p-3.5 rounded-xl border border-dashed border-border-custom">
              <div className="flex justify-between text-slate-450 font-medium">
                <span>Base Charge</span>
                <span>LKR {(activeInvoiceBooking.totalCost * 0.85).toLocaleString()}</span>
              </div>
              <div className="flex justify-between text-slate-450 font-medium">
                <span>Local Excursion Levy (VAT 15%)</span>
                <span>LKR {(activeInvoiceBooking.totalCost * 0.15).toLocaleString()}</span>
              </div>
              <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between font-black text-sm text-slate-800 dark:text-slate-100">
                <span>Amount Paid</span>
                <span>LKR {activeInvoiceBooking.totalCost.toLocaleString()}</span>
              </div>
            </div>

            {/* Faux Barcode decoration */}
            <div className="flex flex-col items-center space-y-1">
              <div className="flex gap-0.5 justify-center h-10 w-44">
                {[1, 2, 4, 1, 3, 1, 2, 4, 1, 2, 3, 1, 4, 1, 2, 3, 1, 1, 2].map((w, idx) => (
                  <div key={idx} className="bg-slate-700 dark:bg-slate-400 h-full" style={{ width: `${w}px` }} />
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
  );
}
