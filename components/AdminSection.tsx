"use client";

import React, { useState, useEffect } from "react";
import { useAuth } from "@/context/AuthContext";
import { Language, translations } from "@/utils/languages";
import { useNotification } from "@/context/NotificationContext";

interface AdminSectionProps {
  language: Language;
}

interface BookingUser {
  name: string;
  email: string;
  profilePicture?: string;
}

interface Booking {
  _id: string;
  id: string;
  user: BookingUser;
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

interface Destination {
  id: string;
  name: string;
  nameSi?: string;
  nameTa?: string;
  region: string;
  regionSi?: string;
  regionTa?: string;
  budget: string;
  category: string;
  image: string;
  description: string;
  descriptionSi?: string;
  descriptionTa?: string;
  highlights?: string[] | string;
  highlightsSi?: string[] | string;
  highlightsTa?: string[] | string;
  priceMin?: number;
  priceMax?: number;
  latitude?: number;
  longitude?: number;
}

interface ChatMessage {
  _id: string;
  id: string;
  author: string;
  role: string;
  avatar: string;
  message: string;
  timestamp: string;
  channel: string;
  replies: any[];
}

interface UserProfile {
  _id: string;
  id: string;
  name: string;
  email: string;
  role: "user" | "admin";
  profilePicture?: string;
  createdAt: string;
}

export default function AdminSection({ language }: AdminSectionProps) {
  const { user, token, logout } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  // Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "destinations" | "chat" | "users">("dashboard");
  
  // Data States
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [alertsCount, setAlertsCount] = useState(0);

  // Loading & Error States
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [destinationsLoading, setDestinationsLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Place Creation Form States
  const [destName, setDestName] = useState("");
  const [destNameSi, setDestNameSi] = useState("");
  const [destNameTa, setDestNameTa] = useState("");
  const [destRegion, setDestRegion] = useState("");
  const [destRegionSi, setDestRegionSi] = useState("");
  const [destRegionTa, setDestRegionTa] = useState("");
  const [destBudget, setDestBudget] = useState<"budget" | "midRange" | "luxury">("midRange");
  const [destCategory, setDestCategory] = useState<"historical" | "nature" | "beach" | "adventure">("historical");
  const [destDescription, setDestDescription] = useState("");
  const [destDescriptionSi, setDestDescriptionSi] = useState("");
  const [destDescriptionTa, setDestDescriptionTa] = useState("");
  const [destHighlights, setDestHighlights] = useState("");
  const [destHighlightsSi, setDestHighlightsSi] = useState("");
  const [destHighlightsTa, setDestHighlightsTa] = useState("");
  const [destPriceMin, setDestPriceMin] = useState<number>(0);
  const [destPriceMax, setDestPriceMax] = useState<number>(0);
  const [destLatitude, setDestLatitude] = useState<number>(7.8731);
  const [destLongitude, setDestLongitude] = useState<number>(80.7718);
  const [destImageBase64, setDestImageBase64] = useState("");
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [editingDest, setEditingDest] = useState<Destination | null>(null);

  useEffect(() => {
    if (token) {
      fetchBookings();
      fetchDestinations();
      fetchChatMessages();
      fetchUsersList();
      fetchAlertsCount();
    }
  }, [token]);

  const fetchBookings = async () => {
    setBookingsLoading(true);
    try {
      const res = await fetch("/api/bookings/admin", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setBookings(data);
      }
    } catch (err) {
      console.error("Error fetching bookings:", err);
    } finally {
      setBookingsLoading(false);
    }
  };

  const fetchDestinations = async () => {
    setDestinationsLoading(true);
    try {
      const res = await fetch("/api/destinations");
      if (res.ok) {
        const data = await res.json();
        setDestinations(data);
      }
    } catch (err) {
      console.error("Error fetching destinations:", err);
    } finally {
      setDestinationsLoading(false);
    }
  };

  const fetchChatMessages = async () => {
    setChatLoading(true);
    try {
      const res = await fetch("/api/chat");
      if (res.ok) {
        const data = await res.json();
        setChatMessages(data);
      }
    } catch (err) {
      console.error("Error fetching chat:", err);
    } finally {
      setChatLoading(false);
    }
  };

  const fetchUsersList = async () => {
    setUsersLoading(true);
    try {
      const res = await fetch("/api/auth/users", {
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        const data = await res.json();
        setUsersList(data);
      }
    } catch (err) {
      console.error("Error fetching users list:", err);
    } finally {
      setUsersLoading(false);
    }
  };

  const fetchAlertsCount = async () => {
    try {
      const res = await fetch("/api/alerts");
      if (res.ok) {
        const data = await res.json();
        setAlertsCount(data.length);
      }
    } catch (err) {
      console.error("Error fetching alerts:", err);
    }
  };

  // Image Upload handler for creating places
  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1500000) {
      showToast("Image is too large. Please select an image under 1.5MB.", "warning");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setDestImageBase64(reader.result as string);
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleStartEdit = (dest: Destination) => {
    setEditingDest(dest);
    setDestName(dest.name);
    setDestNameSi(dest.nameSi || dest.name);
    setDestNameTa(dest.nameTa || dest.name);
    setDestRegion(dest.region);
    setDestRegionSi(dest.regionSi || dest.region);
    setDestRegionTa(dest.regionTa || dest.region);
    setDestBudget(dest.budget as any);
    setDestCategory(dest.category as any);
    setDestDescription(dest.description);
    setDestDescriptionSi(dest.descriptionSi || dest.description);
    setDestDescriptionTa(dest.descriptionTa || dest.description);
    
    const getHighlightsStr = (h: any) => {
      if (Array.isArray(h)) return h.join(", ");
      return h || "";
    };
    setDestHighlights(getHighlightsStr(dest.highlights));
    setDestHighlightsSi(getHighlightsStr(dest.highlightsSi));
    setDestHighlightsTa(getHighlightsStr(dest.highlightsTa));
    
    setDestPriceMin(dest.priceMin || 0);
    setDestPriceMax(dest.priceMax || 0);
    setDestLatitude(dest.latitude || 7.8731);
    setDestLongitude(dest.longitude || 80.7718);
    setDestImageBase64(dest.image);
    setImagePreview(dest.image);
    
    window.scrollTo({ top: 0, behavior: "smooth" });
    showToast(`Editing place: ${dest.name}`, "info");
  };

  const handleCancelEdit = () => {
    setEditingDest(null);
    setDestName("");
    setDestNameSi("");
    setDestNameTa("");
    setDestRegion("");
    setDestRegionSi("");
    setDestRegionTa("");
    setDestBudget("midRange");
    setDestCategory("historical");
    setDestDescription("");
    setDestDescriptionSi("");
    setDestDescriptionTa("");
    setDestHighlights("");
    setDestHighlightsSi("");
    setDestHighlightsTa("");
    setDestPriceMin(0);
    setDestPriceMax(0);
    setDestLatitude(7.8731);
    setDestLongitude(80.7718);
    setDestImageBase64("");
    setImagePreview(null);
  };

  // Admin creating or updating a place
  const handleSubmitDestination = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!destImageBase64) {
      showToast("Please upload a destination image.", "warning");
      return;
    }

    setSubmitLoading(true);
    setError(null);
    setSuccessMsg(null);

    const payload = {
      name: destName,
      nameSi: destNameSi || destName,
      nameTa: destNameTa || destName,
      region: destRegion,
      regionSi: destRegionSi || destRegion,
      regionTa: destRegionTa || destRegion,
      budget: destBudget,
      category: destCategory,
      image: destImageBase64,
      description: destDescription,
      descriptionSi: destDescriptionSi || destDescription,
      descriptionTa: destDescriptionTa || destDescription,
      highlights: destHighlights,
      highlightsSi: destHighlightsSi || destHighlights,
      highlightsTa: destHighlightsTa || destHighlights,
      priceMin: destPriceMin,
      priceMax: destPriceMax,
      latitude: destLatitude,
      longitude: destLongitude
    };

    try {
      const url = editingDest ? `/api/destinations/${editingDest.id}` : "/api/destinations";
      const method = editingDest ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify(payload)
      });

      const data = await res.json();

      if (res.ok) {
        showToast(editingDest ? `Successfully updated place: ${data.name}` : `Successfully added place: ${data.name}`, "success");
        setSuccessMsg(editingDest ? `Updated place: ${data.name}` : `Added place: ${data.name}`);
        handleCancelEdit();
        fetchDestinations();
      } else {
        setError(data.error || "Failed to save destination.");
        showToast(data.error || "Failed to save destination.", "error");
      }
    } catch (err: any) {
      setError(err.message || "An unexpected error occurred.");
      showToast(err.message || "An unexpected error occurred.", "error");
    } finally {
      setSubmitLoading(false);
    }
  };

  // Admin deleting a place
  const handleDeleteDestination = async (destId: string) => {
    if (!confirm("Are you sure you want to delete this destination?")) return;
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/destinations/${destId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSuccessMsg("Destination deleted successfully.");
        fetchDestinations();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete destination.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete destination.");
    }
  };

  // Admin deleting a chat message (moderation)
  const handleDeleteChatMessage = async (msgId: string) => {
    if (!confirm("Are you sure you want to remove this message from community ask?")) return;
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/chat/${msgId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSuccessMsg("Chat message removed successfully.");
        fetchChatMessages();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete message.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete message.");
    }
  };

  // Admin editing user role
  const handleUserRoleChange = async (userId: string, newRole: "user" | "admin") => {
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ role: newRole })
      });

      if (res.ok) {
        setSuccessMsg("User role updated successfully.");
        fetchUsersList();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to update user role.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to update user role.");
    }
  };

  // Admin uploading profile picture for another user
  const handleUserPicChange = async (userId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 1500000) {
      showToast("Image is too large. Please select an image under 1.5MB.", "warning");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = async () => {
      const base64String = reader.result as string;
      setError(null);
      setSuccessMsg(null);

      try {
        const res = await fetch(`/api/auth/users/${userId}`, {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`
          },
          body: JSON.stringify({ profilePicture: base64String })
        });

        if (res.ok) {
          setSuccessMsg("User profile picture updated successfully.");
          fetchUsersList();
        } else {
          const data = await res.json();
          setError(data.error || "Failed to update user profile picture.");
        }
      } catch (err: any) {
        setError(err.message || "Failed to update user photo.");
      }
    };
    reader.readAsDataURL(file);
  };

  // Admin deleting a user
  const handleDeleteUser = async (userId: string) => {
    if (!confirm("Are you sure you want to delete this user account permanently?")) return;
    setError(null);
    setSuccessMsg(null);

    try {
      const res = await fetch(`/api/auth/users/${userId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });

      if (res.ok) {
        setSuccessMsg("User account deleted successfully.");
        fetchUsersList();
      } else {
        const data = await res.json();
        setError(data.error || "Failed to delete user account.");
      }
    } catch (err: any) {
      setError(err.message || "Failed to delete user.");
    }
  };

  // Helper: sum revenue
  const totalRevenue = bookings.reduce((sum, b) => sum + (b.totalCost || 0), 0);

  if (!user || user.role !== "admin") {
    return (
      <div className="bg-card-bg border border-border-custom rounded-2xl p-8 text-center max-w-md mx-auto space-y-4">
        <div className="w-16 h-16 rounded-full bg-red-50 dark:bg-red-950/20 flex items-center justify-center mx-auto text-red-550">
          <svg className="w-8 h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 15v2m0-6h.01M5.071 19h13.858c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div className="space-y-1">
          <h3 className="font-bold text-lg text-slate-800 dark:text-slate-200">Access Denied</h3>
          <p className="text-xs text-slate-500 max-w-xs mx-auto leading-relaxed">
            This portal is restricted to administrative staff only. Please log in with admin privileges.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Title */}
      <div className="border-b border-border-custom pb-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-black text-primary dark:text-slate-100 flex items-center gap-2.5">
            <svg className="w-7 h-7 text-primary" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
            </svg>
            <span>Admin Control Panel</span>
          </h2>
          <p className="text-slate-500 text-xs mt-1">Manage global system dashboard, moderate chat, edit users, and add destinations.</p>
        </div>

        {/* Navigation & Logout Controls */}
        <div className="flex items-center gap-3 shrink-0 self-start lg:self-center overflow-x-auto max-w-full pb-1 lg:pb-0">
          {/* Sub-tabs toggle */}
          <div className="flex bg-slate-100 dark:bg-slate-900 p-1.5 rounded-xl border border-border-custom shrink-0">
          <button
            onClick={() => { setActiveSubTab("dashboard"); setError(null); setSuccessMsg(null); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "dashboard"
                ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-border-custom"
                : "text-slate-655 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z" />
            </svg>
            <span>Dashboard</span>
          </button>
          <button
            onClick={() => { setActiveSubTab("destinations"); setError(null); setSuccessMsg(null); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "destinations"
                ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-border-custom"
                : "text-slate-655 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
            </svg>
            <span>Places Manager</span>
          </button>
          <button
            onClick={() => { setActiveSubTab("chat"); setError(null); setSuccessMsg(null); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "chat"
                ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-border-custom"
                : "text-slate-655 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 12h.01M12 12h.01M16 12h.01M21 12c0 4.418-4.03 8-9 8a9.863 9.863 0 01-4.255-.949L3 20l1.395-3.72C3.512 15.042 3 13.574 3 12c0-4.418 4.03-8 9-8s9 3.582 9 8z" />
            </svg>
            <span>Chat Moderator</span>
          </button>
          <button
            onClick={() => { setActiveSubTab("users"); setError(null); setSuccessMsg(null); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "users"
                ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-border-custom"
                : "text-slate-655 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
            </svg>
            <span>Users Manager</span>
          </button>
          </div>
          
          {/* Admin Quick Log Out */}
          <button
            onClick={logout}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs font-bold bg-red-500/10 hover:bg-red-500/15 text-red-600 dark:text-red-400 border border-red-500/20 transition-colors shrink-0"
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            <span>Log Out</span>
          </button>
        </div>
      </div>

      {/* Messages */}
      {error && (
        <div className="p-4 bg-red-50 dark:bg-red-950/20 text-red-700 dark:text-red-300 border border-red-200 dark:border-red-900/40 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
          <span>{error}</span>
        </div>
      )}
      {successMsg && (
        <div className="p-4 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-700 dark:text-emerald-300 border border-emerald-200 dark:border-emerald-900/40 rounded-xl text-xs font-semibold flex items-center gap-2 animate-fade-in">
          <svg className="w-4 h-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <span>{successMsg}</span>
        </div>
      )}

      {/* Dashboard View */}
      {activeSubTab === "dashboard" && (
        <div className="space-y-8">
          
          {/* Key Metrics grid */}
          <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
            <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Bookings</span>
              <span className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">{bookings.length}</span>
            </div>
            <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl flex flex-col justify-between col-span-2 sm:col-span-1 lg:col-span-2">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Total Revenue</span>
              <span className="text-xl md:text-2xl font-black text-primary mt-2">LKR {totalRevenue.toLocaleString()}</span>
            </div>
            <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Registered Users</span>
              <span className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">{usersList.length}</span>
            </div>
            <div className="bg-card-bg border border-border-custom p-4.5 rounded-2xl flex flex-col justify-between">
              <span className="text-[10px] font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">Destinations</span>
              <span className="text-xl md:text-2xl font-black text-slate-800 dark:text-slate-100 mt-2">{destinations.length}</span>
            </div>
          </div>

          {/* Bookings table */}
          <div className="bg-card-bg border border-border-custom rounded-2xl shadow-xs overflow-hidden">
            <div className="p-5 border-b border-border-custom flex items-center justify-between">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Recent Tour Bookings</h3>
              <button onClick={fetchBookings} className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
                <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
                </svg>
                <span>Refresh Logs</span>
              </button>
            </div>

            {bookingsLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span>Fetching bookings data...</span>
              </div>
            ) : bookings.length === 0 ? (
              <div className="py-20 text-center text-slate-500 text-xs">No bookings found in the database.</div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse min-w-[800px]">
                  <thead>
                    <tr className="bg-slate-50 dark:bg-slate-900 border-b border-border-custom text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                      <th className="py-4.5 px-6">Buyer Details</th>
                      <th className="py-4.5 px-6">Ref Code</th>
                      <th className="py-4.5 px-6">Tour Excursion</th>
                      <th className="py-4.5 px-6">Date & Time</th>
                      <th className="py-4.5 px-6 text-center">Guests</th>
                      <th className="py-4.5 px-6 text-right">Total Price</th>
                      <th className="py-4.5 px-6 text-center">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border-custom">
                    {bookings.map((booking) => (
                      <tr key={booking._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                        <td className="py-4.5 px-6">
                          <div className="flex items-center gap-3">
                            {booking.user?.profilePicture ? (
                              <img
                                src={booking.user.profilePicture}
                                alt={booking.user.name}
                                className="w-8 h-8 rounded-full object-cover border border-border-custom shrink-0"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-xs shrink-0">
                                {booking.user?.name?.charAt(0).toUpperCase() || "?"}
                              </div>
                            )}
                            <div>
                              <p className="font-bold text-slate-800 dark:text-slate-200">{booking.user?.name || "Guest User"}</p>
                              <p className="text-[10px] text-slate-400">{booking.user?.email || "No email info"}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4.5 px-6 font-mono text-[10px] text-slate-505 font-bold">{booking.bookingCode}</td>
                        <td className="py-4.5 px-6 font-semibold text-slate-800 dark:text-slate-100 max-w-[200px] truncate">{booking.tourTitle}</td>
                        <td className="py-4.5 px-6 text-slate-500">
                          <p>{booking.date}</p>
                          <p className="text-[10px] text-slate-400">{booking.time}</p>
                        </td>
                        <td className="py-4.5 px-6 text-center font-semibold text-slate-800 dark:text-slate-200">{booking.guests}</td>
                        <td className="py-4.5 px-6 text-right font-black text-primary font-mono">LKR {booking.totalCost?.toLocaleString()}</td>
                        <td className="py-4.5 px-6 text-center">
                          <span className={`inline-block font-bold text-[9px] px-2 py-0.5 rounded uppercase tracking-wider ${
                            booking.status === "confirmed" 
                              ? "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/30 dark:text-emerald-450"
                              : "bg-slate-100 text-slate-800 dark:bg-slate-900 dark:text-slate-400"
                          }`}>
                            {booking.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Places Manager View */}
      {activeSubTab === "destinations" && (
        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* Add/Edit place Form */}
          <div className="xl:col-span-1">
            <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-5">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-border-custom pb-2.5">
                {editingDest ? `Edit Place: ${editingDest.name}` : "Add New Place"}
              </h3>
              <form onSubmit={handleSubmitDestination} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Place Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Dambulla Cave Temple"
                    value={destName}
                    onChange={(e) => setDestName(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Region</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Cultural Triangle"
                    value={destRegion}
                    onChange={(e) => setDestRegion(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Budget</label>
                    <select
                      value={destBudget}
                      onChange={(e) => setDestBudget(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-2.5 text-xs focus:outline-hidden"
                    >
                      <option value="budget">Budget</option>
                      <option value="midRange">Mid-Range</option>
                      <option value="luxury">Luxury</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Category</label>
                    <select
                      value={destCategory}
                      onChange={(e) => setDestCategory(e.target.value as any)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-2.5 text-xs focus:outline-hidden"
                    >
                      <option value="historical">Historical</option>
                      <option value="nature">Nature</option>
                      <option value="beach">Beach</option>
                      <option value="adventure">Adventure</option>
                    </select>
                  </div>
                </div>

                {/* Price per Person inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price Min (LKR)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 1500"
                      value={destPriceMin}
                      onChange={(e) => setDestPriceMin(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Price Max (LKR)</label>
                    <input
                      type="number"
                      required
                      min="0"
                      placeholder="e.g. 5000"
                      value={destPriceMax}
                      onChange={(e) => setDestPriceMax(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Coordinates inputs */}
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Latitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      placeholder="e.g. 7.2906"
                      value={destLatitude}
                      onChange={(e) => setDestLatitude(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                    />
                  </div>
                  <div>
                    <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Longitude</label>
                    <input
                      type="number"
                      step="0.0001"
                      required
                      placeholder="e.g. 80.6337"
                      value={destLongitude}
                      onChange={(e) => setDestLongitude(Number(e.target.value))}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                    />
                  </div>
                </div>

                {/* Local Translations header & fields */}
                <div className="border-t border-border-custom pt-3.5 space-y-3">
                  <h4 className="text-[10px] font-extrabold text-primary dark:text-emerald-450 uppercase tracking-wider">Translations & Local Language</h4>
                  
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Sinhala Name</label>
                      <input
                        type="text"
                        placeholder="සිංහල නම"
                        value={destNameSi}
                        onChange={(e) => setDestNameSi(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Tamil Name</label>
                      <input
                        type="text"
                        placeholder="தமிழ் பெயர்"
                        value={destNameTa}
                        onChange={(e) => setDestNameTa(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Sinhala Region</label>
                      <input
                        type="text"
                        placeholder="සිංහල කලාපය"
                        value={destRegionSi}
                        onChange={(e) => setDestRegionSi(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div>
                      <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Tamil Region</label>
                      <input
                        type="text"
                        placeholder="தமிழ் பிராந்தியம்"
                        value={destRegionTa}
                        onChange={(e) => setDestRegionTa(e.target.value)}
                        className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Sinhala Description</label>
                    <textarea
                      rows={2}
                      placeholder="සිංහල විස්තරය..."
                      value={destDescriptionSi}
                      onChange={(e) => setDestDescriptionSi(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary resize-none"
                    />
                  </div>

                  <div>
                    <label className="block text-[9px] font-bold text-slate-400 uppercase mb-0.5">Tamil Description</label>
                    <textarea
                      rows={2}
                      placeholder="தமிழ் விளக்கம்..."
                      value={destDescriptionTa}
                      onChange={(e) => setDestDescriptionTa(e.target.value)}
                      className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-lg py-1.5 px-2.5 text-xs focus:outline-hidden focus:ring-1 focus:ring-primary resize-none"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Highlights (comma separated)</label>
                  <input
                    type="text"
                    placeholder="e.g. Cave Paintings, Golden Buddha"
                    value={destHighlights}
                    onChange={(e) => setDestHighlights(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                  />
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Image Photo</label>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageChange}
                    className="w-full text-xs file:mr-3 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-bold file:bg-primary/10 file:text-primary hover:file:bg-primary/15 cursor-pointer file:cursor-pointer"
                  />
                  {imagePreview && (
                    <div className="mt-2.5 relative rounded-lg overflow-hidden border border-border-custom h-28">
                      <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  )}
                </div>
                <div>
                  <label className="block text-[10px] font-bold text-slate-400 uppercase tracking-wider mb-1">Description (English)</label>
                  <textarea
                    required
                    rows={3}
                    placeholder="Provide details about the place..."
                    value={destDescription}
                    onChange={(e) => setDestDescription(e.target.value)}
                    className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden resize-none"
                  />
                </div>
                
                <div className="flex gap-2">
                  {editingDest && (
                    <button
                      type="button"
                      onClick={handleCancelEdit}
                      className="flex-1 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 font-bold py-2.5 rounded-xl transition-all text-xs"
                    >
                      Cancel
                    </button>
                  )}
                  <button
                    type="submit"
                    disabled={submitLoading}
                    className="flex-1 bg-primary hover:bg-primary-hover text-white font-bold py-2.5 rounded-xl transition-all shadow-xs text-xs flex items-center justify-center gap-1.5"
                  >
                    {submitLoading && (
                      <svg className="animate-spin h-3.5 w-3.5 text-white" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z" />
                      </svg>
                    )}
                    <span>{editingDest ? "Save Changes" : "Publish Place"}</span>
                  </button>
                </div>
              </form>
            </div>
          </div>

          {/* Destinations list */}
          <div className="xl:col-span-2 space-y-4">
            <div className="bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider border-b border-border-custom pb-2.5 mb-4">
                Existing Destinations ({destinations.length})
              </h3>
              {destinationsLoading ? (
                <div className="py-20 flex flex-col items-center justify-center gap-2 text-slate-500 text-xs">
                  <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <span>Loading destinations...</span>
                </div>
              ) : destinations.length === 0 ? (
                <div className="py-20 text-center text-slate-500 text-xs">No destinations found in database.</div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {destinations.map((dest) => (
                    <div key={dest.id} className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-3 flex gap-3 relative group">
                      <img src={dest.image} alt={dest.name} className="w-18 h-18 object-cover rounded-lg shrink-0 border border-border-custom" />
                      <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                        <div>
                          <h4 className="font-bold text-slate-850 dark:text-slate-100 text-xs truncate">{dest.name}</h4>
                          <p className="text-[10px] text-slate-400 truncate">{dest.region}</p>
                          <div className="flex gap-1.5 mt-1 flex-wrap">
                            <span className="bg-slate-200/60 dark:bg-slate-800 text-slate-600 dark:text-slate-450 text-[8px] font-bold px-1.5 py-0.5 rounded capitalize">{dest.category}</span>
                            <span className="bg-primary/5 dark:bg-emerald-950/20 text-primary dark:text-emerald-450 text-[8px] font-bold px-1.5 py-0.5 rounded capitalize">{dest.budget}</span>
                            {(dest.priceMin !== undefined && dest.priceMax !== undefined) && (
                              <span className="bg-amber-500/10 text-amber-600 dark:text-amber-400 text-[8px] font-bold px-1.5 py-0.5 rounded">
                                LKR {dest.priceMin?.toLocaleString()} - {dest.priceMax?.toLocaleString()}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 mt-2">
                          <button
                            onClick={() => handleStartEdit(dest)}
                            className="text-[10px] text-primary hover:text-primary-hover font-bold transition-colors flex items-center gap-1"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                            </svg>
                            <span>Edit</span>
                          </button>
                          <button
                            onClick={() => handleDeleteDestination(dest.id)}
                            className="text-[10px] text-red-500 hover:text-red-700 font-bold transition-colors flex items-center gap-1"
                          >
                            <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                            </svg>
                            <span>Remove</span>
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Chat Moderator View */}
      {activeSubTab === "chat" && (
        <div className="bg-card-bg border border-border-custom rounded-2xl shadow-xs overflow-hidden">
          <div className="p-5 border-b border-border-custom flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Community Chat Moderation</h3>
            <button onClick={fetchChatMessages} className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
              </svg>
              <span>Refresh Chats</span>
            </button>
          </div>

          {chatLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span>Loading messages...</span>
            </div>
          ) : chatMessages.length === 0 ? (
            <div className="py-20 text-center text-slate-500 text-xs">No chat messages found.</div>
          ) : (
            <div className="divide-y divide-border-custom">
              {chatMessages.map((msg) => (
                <div key={msg._id || msg.id} className="p-5 flex justify-between items-start gap-4 hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                  <div className="flex gap-3">
                    <div className="text-xl shrink-0 w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-850 flex items-center justify-center">
                      {msg.avatar || "🧗"}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">{msg.author}</span>
                        <span className="bg-slate-200/70 dark:bg-slate-800 text-slate-500 dark:text-slate-400 text-[8px] font-bold px-1.5 py-0.5 rounded capitalize">{msg.role}</span>
                        <span className="text-[10px] text-slate-400">• in #{msg.channel || "general"}</span>
                        <span className="text-[10px] text-slate-400">• {new Date(msg.timestamp).toLocaleString()}</span>
                      </div>
                      <p className="text-xs text-slate-600 dark:text-slate-350 leading-relaxed max-w-2xl">{msg.message}</p>
                      {msg.replies && msg.replies.length > 0 && (
                        <div className="mt-2.5 p-3 rounded-lg bg-slate-100/50 dark:bg-slate-950/30 border border-border-custom space-y-2">
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Replies ({msg.replies.length})</p>
                          {msg.replies.map((reply: any) => (
                            <div key={reply.id} className="text-xs space-y-0.5 border-l-2 border-primary/20 pl-2.5">
                              <p className="font-semibold text-slate-700 dark:text-slate-300">
                                {reply.author} <span className="text-[9px] text-slate-400 font-normal">({reply.role})</span>
                              </p>
                              <p className="text-slate-500 dark:text-slate-400">{reply.message}</p>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                  <button
                    onClick={() => handleDeleteChatMessage(msg._id || msg.id)}
                    className="text-red-500 hover:text-red-700 text-xs font-bold shrink-0 flex items-center gap-1.5 border border-red-500/10 hover:border-red-500/25 px-2.5 py-1.5 rounded-lg bg-red-500/5 hover:bg-red-500/10 transition-colors"
                  >
                    <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                    </svg>
                    <span>Remove Post</span>
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Users Manager View */}
      {activeSubTab === "users" && (
        <div className="bg-card-bg border border-border-custom rounded-2xl shadow-xs overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-border-custom flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Registered System Users</h3>
            <button onClick={fetchUsersList} className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
              </svg>
              <span>Refresh Users</span>
            </button>
          </div>

          {usersLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span>Loading users list...</span>
            </div>
          ) : usersList.length === 0 ? (
            <div className="py-20 text-center text-slate-500 text-xs">No registered users found.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[750px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-border-custom text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-4 px-6">Avatar</th>
                    <th className="py-4 px-6">Name / Email</th>
                    <th className="py-4 px-6">Role Permission</th>
                    <th className="py-4 px-6">Joined Date</th>
                    <th className="py-4 px-6 text-center">Upload Photo</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-custom">
                  {usersList.map((usr) => {
                    const isSelf = usr._id === user.id;
                    return (
                      <tr key={usr._id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                        <td className="py-4 px-6 shrink-0">
                          {usr.profilePicture ? (
                            <img
                              src={usr.profilePicture}
                              alt={usr.name}
                              className="w-9 h-9 rounded-full object-cover border border-border-custom shadow-xs"
                            />
                          ) : (
                            <div className="w-9 h-9 rounded-full bg-primary/10 text-primary flex items-center justify-center font-extrabold text-xs">
                              {usr.name.charAt(0).toUpperCase()}
                            </div>
                          )}
                        </td>
                        <td className="py-4 px-6">
                          <p className="font-bold text-slate-800 dark:text-slate-200">{usr.name} {isSelf && <span className="text-[9px] text-primary italic font-normal">(You)</span>}</p>
                          <p className="text-[10px] text-slate-400">{usr.email}</p>
                        </td>
                        <td className="py-4 px-6">
                          <select
                            value={usr.role}
                            disabled={isSelf}
                            onChange={(e) => handleUserRoleChange(usr._id, e.target.value as any)}
                            className="bg-slate-50 dark:bg-slate-900 border border-border-custom text-xs font-semibold rounded-lg px-2 py-1 focus:outline-hidden disabled:opacity-50"
                          >
                            <option value="user">User</option>
                            <option value="admin">Admin</option>
                          </select>
                        </td>
                        <td className="py-4 px-6 text-slate-400 text-[10px]">
                          {usr.createdAt ? new Date(usr.createdAt).toLocaleDateString() : "Pre-installed"}
                        </td>
                        <td className="py-4 px-6 text-center">
                          {/* File Uploader for this user's profile picture */}
                          <label className="inline-block bg-primary/10 hover:bg-primary/15 text-primary font-bold text-[10px] px-2.5 py-1.5 rounded-lg cursor-pointer transition-colors">
                            <span>Upload</span>
                            <input
                              type="file"
                              accept="image/*"
                              onChange={(e) => handleUserPicChange(usr._id, e)}
                              className="hidden"
                            />
                          </label>
                        </td>
                        <td className="py-4 px-6 text-center">
                          <button
                            disabled={isSelf}
                            onClick={() => handleDeleteUser(usr._id)}
                            className="text-red-500 hover:text-red-700 font-bold disabled:opacity-30 disabled:hover:text-red-500 transition-colors"
                          >
                            Delete User
                          </button>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
