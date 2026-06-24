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

  return (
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
      </div>

      {/* Right Columns: Bookings & Favorites */}
      <div className="lg:col-span-2 space-y-6">
        {/* Confirmed Bookings */}
        <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-100 mb-4 border-b border-border-custom pb-2 flex items-center justify-between">
            <span>{t.myBookings}</span>
            <span className="text-slate-400 text-xs font-normal">{bookings.length} confirmed</span>
          </h3>

          {bookings.length === 0 ? (
            <div className="text-center py-10 text-slate-500 text-xs">
              No excursions booked yet. Explore the &apos;Book Tours&apos; tab to book activities!
            </div>
          ) : (
            <div className="space-y-4">
              {bookings.map((booking) => (
                <div
                  key={booking.id}
                  className="p-4 rounded-xl border border-border-custom bg-slate-50 dark:bg-slate-900 flex justify-between items-center gap-4 text-xs"
                >
                  <div className="space-y-1">
                    <h4 className="font-bold text-sm text-slate-800 dark:text-slate-200">{booking.tourTitle}</h4>
                    <p className="text-slate-500">
                      📅 {booking.date} • ⏱️ {booking.time} • 👥 {booking.guests} travelers
                    </p>
                    <p className="text-[10px] text-slate-400">Booked on: {new Date(booking.bookedAt).toLocaleDateString()}</p>
                  </div>

                  <div className="text-right">
                    <span className="bg-emerald-100 text-emerald-800 dark:bg-emerald-950/20 dark:text-emerald-450 text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider block text-center mb-1">
                      {booking.status}
                    </span>
                    <span className="font-mono text-slate-400 text-[10px] block">REF: {booking.bookingCode}</span>
                    <span className="font-bold text-primary text-sm">LKR {booking.totalCost.toLocaleString()}</span>
                  </div>
                </div>
              ))}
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
      </div>
    </div>
  );
}
