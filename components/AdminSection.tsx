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
  user?: {
    name: string;
    profilePicture?: string;
    role?: string;
  };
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

  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  // Sub-tabs
  const [activeSubTab, setActiveSubTab] = useState<"dashboard" | "destinations" | "chat" | "users" | "alerts" | "reviews">("dashboard");
  
  // Data States
  const [bookings, setBookings] = useState<Booking[]>([]);
  const [destinations, setDestinations] = useState<Destination[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [usersList, setUsersList] = useState<UserProfile[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [reviewsList, setReviewsList] = useState<any[]>([]);

  // Loading & Error States
  const [bookingsLoading, setBookingsLoading] = useState(true);
  const [destinationsLoading, setDestinationsLoading] = useState(true);
  const [chatLoading, setChatLoading] = useState(true);
  const [usersLoading, setUsersLoading] = useState(true);
  const [alertsLoading, setAlertsLoading] = useState(true);
  const [reviewsLoading, setReviewsLoading] = useState(true);
  const [submitLoading, setSubmitLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Alerts Form States
  const [alertType, setAlertType] = useState<"weather" | "road" | "safety">("weather");
  const [alertDestId, setAlertDestId] = useState("all");
  const [alertTitle, setAlertTitle] = useState("");
  const [alertMessage, setAlertMessage] = useState("");
  const [alertSeverity, setAlertSeverity] = useState<"info" | "warning" | "danger">("warning");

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
      fetchAlerts();
      fetchReviews();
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

  const fetchAlerts = async () => {
    setAlertsLoading(true);
    try {
      const res = await fetch("/api/alerts");
      if (res.ok) {
        const data = await res.json();
        setAlerts(data);
      }
    } catch (err) {
      console.error("Error fetching alerts:", err);
    } finally {
      setAlertsLoading(false);
    }
  };

  const fetchReviews = async () => {
    setReviewsLoading(true);
    try {
      const res = await fetch("/api/reviews");
      if (res.ok) {
        const data = await res.json();
        setReviewsList(data);
      }
    } catch (err) {
      console.error("Error fetching reviews:", err);
    } finally {
      setReviewsLoading(false);
    }
  };

  const handlePublishAlert = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!alertTitle.trim() || !alertMessage.trim()) return;
    setSubmitLoading(true);
    try {
      const res = await fetch("/api/alerts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          destinationId: alertDestId,
          type: alertType,
          title: alertTitle,
          message: alertMessage,
          severity: alertSeverity
        })
      });

      if (res.ok) {
        const data = await res.json();
        setAlerts((prev) => [data, ...prev]);
        setAlertTitle("");
        setAlertMessage("");
        showToast("Travel alert published successfully!", "success");
      } else {
        showToast("Failed to publish travel alert.", "error");
      }
    } catch (err) {
      console.error("Error publishing alert:", err);
      showToast("Error connecting to server.", "error");
    } finally {
      setSubmitLoading(false);
    }
  };

  const handleDeleteAlert = async (alertId: string) => {
    try {
      const res = await fetch(`/api/alerts/${alertId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setAlerts((prev) => prev.filter((a) => (a._id || a.id) !== alertId));
        showToast("Travel alert terminated successfully.", "success");
      } else {
        showToast("Failed to delete alert.", "error");
      }
    } catch (err) {
      console.error("Error deleting alert:", err);
      showToast("Error connecting to server.", "error");
    }
  };

  const handleDeleteReview = async (reviewId: string) => {
    try {
      const res = await fetch(`/api/reviews/${reviewId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` }
      });
      if (res.ok) {
        setReviewsList((prev) => prev.filter((r) => (r._id || r.id) !== reviewId));
        showToast("Review moderated and deleted.", "success");
      } else {
        showToast("Failed to moderate review.", "error");
      }
    } catch (err) {
      console.error("Error deleting review:", err);
      showToast("Error connecting to server.", "error");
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
          <button
            onClick={() => { setActiveSubTab("alerts"); setError(null); setSuccessMsg(null); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "alerts"
                ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-border-custom"
                : "text-slate-655 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
            </svg>
            <span>Alerts Manager</span>
          </button>
          <button
            onClick={() => { setActiveSubTab("reviews"); setError(null); setSuccessMsg(null); }}
            className={`flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-bold transition-all whitespace-nowrap ${
              activeSubTab === "reviews"
                ? "bg-white dark:bg-slate-800 text-primary shadow-xs border border-border-custom"
                : "text-slate-655 hover:text-slate-900 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11.049 2.927c.3-.921 1.603-.921 1.902 0l1.519 4.674a1 1 0 00.95.69h4.907c.961 0 1.36 1.246.588 1.81l-3.974 2.89a1 1 0 00-.364 1.118l1.518 4.674c.3.922-.755 1.688-1.538 1.118l-3.976-2.89a1 1 0 00-1.176 0l-3.976 2.89c-.783.57-1.838-.197-1.538-1.118l1.518-4.674a1 1 0 00-.364-1.118L2.98 9.72c-.783-.57-.38-1.81.588-1.81h4.907a1 1 0 00.95-.69l1.519-4.674z" />
            </svg>
            <span>Reviews Moderator</span>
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

          {/* System Analytics Charts */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Chart 1: Revenue Trend */}
            <div className="bg-card-bg border border-border-custom p-6 rounded-2xl shadow-xs space-y-4">
              <h4 className="font-bold text-xs text-slate-500 uppercase tracking-wider">Monthly Bookings Revenue Trend</h4>
              <div className="h-60 flex items-end gap-2.5 pt-4 border-b border-l border-border-custom px-2 relative">
                {(() => {
                  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
                  const revenueByMonth = Array(12).fill(0);
                  bookings.forEach(b => {
                    if (b.bookedAt) {
                      const mIndex = new Date(b.bookedAt).getMonth();
                      revenueByMonth[mIndex] += b.totalCost;
                    }
                  });
                  const maxRevenue = Math.max(...revenueByMonth, 100000);
                  return months.map((m, idx) => {
                    const percent = (revenueByMonth[idx] / maxRevenue) * 100;
                    return (
                      <div key={idx} className="flex-1 flex flex-col items-center group relative h-full justify-end">
                        <div className="absolute bottom-full mb-1 opacity-0 group-hover:opacity-100 transition-opacity bg-slate-800 text-white text-[9px] font-mono px-2 py-0.5 rounded shadow-md pointer-events-none whitespace-nowrap z-10">
                          LKR {revenueByMonth[idx].toLocaleString()}
                        </div>
                        <div 
                          className="w-full bg-primary/80 group-hover:bg-primary rounded-t-sm transition-all duration-300"
                          style={{ height: `${percent}%`, minHeight: revenueByMonth[idx] > 0 ? "4px" : "0" }}
                        />
                        <span className="text-[9px] text-slate-400 mt-2 font-bold select-none">{m}</span>
                      </div>
                    );
                  });
                })()}
              </div>
            </div>

            {/* Chart 2: Popular Excursions */}
            <div className="bg-card-bg border border-border-custom p-6 rounded-2xl shadow-xs space-y-4">
              <h4 className="font-bold text-xs text-slate-550 uppercase tracking-wider">Top Excursions by Travelers Joined</h4>
              <div className="space-y-3.5 pt-2">
                {(() => {
                  const tourCounts: Record<string, number> = {};
                  bookings.forEach(b => {
                    tourCounts[b.tourTitle] = (tourCounts[b.tourTitle] || 0) + b.guests;
                  });
                  const tourPop = Object.entries(tourCounts)
                    .map(([title, count]) => ({ title, count }))
                    .sort((a, b) => b.count - a.count)
                    .slice(0, 5);
                  const maxGuests = Math.max(...tourPop.map(t => t.count), 1);
                  return tourPop.length === 0 ? (
                    <p className="text-xs text-slate-400 text-center py-10">No excursion bookings logged yet.</p>
                  ) : (
                    tourPop.map((t, idx) => {
                      const widthPercent = (t.count / maxGuests) * 100;
                      return (
                        <div key={idx} className="space-y-1.5">
                          <div className="flex justify-between text-[11px] font-bold text-slate-700 dark:text-slate-350">
                            <span className="truncate max-w-[200px] sm:max-w-[280px]">{t.title}</span>
                            <span className="font-mono text-primary">{t.count} travelers</span>
                          </div>
                          <div className="h-2 bg-slate-100 dark:bg-slate-800 rounded-full overflow-hidden">
                            <div 
                              className="bg-accent h-full rounded-full transition-all duration-300"
                              style={{ width: `${widthPercent}%` }}
                            />
                          </div>
                        </div>
                      );
                    })
                  );
                })()}
              </div>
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
                    <div className="text-xl shrink-0 w-8 h-8 rounded-lg bg-slate-100 dark:bg-slate-850 flex items-center justify-center overflow-hidden">
                      {msg.user?.profilePicture ? (
                        <img src={msg.user.profilePicture} alt={msg.user.name} className="w-full h-full object-cover rounded-lg" />
                      ) : msg.avatar && msg.avatar !== "🧗" && !msg.avatar.startsWith("eyJ") ? (
                        <span>{msg.avatar}</span>
                      ) : (
                        <svg className="w-4 h-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
                        </svg>
                      )}
                    </div>
                    <div className="space-y-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-bold text-xs text-slate-800 dark:text-slate-200">
                          {msg.user?.name || msg.author || "Unknown User"}
                        </span>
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
                                {reply.user?.name || reply.author || "Unknown User"} <span className="text-[9px] text-slate-400 font-normal">({reply.role})</span>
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

      {/* Alerts Manager View */}
      {activeSubTab === "alerts" && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 animate-fade-in text-xs">
          {/* Left: Publish Alert Form */}
          <div className="lg:col-span-1 bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4 h-fit">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Publish New Travel Alert</h3>
            <form onSubmit={handlePublishAlert} className="space-y-3.5">
              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Alert Category</label>
                <select
                  value={alertType}
                  onChange={(e) => setAlertType(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                >
                  <option value="weather">Weather Advisory</option>
                  <option value="road">Road Disruption / Train Delay</option>
                  <option value="safety">Safety Warning</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Target Location</label>
                <select
                  value={alertDestId}
                  onChange={(e) => setAlertDestId(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                >
                  <option value="all">Global (All Sri Lanka)</option>
                  {destinations.map(d => (
                    <option key={d.id} value={d.id}>{d.name}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Severity Level</label>
                <select
                  value={alertSeverity}
                  onChange={(e) => setAlertSeverity(e.target.value as any)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                >
                  <option value="info">Info (Blue Notice)</option>
                  <option value="warning">Warning (Yellow Advisory)</option>
                  <option value="danger">Danger (Red Critical Warning)</option>
                </select>
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Alert Title</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. Flood Warning, Highway landslide..."
                  value={alertTitle}
                  onChange={(e) => setAlertTitle(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">Advisory Message</label>
                <textarea
                  rows={4}
                  required
                  placeholder="Provide precise details and recommendations for travelers..."
                  value={alertMessage}
                  onChange={(e) => setAlertMessage(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2 px-3 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
              </div>

              <button
                type="submit"
                disabled={submitLoading}
                className="w-full bg-primary hover:bg-primary-hover text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-xs cursor-pointer disabled:opacity-50"
              >
                {submitLoading ? "Publishing..." : "Broadcast Travel Alert"}
              </button>
            </form>
          </div>

          {/* Right: Active Alerts list */}
          <div className="lg:col-span-2 bg-card-bg border border-border-custom rounded-2xl p-6 shadow-xs space-y-4">
            <div className="flex items-center justify-between border-b border-border-custom pb-2">
              <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Active Broadcast Alerts</h3>
              <button onClick={fetchAlerts} className="text-xs text-primary font-bold hover:underline">
                Refresh Alerts
              </button>
            </div>

            {alertsLoading ? (
              <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
                <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <span>Loading active alerts...</span>
              </div>
            ) : alerts.length === 0 ? (
              <div className="py-20 text-center text-slate-500 text-xs">No active travel alerts broadcasted.</div>
            ) : (
              <div className="space-y-4">
                {alerts.map((al) => {
                  let alertColor = "bg-blue-50 text-blue-800 border-blue-200 dark:bg-blue-950/20 dark:text-blue-450 dark:border-blue-900/50";
                  if (al.severity === "danger") {
                    alertColor = "bg-red-50 text-red-800 border-red-200 dark:bg-red-950/20 dark:text-red-450 dark:border-red-900/50";
                  } else if (al.severity === "warning") {
                    alertColor = "bg-amber-50 text-amber-800 border-amber-200 dark:bg-amber-950/20 dark:text-amber-450 dark:border-amber-900/50";
                  }

                  return (
                    <div key={al._id || al.id} className={`p-4 rounded-xl border flex flex-col sm:flex-row justify-between gap-3 text-xs ${alertColor}`}>
                      <div className="space-y-1">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-black uppercase text-[9px] tracking-wider bg-white/60 dark:bg-black/30 px-1.5 py-0.5 rounded">
                            {al.type}
                          </span>
                          <span className="font-bold">Location: {al.destinationId === "all" ? "All Sri Lanka" : al.destinationId}</span>
                          <span className="text-[10px] opacity-75">{al.date}</span>
                        </div>
                        <h4 className="font-extrabold text-sm">{al.title}</h4>
                        <p className="opacity-90 leading-relaxed">{al.message}</p>
                      </div>
                      <button
                        onClick={() => handleDeleteAlert(al._id || al.id)}
                        className="text-red-600 dark:text-red-400 hover:underline font-bold self-start sm:self-center shrink-0"
                      >
                        Terminate
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Reviews Moderator View */}
      {activeSubTab === "reviews" && (
        <div className="bg-card-bg border border-border-custom rounded-2xl shadow-xs overflow-hidden animate-fade-in">
          <div className="p-5 border-b border-border-custom flex items-center justify-between">
            <h3 className="font-bold text-sm text-slate-800 dark:text-slate-200 uppercase tracking-wider">Traveler Reviews Moderation</h3>
            <button onClick={fetchReviews} className="text-xs text-primary font-bold hover:underline flex items-center gap-1">
              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M4 4v5h.582m15.356 2A8.001 8.001 0 1121.21 7.89H18" />
              </svg>
              <span>Refresh Reviews</span>
            </button>
          </div>

          {reviewsLoading ? (
            <div className="py-20 flex flex-col items-center justify-center gap-3 text-slate-500 text-xs">
              <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
              <span>Loading traveler reviews...</span>
            </div>
          ) : reviewsList.length === 0 ? (
            <div className="py-20 text-center text-slate-500 text-xs">No traveler reviews found in the database.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse min-w-[700px]">
                <thead>
                  <tr className="bg-slate-50 dark:bg-slate-900 border-b border-border-custom text-slate-500 font-bold uppercase tracking-wider text-[10px]">
                    <th className="py-4 px-6">Destination</th>
                    <th className="py-4 px-6">Author</th>
                    <th className="py-4 px-6">Rating</th>
                    <th className="py-4 px-6">Comment</th>
                    <th className="py-4 px-6">Date</th>
                    <th className="py-4 px-6 text-center">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-custom">
                  {reviewsList.map((rev) => (
                    <tr key={rev._id || rev.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/30 transition-colors">
                      <td className="py-4 px-6 font-bold text-slate-800 dark:text-slate-200 capitalize">{rev.destinationId}</td>
                      <td className="py-4 px-6">
                        <p className="font-bold text-slate-700 dark:text-slate-350">{rev.author}</p>
                        {rev.verified && (
                          <span className="text-[8px] bg-emerald-100 text-emerald-800 px-1 rounded uppercase tracking-wider font-extrabold">
                            Verified
                          </span>
                        )}
                      </td>
                      <td className="py-4 px-6 text-amber-500 font-bold text-sm">{"★".repeat(rev.rating)}{"☆".repeat(5 - rev.rating)}</td>
                      <td className="py-4 px-6 text-slate-655 dark:text-slate-400 max-w-xs truncate" title={rev.comment}>{rev.comment}</td>
                      <td className="py-4 px-6 text-slate-400 text-[10px]">{rev.date}</td>
                      <td className="py-4 px-6 text-center">
                        <button
                          onClick={() => handleDeleteReview(rev._id || rev.id)}
                          className="text-red-500 hover:text-red-750 font-bold hover:underline transition-colors cursor-pointer"
                        >
                          Remove Review
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

    </div>
  );
}
