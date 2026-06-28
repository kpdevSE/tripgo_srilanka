"use client";

import React, { useState, useEffect } from "react";
import { Tour, initialTours, Destination } from "@/utils/mockData";
import { useAuth } from "@/context/AuthContext";
import { Language, translations } from "@/utils/languages";

interface BookingSectionProps {
  language: Language;
  onBookingSuccess: () => void;
  initialTourId?: string | null;
  onClearInitialTourId?: () => void;
}

export default function BookingSection({
  language,
  onBookingSuccess,
  initialTourId,
  onClearInitialTourId,
}: BookingSectionProps) {
  const { user, token } = useAuth();
  const t = translations[language];

  const [tours, setTours] = useState<Tour[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [selectedDestFilter, setSelectedDestFilter] = useState("all");
  const [selectedTour, setSelectedTour] = useState<Tour | null>(null);
  const [numGuests, setNumGuests] = useState(2);
  const [selectedDate, setSelectedDate] = useState("2026-07-10");
  const [selectedTime, setSelectedTime] = useState("");
  const [isBooking, setIsBooking] = useState(false);
  const [bookingRef, setBookingRef] = useState<string | null>(null);

  // AI Smart Advisory states and functions
  const [advisoryText, setAdvisoryText] = useState("");
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);

  useEffect(() => {
    setAdvisoryText("");
  }, [selectedTour]);

  const handleFetchAdvisory = async () => {
    if (!selectedTour) return;
    setLoadingAdvisory(true);
    try {
      const prompt = `Provide a concise "AI Cost Breakdown & Smart Tips" and "AI Smart Excursion Advisory" for the tour: "${selectedTour.title}".
Cost per person is LKR ${selectedTour.pricePerPerson}.
Please write 3 short bullet points offering cost-saving suggestions (or checklists) and tips for packing, hydration, or footwear for this specific excursion. Format prices in LKR. Keep it brief, and do not use raw single quotes in JSX.`;

      console.log("[FRONTEND BOOKING SECTION AI ADVISORY] Request Prompt:", prompt);

      const res = await fetch("/api/ai/chat", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({ message: prompt })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND BOOKING SECTION AI ADVISORY] Response Success:", data);
        setAdvisoryText(data.response);
      } else {
        console.error("[FRONTEND BOOKING SECTION AI ADVISORY] Server Error Status:", res.status);
        setAdvisoryText("Failed to retrieve smart tips.");
      }
    } catch (err) {
      console.error("[FRONTEND BOOKING SECTION AI ADVISORY] Error occurred:", err);
      setAdvisoryText("Error fetching smart advisory.");
    } finally {
      setLoadingAdvisory(false);
    }
  };

  useEffect(() => {
    const fetchData = async () => {
      try {
        const res = await fetch("/api/tours");
        if (res.ok) {
          const data = await res.json();
          setTours(data);
        } else {
          setTours(initialTours);
        }
      } catch (err) {
        console.error("Error fetching tours:", err);
        setTours(initialTours);
      }

      try {
        const res = await fetch("/api/destinations");
        if (res.ok) {
          const data = await res.json();
          setDestinations(data);
        }
      } catch (err) {
        console.error("Error fetching destinations:", err);
      }
    };
    fetchData();
  }, []);

  useEffect(() => {
    if (initialTourId && tours.length > 0) {
      const tour = tours.find((t) => t.id === initialTourId);
      if (tour) {
        handleOpenBooking(tour);
        if (onClearInitialTourId) {
          onClearInitialTourId();
        }
      }
    }
  }, [initialTourId, tours]);

  const getDestinationName = (destId?: string) => {
    if (!destId) return "";
    const dest = destinations.find((d) => d.id === destId);
    if (!dest) {
      const customNames: Record<string, string> = {
        sigiriya: "Sigiriya",
        ella: "Ella",
        galle: "Galle / South Coast",
        yala: "Yala National Park",
      };
      return customNames[destId] || destId;
    }
    if (language === "si" && dest.nameSi) return dest.nameSi;
    if (language === "ta" && dest.nameTa) return dest.nameTa;
    return dest.name;
  };

  const activePlaces = [
    { id: "all", label: language === "si" ? "සියලුම ස්ථාන" : language === "ta" ? "அனைத்து இடங்களும்" : "All Places" },
    { id: "sigiriya", label: getDestinationName("sigiriya") },
    { id: "ella", label: getDestinationName("ella") },
    { id: "galle", label: getDestinationName("galle") },
    { id: "yala", label: getDestinationName("yala") },
  ];

  const filteredTours = selectedDestFilter === "all"
    ? tours
    : tours.filter((t) => t.destinationId === selectedDestFilter);

  const handleOpenBooking = (tour: Tour) => {
    setSelectedTour(tour);
    setSelectedTime(tour.availableTimes[0] || "");
    setBookingRef(null);
    setIsBooking(false);
  };

  const handleConfirmBooking = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedTour) return;

    setIsBooking(true);

    // Simulate real-time checking with operators
    setTimeout(async () => {
      const code = `SL-${Math.floor(100000 + Math.random() * 900000)}`;
      const bookingData = {
        tourId: selectedTour.id,
        tourTitle: selectedTour.title,
        date: selectedDate,
        time: selectedTime,
        guests: numGuests,
        totalCost: selectedTour.pricePerPerson * numGuests,
        bookingCode: code,
      };

      if (token) {
        try {
          const res = await fetch("/api/bookings", {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`
            },
            body: JSON.stringify(bookingData),
          });

          if (!res.ok) {
            console.error("Failed to save booking to backend");
          }
        } catch (err) {
          console.error("Error posting booking to backend:", err);
        }
      }

      // Always save to localStorage as local record or fallback
      const stored = localStorage.getItem("tipgo_bookings");
      const current = stored ? JSON.parse(stored) : [];
      const newLocalBooking = {
        ...bookingData,
        id: Math.random().toString(36).substr(2, 9),
        status: "confirmed",
        bookedAt: new Date().toISOString(),
      };
      localStorage.setItem("tipgo_bookings", JSON.stringify([newLocalBooking, ...current]));

      setIsBooking(false);
      setBookingRef(code);
      onBookingSuccess();
    }, 1500);
  };

  return (
    <div className="space-y-8">
      {/* Introduction */}
      <div className="bg-primary text-white p-8 rounded-3xl relative overflow-hidden shadow-xs">
        <div className="relative z-10 max-w-xl space-y-2">
          <span className="bg-accent text-slate-900 text-[10px] font-extrabold px-3 py-1 rounded-full uppercase tracking-wider">
            Adventure & Excursions
          </span>
          <h2 className="text-2xl md:text-3xl font-bold">Guided Tours & Local Experiences</h2>
          <p className="text-slate-200 text-xs md:text-sm leading-relaxed">
            Reserve certified multi-lingual guides, safari operators, and adventure excursions with real-time slot checking and pricing.
          </p>
        </div>
        <div className="absolute right-0 bottom-0 opacity-10 font-bold text-9xl pointer-events-none select-none">
          SL
        </div>
      </div>

      {/* Location Filter Bar */}
      <div className="flex flex-col space-y-2.5">
        <span className="text-xs font-bold text-slate-450 dark:text-slate-405 uppercase tracking-wider flex items-center gap-1">
          <svg className="w-3.5 h-3.5 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4a1 1 0 011-1h16a1 1 0 011 1v2.586a1 1 0 01-.293.707l-6.414 6.414a1 1 0 00-.293.707V17l-4 4v-6.586a1 1 0 00-.293-.707L3.293 7.293A1 1 0 013 6.586V4z" />
          </svg>
          {language === "si" ? "ස්ථානය අනුව පෙරහන් කරන්න" : language === "ta" ? "இடம் வாரியாக வடிகட்டவும்" : "Filter by Location"}
        </span>
        <div className="flex flex-wrap gap-2 pb-1.5 border-b border-border-custom">
          {activePlaces.map((place) => (
            <button
              key={place.id}
              onClick={() => setSelectedDestFilter(place.id)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-bold transition-all duration-200 flex items-center gap-1.5 cursor-pointer ${
                selectedDestFilter === place.id
                  ? "bg-primary text-white shadow-xs"
                  : "bg-slate-100 dark:bg-slate-800 text-slate-500 hover:bg-slate-200 dark:hover:bg-slate-700"
              }`}
            >
              {place.id !== "all" && (
                <svg className={`w-3 h-3 ${selectedDestFilter === place.id ? "text-white" : "text-slate-400"}`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                </svg>
              )}
              {place.label}
            </button>
          ))}
        </div>
      </div>

      {/* Grid of Tours */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {filteredTours.map((tour) => (
          <div
            key={tour.id}
            className="group bg-card-bg border border-border-custom rounded-2xl overflow-hidden shadow-xs hover:shadow-md transition-all duration-300 flex flex-col md:flex-row"
          >
            {/* Tour image */}
            <div className="md:w-2/5 h-48 md:h-auto relative">
              <img src={tour.image} alt={tour.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/50 md:from-transparent to-transparent" />
            </div>

            {/* Tour details */}
            <div className="md:w-3/5 p-6 flex flex-col justify-between space-y-4">
              <div className="space-y-1 flex flex-col">
                {tour.destinationId && (
                  <span className="inline-flex items-center gap-1 bg-primary/10 text-primary dark:text-emerald-450 text-[10px] font-bold px-2 py-0.5 rounded-md mb-1 w-fit">
                    <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                    </svg>
                    {getDestinationName(tour.destinationId)}
                  </span>
                )}
                <div className="flex justify-between items-start gap-2">
                  <h3 className="font-bold text-base leading-snug group-hover:text-primary transition-colors">
                    {tour.title}
                  </h3>
                </div>
                <div className="flex items-center gap-1.5 text-xs text-slate-400 flex-wrap">
                  <span className="flex items-center gap-1 text-amber-500 font-bold">
                    <svg className="w-3.5 h-3.5 fill-amber-400 text-amber-400 shrink-0" viewBox="0 0 20 20" fill="currentColor">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span>{tour.rating}</span>
                  </span>
                  <span>({tour.reviewsCount} reviews)</span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <svg className="w-3.5 h-3.5 text-slate-400 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
                    <span>{tour.duration}</span>
                  </span>
                </div>
                <p className="text-slate-600 dark:text-slate-400 text-xs leading-relaxed line-clamp-3">
                  {tour.description}
                </p>
              </div>

              <div className="flex justify-between items-center pt-2 border-t border-slate-100 dark:border-slate-800">
                <div>
                  <span className="text-[10px] text-slate-400 block font-bold uppercase">Price per person</span>
                  <span className="text-primary font-bold text-base">LKR {tour.pricePerPerson.toLocaleString()}</span>
                </div>
                <button
                  onClick={() => handleOpenBooking(tour)}
                  className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-4 py-2 rounded-xl transition-colors"
                >
                  Book Excursion
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Booking Form Modal */}
      {selectedTour && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-card-bg border border-border-custom rounded-2xl max-w-md w-full p-6 shadow-2xl relative">
            <button
              onClick={() => setSelectedTour(null)}
              className="absolute top-4 right-4 p-2 rounded-full text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>

            {!bookingRef ? (
              <form onSubmit={handleConfirmBooking} className="space-y-4">
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[10px] bg-slate-100 dark:bg-slate-800 px-2 py-0.5 rounded text-slate-500 font-bold">
                      STEP 1: DETAILS & BOOKING
                    </span>
                    {selectedTour.destinationId && (
                      <span className="inline-flex items-center gap-0.5 text-primary dark:text-emerald-450 text-[10px] font-bold">
                        <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        {getDestinationName(selectedTour.destinationId)}
                      </span>
                    )}
                  </div>
                  <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mt-2">
                    {selectedTour.title}
                  </h3>
                </div>

                <div className="space-y-3">
                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Select Date</label>
                    <input
                      type="date"
                      value={selectedDate}
                      onChange={(e) => setSelectedDate(e.target.value)}
                      required
                      min="2026-06-25"
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1">Available Timeslot</label>
                    <select
                      value={selectedTime}
                      onChange={(e) => setSelectedTime(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                    >
                      {selectedTour.availableTimes.map((time) => (
                        <option key={time} value={time}>
                          {time}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-slate-500 uppercase mb-1 flex justify-between">
                      <span>Travelers</span>
                      <span className="text-slate-400">LKR {selectedTour.pricePerPerson.toLocaleString()} per person</span>
                    </label>
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => setNumGuests(Math.max(1, numGuests - 1))}
                        className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-sm"
                      >
                        -
                      </button>
                      <span className="font-bold text-sm w-6 text-center">{numGuests}</span>
                      <button
                        type="button"
                        onClick={() => setNumGuests(numGuests + 1)}
                        className="w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-800 flex items-center justify-center font-bold text-sm"
                      >
                        +
                      </button>
                    </div>
                  </div>
                </div>
                {/* AI Smart Excursion Advisory */}
                <div className="bg-emerald-500/5 border border-emerald-500/10 rounded-xl p-3 space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold text-emerald-600 dark:text-emerald-450 uppercase tracking-wider flex items-center gap-1.5">
                      <svg className="w-3.5 h-3.5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
                      <span>AI Cost Breakdown &amp; Smart Tips</span>
                    </span>
                    <button
                      type="button"
                      onClick={handleFetchAdvisory}
                      disabled={loadingAdvisory}
                      className="text-[9px] bg-primary text-white px-2 py-0.5 rounded hover:bg-primary-hover transition-colors font-bold cursor-pointer"
                    >
                      {loadingAdvisory ? "Loading..." : advisoryText ? "Refresh Tips" : "Get Tips"}
                    </button>
                  </div>
                  {loadingAdvisory ? (
                    <div className="h-4 flex items-center justify-center">
                      <span className="w-1.5 h-1.5 bg-primary rounded-full animate-pulse" />
                    </div>
                  ) : advisoryText ? (
                    <div className="text-[10px] text-slate-600 dark:text-slate-350 whitespace-pre-line leading-relaxed pl-1 max-h-24 overflow-y-auto">
                      {advisoryText}
                    </div>
                  ) : (
                    <p className="text-[9px] text-slate-400 leading-relaxed pl-1">
                      Click to analyze the tour and get safety, clothing, and packing recommendations.
                    </p>
                  )}
                </div>

                <div className="bg-slate-50 dark:bg-slate-900/60 p-4 rounded-xl space-y-2 border border-border-custom">
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Base rate ({numGuests} guests)</span>
                    <span>LKR {selectedTour.pricePerPerson.toLocaleString()} × {numGuests}</span>
                  </div>
                  <div className="flex justify-between text-xs text-slate-500">
                    <span>Local booking levy</span>
                    <span>FREE</span>
                  </div>
                  <div className="border-t border-slate-200 dark:border-slate-800 pt-2 flex justify-between font-bold text-sm text-slate-800 dark:text-slate-200">
                    <span>Total Cost</span>
                    <span>LKR {(selectedTour.pricePerPerson * numGuests).toLocaleString()}</span>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isBooking}
                  className="w-full bg-primary hover:bg-primary-hover text-white font-bold text-xs py-3 rounded-lg transition-colors flex items-center justify-center gap-2"
                >
                  {isBooking ? (
                    <>
                      <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                      Checking Operator Slots...
                    </>
                  ) : (
                    "Confirm Booking"
                  )}
                </button>
              </form>
            ) : (
              <div className="text-center py-6 space-y-4">
                <div className="w-12 h-12 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto text-xl font-bold">
                  ✓
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-lg text-slate-800 dark:text-slate-200">Booking Confirmed!</h4>
                  <p className="text-xs text-slate-500 leading-relaxed">
                    Your excursion slots are locked. A verification receipt has been emailed to you (simulated) and logged in your profile.
                  </p>
                </div>
                <div className="bg-slate-100 dark:bg-slate-800 p-3 rounded-lg font-mono text-xs max-w-xs mx-auto border border-border-custom">
                  Code: <span className="font-bold text-primary">{bookingRef}</span>
                </div>
                <button
                  onClick={() => setSelectedTour(null)}
                  className="bg-primary hover:bg-primary-hover text-white text-xs font-bold px-6 py-2 rounded-xl transition-colors"
                >
                  Close & Done
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
