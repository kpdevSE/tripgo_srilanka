"use client";

import React, { useState, useEffect, useRef } from "react";
import { Language, translations } from "@/utils/languages";
import { useAuth } from "@/context/AuthContext";
import { useNotification } from "@/context/NotificationContext";
import { TravelAlert } from "@/utils/mockData";

interface WeatherMapSectionProps {
  language: Language;
  alerts?: TravelAlert[];
}

interface WeatherLocation {
  id: string;
  name: string;
  lat: number;
  lon: number;
  temp: number;
  condition: string;
  humidity: number;
  windSpeed: number;
  windDir: string;
  pressure: number;
  uvIndex: number;
  forecast: Array<{ day: string; temp: number; condition: string }>;
}

const initialLocations: WeatherLocation[] = [
  {
    id: "colombo",
    name: "Colombo",
    lat: 6.9271,
    lon: 79.8612,
    temp: 31,
    condition: "Heavy Rain & Storm",
    humidity: 82,
    windSpeed: 14,
    windDir: "SW",
    pressure: 1008,
    uvIndex: 4,
    forecast: [
      { day: "Thu", temp: 30, condition: "Heavy Rain" },
      { day: "Fri", temp: 31, condition: "Thunderstorms" },
      { day: "Sat", temp: 31, condition: "Partly Cloudy" },
      { day: "Sun", temp: 32, condition: "Partly Cloudy" },
      { day: "Mon", temp: 31, condition: "Sunny Intervals" },
    ]
  },
  {
    id: "kandy",
    name: "Kandy",
    lat: 7.2906,
    lon: 80.6337,
    temp: 26,
    condition: "Misty Showers",
    humidity: 88,
    windSpeed: 8,
    windDir: "W",
    pressure: 1010,
    uvIndex: 3,
    forecast: [
      { day: "Thu", temp: 25, condition: "Rain" },
      { day: "Fri", temp: 26, condition: "Heavy Rain" },
      { day: "Sat", temp: 27, condition: "Cloudy" },
      { day: "Sun", temp: 28, condition: "Partly Cloudy" },
      { day: "Mon", temp: 27, condition: "Sunny Intervals" },
    ]
  },
  {
    id: "galle",
    name: "Galle",
    lat: 6.0535,
    lon: 80.2210,
    temp: 29,
    condition: "Coastal Showers",
    humidity: 85,
    windSpeed: 18,
    windDir: "SW",
    pressure: 1009,
    uvIndex: 5,
    forecast: [
      { day: "Thu", temp: 28, condition: "Heavy Rain" },
      { day: "Fri", temp: 29, condition: "Rain Showers" },
      { day: "Sat", temp: 30, condition: "Partly Cloudy" },
      { day: "Sun", temp: 31, condition: "Sunny" },
      { day: "Mon", temp: 30, condition: "Sunny" },
    ]
  },
  {
    id: "ella",
    name: "Ella",
    lat: 6.8667,
    lon: 81.0466,
    temp: 21,
    condition: "Cool Mountain Mist",
    humidity: 75,
    windSpeed: 10,
    windDir: "NE",
    pressure: 1012,
    uvIndex: 6,
    forecast: [
      { day: "Thu", temp: 20, condition: "Mist & Rain" },
      { day: "Fri", temp: 21, condition: "Mist & Sun" },
      { day: "Sat", temp: 22, condition: "Sunny & Cool" },
      { day: "Sun", temp: 23, condition: "Sunny" },
      { day: "Mon", temp: 22, condition: "Sunny" },
    ]
  },
  {
    id: "sigiriya",
    name: "Sigiriya",
    lat: 7.9570,
    lon: 80.7603,
    temp: 34,
    condition: "Sunny & Dry",
    humidity: 58,
    windSpeed: 12,
    windDir: "E",
    pressure: 1011,
    uvIndex: 9,
    forecast: [
      { day: "Thu", temp: 34, condition: "Sunny" },
      { day: "Fri", temp: 35, condition: "Sunny" },
      { day: "Sat", temp: 34, condition: "Partly Cloudy" },
      { day: "Sun", temp: 33, condition: "Partly Cloudy" },
      { day: "Mon", temp: 34, condition: "Sunny" },
    ]
  },
  {
    id: "yala",
    name: "Yala",
    lat: 6.3694,
    lon: 81.5208,
    temp: 33,
    condition: "Hot & Breezy",
    humidity: 60,
    windSpeed: 22,
    windDir: "S",
    pressure: 1009,
    uvIndex: 8,
    forecast: [
      { day: "Thu", temp: 32, condition: "Sunny" },
      { day: "Fri", temp: 33, condition: "Sunny" },
      { day: "Sat", temp: 33, condition: "Breezy & Sun" },
      { day: "Sun", temp: 34, condition: "Sunny" },
      { day: "Mon", temp: 33, condition: "Sunny" },
    ]
  },
  {
    id: "nuwaraeliya",
    name: "Nuwara Eliya",
    lat: 6.9497,
    lon: 80.7891,
    temp: 15,
    condition: "Chilly Fog",
    humidity: 90,
    windSpeed: 14,
    windDir: "W",
    pressure: 1014,
    uvIndex: 4,
    forecast: [
      { day: "Thu", temp: 14, condition: "Fog & Rain" },
      { day: "Fri", temp: 15, condition: "Light Drizzle" },
      { day: "Sat", temp: 16, condition: "Overcast" },
      { day: "Sun", temp: 17, condition: "Partly Sunny" },
      { day: "Mon", temp: 16, condition: "Sunny Intervals" },
    ]
  },
  {
    id: "jaffna",
    name: "Jaffna",
    lat: 9.6615,
    lon: 80.0255,
    temp: 35,
    condition: "Sunny & Clear Sky",
    humidity: 50,
    windSpeed: 20,
    windDir: "SW",
    pressure: 1007,
    uvIndex: 10,
    forecast: [
      { day: "Thu", temp: 35, condition: "Sunny" },
      { day: "Fri", temp: 36, condition: "Sunny" },
      { day: "Sat", temp: 35, condition: "Sunny" },
      { day: "Sun", temp: 34, condition: "Sunny" },
      { day: "Mon", temp: 35, condition: "Sunny" },
    ]
  }
];

export default function WeatherMapSection({ language, alerts = [] }: WeatherMapSectionProps) {
  const { token } = useAuth();
  const { showToast } = useNotification();
  const t = translations[language];

  const [locations, setLocations] = useState<WeatherLocation[]>(initialLocations);
  const [selectedLoc, setSelectedLoc] = useState<WeatherLocation>(initialLocations[0]);
  const [searchQuery, setSearchQuery] = useState("");
  const [leafletLoaded, setLeafletLoaded] = useState(false);
  const [searchError, setSearchError] = useState("");

  const [advisoryText, setAdvisoryText] = useState("");
  const [loadingAdvisory, setLoadingAdvisory] = useState(false);

  // GDACS Disasters state & methods
  interface GDACSDisaster {
    id: string;
    eventtype: string;
    typeLabel: string;
    name: string;
    description: string;
    alertlevel: string;
    country: string;
    fromdate: string;
    severity: string;
    coordinates: [number, number];
  }

  const [disasters, setDisasters] = useState<GDACSDisaster[]>([]);
  const [loadingDisasters, setLoadingDisasters] = useState(false);
  const [disasterError, setDisasterError] = useState("");
  const [analyzingDisasterId, setAnalyzingDisasterId] = useState<string | null>(null);
  const [disasterAdvisories, setDisasterAdvisories] = useState<Record<string, string>>({});

  const mapWeatherCodeToCondition = (code: number): string => {
    if (code === 0) return "Sunny & Clear";
    if (code >= 1 && code <= 3) return "Partly Cloudy";
    if (code === 45 || code === 48) return "Misty Fog";
    if (code >= 51 && code <= 55) return "Light Drizzle";
    if (code >= 61 && code <= 65) return "Heavy Rain";
    if (code >= 80 && code <= 82) return "Rain Showers";
    if (code >= 95 && code <= 99) return "Thunderstorms";
    return "Partly Cloudy";
  };

  const getWindDirection = (degree: number): string => {
    if (degree >= 337.5 || degree < 22.5) return "N";
    if (degree >= 22.5 && degree < 67.5) return "NE";
    if (degree >= 67.5 && degree < 112.5) return "E";
    if (degree >= 112.5 && degree < 157.5) return "SE";
    if (degree >= 157.5 && degree < 202.5) return "S";
    if (degree >= 202.5 && degree < 247.5) return "SW";
    if (degree >= 247.5 && degree < 292.5) return "W";
    if (degree >= 292.5 && degree < 337.5) return "NW";
    return "N";
  };

  const fetchDisasters = async () => {
    setLoadingDisasters(true);
    setDisasterError("");
    try {
      const res = await fetch("/api/alerts/gdacs");
      if (res.ok) {
        const data = await res.json();
        setDisasters(data);
      } else {
        setDisasterError("Failed to load real-time disasters.");
      }
    } catch (err) {
      console.error(err);
      setDisasterError("Error fetching disaster data.");
    } finally {
      setLoadingDisasters(false);
    }
  };

  const handlePlotDisaster = (disaster: GDACSDisaster) => {
    if (!leafletLoaded || !mapRef.current) {
      showToast("Map is not loaded yet.", "error");
      return;
    }
    const L = (window as any).L;
    const map = mapRef.current;
    const [lon, lat] = disaster.coordinates;

    if (typeof lat !== "number" || typeof lon !== "number" || isNaN(lat) || isNaN(lon)) {
      showToast("Invalid coordinates for this disaster.", "error");
      return;
    }

    map.setView([lat, lon], 7, { animate: true, duration: 1.5 });

    const markerColor = disaster.alertlevel === "Red" ? "#ef4444" : disaster.alertlevel === "Orange" ? "#f59e0b" : "#10b981";

    const popupContent = `
      <div style="font-family: sans-serif; font-size: 11px; padding: 2px; min-width: 160px; max-width: 220px; line-height: 1.4;">
        <h4 style="margin: 0 0 2px 0; color: #ef4444; font-weight: 800; font-size: 12px;">[DISASTER] ${disaster.name}</h4>
        <p style="margin: 0; color: #475569; font-weight: 700;">Location: ${disaster.country}</p>
        <p style="margin: 4px 0 0 0; font-size: 10px; color: #64748b;">${disaster.severity}</p>
      </div>
    `;

    const disasterIcon = L.divIcon({
      html: `
        <div style="position: relative; width: 40px; height: 40px; display: flex; align-items: center; justify-content: center;">
          <div style="position: absolute; width: 32px; height: 32px; border-radius: 50%; background-color: ${markerColor}; opacity: 0.3; animation: ping-glow 1.5s ease-in-out infinite;"></div>
          <div style="position: relative; width: 16px; height: 16px; border-radius: 50%; background-color: ${markerColor}; border: 2.5px solid #ffffff; box-shadow: 0 2px 5px rgba(0,0,0,0.45);"></div>
        </div>
      `,
      className: "custom-disaster-marker",
      iconSize: [40, 40],
      iconAnchor: [20, 20],
      popupAnchor: [0, -12]
    });

    const tempMarker = L.marker([lat, lon], { icon: disasterIcon }).addTo(map);
    tempMarker.bindPopup(popupContent).openPopup();

    setTimeout(() => {
      tempMarker.remove();
    }, 15000);

    showToast(`Centering map on: ${disaster.name}`, "info");
  };

  const handleAnalyzeDisaster = async (disaster: GDACSDisaster) => {
    setAnalyzingDisasterId(disaster.id);
    try {
      const prompt = `You are the TipGo Sri Lanka Travel Safety Assistant. Analyze the following disaster:
- Event Type: ${disaster.typeLabel}
- Event Name: ${disaster.name}
- Country/Location: ${disaster.country}
- Start Date: ${disaster.fromdate}
- Severity: ${disaster.severity}

Please provide a concise, exactly two-sentence safety advisory. Specifically focus on potential South Asian and Sri Lankan travel impacts (e.g., if there is no impact, clearly state that it is safe to travel to Sri Lanka, but list general precautions). Keep any prices or costs strictly in LKR. Do not use raw single quotes (use &apos; or double quotes).`;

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
        setDisasterAdvisories((prev) => ({
          ...prev,
          [disaster.id]: data.response
        }));
        showToast("Travel impact analyzed successfully!", "success");
      } else {
        showToast("Failed to analyze travel impact.", "error");
      }
    } catch (err) {
      console.error(err);
      showToast("Error analyzing travel impact.", "error");
    } finally {
      setAnalyzingDisasterId(null);
    }
  };

  // Fetch real-time weather on mount for all initial locations
  useEffect(() => {
    const fetchAllWeather = async () => {
      try {
        const updatedLocations = await Promise.all(
          initialLocations.map(async (loc) => {
            const url = `https://api.open-meteo.com/v1/forecast?latitude=${loc.lat}&longitude=${loc.lon}&current=temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,wind_direction_10m,surface_pressure&daily=weather_code,temperature_2m_max,uv_index_max&timezone=auto`;
            const res = await fetch(url);
            if (res.ok) {
              const data = await res.json();
              const current = data.current;
              const daily = data.daily;

              const currentTemp = Math.round(current.temperature_2m);
              const currentCondition = mapWeatherCodeToCondition(current.weather_code);
              const humidity = current.relative_humidity_2m;
              const windSpeed = Math.round(current.wind_speed_10m);
              const windDir = getWindDirection(current.wind_direction_10m);
              const pressure = Math.round(current.surface_pressure);
              const uvIndex = daily && daily.uv_index_max ? Math.round(daily.uv_index_max[0]) : 4;

              const weekdays = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
              const forecast = (daily.time || []).slice(1, 6).map((timeStr: string, idx: number) => {
                const date = new Date(timeStr);
                const dayName = weekdays[date.getDay()];
                const temp = Math.round(daily.temperature_2m_max[idx + 1]);
                const code = daily.weather_code[idx + 1];
                return {
                  day: dayName,
                  temp,
                  condition: mapWeatherCodeToCondition(code)
                };
              });

              return {
                ...loc,
                temp: currentTemp,
                condition: currentCondition,
                humidity,
                windSpeed,
                windDir,
                pressure,
                uvIndex,
                forecast: forecast.length > 0 ? forecast : loc.forecast
              };
            }
            return loc;
          })
        );
        setLocations(updatedLocations);

        // Update selected location with new data
        const updatedSelected = updatedLocations.find((l) => l.id === selectedLoc.id);
        if (updatedSelected) {
          setSelectedLoc(updatedSelected);
        }
      } catch (err) {
        console.error("Failed to fetch real weather data:", err);
      }
    };

    fetchAllWeather();
    fetchDisasters();
  }, []);

  // Weather-Based Packing Checklist states
  interface PackingItem {
    category: string;
    item: string;
    reason: string;
    checked: boolean;
  }
  const [packingList, setPackingList] = useState<PackingItem[] | null>(null);
  const [loadingPacking, setLoadingPacking] = useState(false);

  useEffect(() => {
    setAdvisoryText("");
    setPackingList(null);
  }, [selectedLoc]);

  const handleGeneratePackingList = async () => {
    if (!selectedLoc) return;
    setLoadingPacking(true);
    try {
      console.log("[FRONTEND WEATHER ADVISORY AI] Requesting packing list for:", selectedLoc.name);
      
      const res = await fetch("/api/ai/packinglist", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {})
        },
        body: JSON.stringify({
          location: selectedLoc.name,
          forecast: selectedLoc.forecast.map((f) => `${f.day}: ${f.temp}°C (${f.condition})`)
        })
      });

      if (res.ok) {
        const data = await res.json();
        console.log("[FRONTEND WEATHER ADVISORY AI] Packing list response:", data);
        if (Array.isArray(data.checklist)) {
          const items = data.checklist.map((c: any) => ({
            ...c,
            checked: false
          }));
          setPackingList(items);
          showToast("Weather-aware packing checklist generated!", "success");
        } else {
          showToast("AI response did not contain a valid packing list.", "error");
        }
      } else {
        console.error("[FRONTEND WEATHER ADVISORY AI] Server error status code:", res.status);
        showToast("Failed to fetch packing list from server.", "error");
      }
    } catch (err) {
      console.error("[FRONTEND WEATHER ADVISORY AI] Error generating packing list:", err);
      showToast("Error generating packing list.", "error");
    } finally {
      setLoadingPacking(false);
    }
  };

  const handleTogglePackingItem = (index: number) => {
    if (!packingList) return;
    const updated = [...packingList];
    updated[index].checked = !updated[index].checked;
    setPackingList(updated);
  };

  const handleFetchAdvisory = async () => {
    if (!selectedLoc) return;
    setLoadingAdvisory(true);
    try {
      const forecastStr = selectedLoc.forecast
        .map((f) => `${f.day}: ${f.temp}°C (${f.condition})`)
        .join(", ");
      const prompt = `Based on the following current weather details for ${selectedLoc.name}:
- Temperature: ${selectedLoc.temp}°C
- Humidity: ${selectedLoc.humidity}%
- Wind: ${selectedLoc.windSpeed} km/h (${selectedLoc.windDir})
- Weather Condition: ${selectedLoc.condition}
- 5-Day Forecast: ${forecastStr}

Please provide a short, exactly 2-sentence weather safety & travel advisory. Include helpful clothing tips, travel safety advice, or regional monsoon tips appropriate for these conditions. If you mention any prices or charges, format them in LKR. Keep it extremely concise and helpful.`;

      console.log("[FRONTEND WEATHER ADVISORY AI] Request Prompt:", prompt);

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
        console.log("[FRONTEND WEATHER ADVISORY AI] Response Success:", data);
        setAdvisoryText(data.response);
      } else {
        console.error("[FRONTEND WEATHER ADVISORY AI] Server Error Status:", res.status);
        setAdvisoryText("Failed to retrieve advisory. Please try again.");
      }
    } catch (err) {
      console.error(err);
      setAdvisoryText("Error connecting to AI helper.");
    } finally {
      setLoadingAdvisory(false);
    }
  };

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<any>(null);
  const markersGroupRef = useRef<any>(null);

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

    return () => {
      // Keep loaded assets to prevent double execution cycles
    };
  }, []);

  // Initialize Leaflet Map once and cleanup on unmount
  useEffect(() => {
    if (!leafletLoaded || !mapContainerRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    if (!mapRef.current) {
      // Setup Map Centered in Sri Lanka
      const map = L.map(mapContainerRef.current, { zoomControl: false }).setView([7.8731, 80.7718], 7.5);
      L.control.zoom({ position: "topright" }).addTo(map);

      L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
        attribution: '© OpenStreetMap contributors'
      }).addTo(map);

      mapRef.current = map;
      markersGroupRef.current = L.featureGroup().addTo(map);
    }

    return () => {
      if (mapRef.current) {
        mapRef.current.remove();
        mapRef.current = null;
        markersGroupRef.current = null;
      }
    };
  }, [leafletLoaded]);

  // Update Map markers and zoom to selected location
  useEffect(() => {
    if (!leafletLoaded || !mapRef.current || !markersGroupRef.current) return;
    const L = (window as any).L;
    if (!L) return;

    const map = mapRef.current;
    const markersGroup = markersGroupRef.current;

    // Clear previous markers
    markersGroup.clearLayers();

    // Redraw markers
    locations.forEach((loc) => {
      const isSelected = loc.id === selectedLoc.id;
      
      // Filter alerts for this specific location
      const cityAlerts = (alerts || []).filter(
        (a: TravelAlert) => a.destinationId === loc.id || (a.destinationId === "all" && loc.id !== "jaffna" && loc.id !== "nuwaraeliya")
      );
      
      const hasDanger = cityAlerts.some((a: TravelAlert) => a.severity === "danger");
      const hasWarning = cityAlerts.some((a: TravelAlert) => a.severity === "warning");
      
      let color = "#10b981"; // Safe Green
      if (hasDanger) {
        color = "#ef4444"; // Danger Red
      } else if (hasWarning) {
        color = "#f59e0b"; // Warning Amber
      }

      // Custom marker icon with CSS pulsing glow
      const customIcon = L.divIcon({
        html: `
          <div style="position: relative; width: 36px; height: 36px; display: flex; align-items: center; justify-content: center;">
            <div style="position: absolute; width: 28px; height: 28px; border-radius: 50%; background-color: ${color}; opacity: 0.25; animation: ping-glow 1.5s ease-in-out infinite;"></div>
            <div style="position: relative; width: 14px; height: 14px; border-radius: 50%; background-color: ${color}; border: 2.5px solid #ffffff; box-shadow: 0 2px 5px rgba(0,0,0,0.35);"></div>
          </div>
        `,
        className: "custom-safety-marker",
        iconSize: [36, 36],
        iconAnchor: [18, 18],
        popupAnchor: [0, -10]
      });

      const marker = L.marker([loc.lat, loc.lon], { icon: customIcon }).addTo(markersGroup);
      
      let alertInfoHtml = "";
      if (cityAlerts.length > 0) {
        alertInfoHtml = cityAlerts.map((a: TravelAlert) => `
          <div style="margin-top: 6px; padding-top: 6px; border-top: 1px dashed #e2e8f0; color: ${a.severity === 'danger' ? '#ef4444' : '#d97706'};">
            <strong style="font-weight: 800;">[WARNING] ${a.title}</strong>
            <p style="margin: 2px 0 0 0; color: #475569; font-size: 10px; line-height: 1.3;">${a.message}</p>
          </div>
        `).join("");
      }

      const popupContent = `
        <div style="font-family: sans-serif; font-size: 11px; padding: 2px; min-width: 160px; max-width: 220px; line-height: 1.4;">
          <h4 style="margin: 0 0 2px 0; color: #0f172a; font-weight: 800; font-size: 12px;">${loc.name}</h4>
          <p style="margin: 0; color: #0284c7; font-weight: 700;">Weather: ${loc.temp}°C — ${loc.condition}</p>
          ${alertInfoHtml}
        </div>
      `;
      marker.bindPopup(popupContent);

      if (isSelected) {
        // Smoothly zoom in and open popup
        map.setView([loc.lat, loc.lon], 12, { animate: true, duration: 1 });
        setTimeout(() => marker.openPopup(), 1000);
      }
    });
  }, [leafletLoaded, locations, selectedLoc.id, alerts]);

  const handleSelectLocation = (loc: WeatherLocation) => {
    setSelectedLoc(loc);
    setSearchError("");
  };

  const handleAddLocation = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    const query = searchQuery.trim().toLowerCase();
    
    // Check if location already exists in our lists
    const existing = locations.find((l) => l.name.toLowerCase() === query);
    if (existing) {
      setSelectedLoc(existing);
      setSearchQuery("");
      setSearchError("");
      return;
    }

    // Geocoding Coordinates lookup for common Sri Lankan destinations
    const coordDatabase: Record<string, { lat: number; lon: number; name: string }> = {
      negombo: { lat: 7.2089, lon: 79.8356, name: "Negombo" },
      trincomalee: { lat: 8.5873, lon: 81.2152, name: "Trincomalee" },
      hikkaduwa: { lat: 6.1394, lon: 80.1010, name: "Hikkaduwa" },
      mirissa: { lat: 5.9482, lon: 80.4578, name: "Mirissa" },
      anuradhapura: { lat: 8.3114, lon: 80.4037, name: "Anuradhapura" },
      polonnaruwa: { lat: 7.9403, lon: 81.0026, name: "Polonnaruwa" },
      unawatuna: { lat: 6.0094, lon: 80.2489, name: "Unawatuna" },
      bentota: { lat: 6.4281, lon: 79.9972, name: "Bentota" },
      arugambay: { lat: 6.8415, lon: 81.8310, name: "Arugam Bay" },
      dambulla: { lat: 7.8578, lon: 80.6525, name: "Dambulla" }
    };

    let matched = coordDatabase[query];

    // Query Nominatim API if not in the local common dictionary
    if (!matched) {
      try {
        const res = await fetch(`https://nominatim.openstreetmap.org/search?q=${encodeURIComponent(query + " sri lanka")}&format=json&limit=1`, {
          headers: {
            "Accept-Language": "en"
          }
        });
        if (res.ok) {
          const data = await res.json();
          if (data && data.length > 0) {
            const firstResult = data[0];
            matched = {
              lat: Number(parseFloat(firstResult.lat).toFixed(4)),
              lon: Number(parseFloat(firstResult.lon).toFixed(4)),
              name: firstResult.display_name.split(",")[0]
            };
          }
        }
      } catch (err) {
        console.error("Nominatim geocoding error:", err);
      }
    }

    // Fallback Mock resolver if geocoding fails and not pre-mapped
    if (!matched) {
      // Create random coordinates bounded inside Sri Lanka boundary box
      const randomLat = 6.0 + Math.random() * 3.5;
      const randomLon = 79.8 + Math.random() * 1.8;
      matched = {
        lat: Number(randomLat.toFixed(4)),
        lon: Number(randomLon.toFixed(4)),
        name: searchQuery.trim().charAt(0).toUpperCase() + searchQuery.trim().slice(1)
      };
    }

    // Check if the generated ID already exists to prevent duplicate keys (e.g. searching "gampaha" yields "Gampaha District")
    const generatedId = matched.name.toLowerCase().replace(/\s+/g, "");
    const existingById = locations.find((l) => l.id === generatedId);
    if (existingById) {
      setSelectedLoc(existingById);
      setSearchQuery("");
      setSearchError("");
      return;
    }

    // Generate random tropical weather statistics
    const conditions = ["Partly Cloudy", "Sunny & Clear", "Intermittent Showers", "Breezy & Sun", "Tropical Cloud cover"];
    const randCondition = conditions[Math.floor(Math.random() * conditions.length)];
    const randTemp = Math.floor(24 + Math.random() * 11);
    const randHumid = Math.floor(60 + Math.random() * 30);
    const randWind = Math.floor(6 + Math.random() * 18);
    const directions = ["SW", "NE", "E", "W", "S"];
    const randDir = directions[Math.floor(Math.random() * directions.length)];

    const weekdays = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
    const randForecast = Array.from({ length: 5 }).map((_, idx) => {
      const dayName = weekdays[(new Date().getDay() + idx + 1) % 7];
      return {
        day: dayName,
        temp: Math.floor(randTemp - 2 + Math.random() * 4),
        condition: randCondition === "Sunny & Clear" ? "Sunny" : "Partly Cloudy"
      };
    });

    const newLoc: WeatherLocation = {
      id: matched.name.toLowerCase().replace(/\s+/g, ""),
      name: matched.name,
      lat: matched.lat,
      lon: matched.lon,
      temp: randTemp,
      condition: randCondition,
      humidity: randHumid,
      windSpeed: randWind,
      windDir: randDir,
      pressure: 1010 + Math.floor(Math.random() * 6 - 3),
      uvIndex: Math.floor(3 + Math.random() * 8),
      forecast: randForecast
    };

    setLocations((prev) => [newLoc, ...prev]);
    setSelectedLoc(newLoc);
    setSearchQuery("");
    setSearchError("");
  };

  // Weather Icon Renderer matching condition names
  const renderWeatherIcon = (condition: string, sizeClass = "w-12 h-12") => {
    const cond = condition.toLowerCase();
    
    // Sunny/Clear
    if (cond.includes("sun") || cond.includes("clear")) {
      return (
        <svg className={`${sizeClass} text-amber-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <circle cx="12" cy="12" r="5" strokeWidth={2} stroke="currentColor" fill="rgba(245, 158, 11, 0.1)" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 1v2m0 18v2M4.22 4.22l1.42 1.42m12.72 12.72l1.42 1.42M1 12h2m18 0h2M4.22 19.78l1.42-1.42m12.72-12.72l1.42-1.42" />
        </svg>
      );
    }
    // Rain/Shower/Storm
    if (cond.includes("rain") || cond.includes("shower") || cond.includes("storm")) {
      return (
        <svg className={`${sizeClass} text-sky-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9 20l-1 2m4-2l-1 2m4-2l-1 2" strokeDasharray="1 1" />
        </svg>
      );
    }
    // Mist/Fog
    if (cond.includes("mist") || cond.includes("fog") || cond.includes("chilly")) {
      return (
        <svg className={`${sizeClass} text-slate-400`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 22h14M7 25h10" />
        </svg>
      );
    }
    // Default Cloudy
    return (
      <svg className={`${sizeClass} text-slate-500`} fill="none" viewBox="0 0 24 24" stroke="currentColor">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
        <circle cx="18" cy="8" r="3" fill="rgba(245, 158, 11, 0.2)" strokeWidth={1} />
      </svg>
    );
  };

  return (
    <div className="space-y-8 animate-fadeIn">
      {/* Introduction Tagline */}
      <div className="text-center max-w-3xl mx-auto space-y-2 mb-4">
        <h2 className="text-2xl md:text-3xl font-black tracking-tight text-primary dark:text-slate-100">
          Live Climate Radar & Map View
        </h2>
        <p className="text-slate-500 dark:text-slate-400 text-xs leading-relaxed max-w-xl mx-auto">
          Monitor real-time weather parameters, regional monsoons, and explore geographic coordinates. Click a destination to center-zoom the map.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Left Column: Location Selection */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Add / Search Form */}
          <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shadow-xs space-y-4">
            <h4 className="font-bold text-xs text-primary uppercase tracking-wider">Search & Add Location</h4>
            <form onSubmit={handleAddLocation} className="space-y-3">
              <div className="relative">
                <input
                  type="text"
                  placeholder="e.g. Negombo, Trincomalee, Bentota..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl py-2.5 pl-3.5 pr-10 text-xs focus:ring-2 focus:ring-primary focus:outline-hidden"
                />
                <button
                  type="submit"
                  className="absolute right-2.5 top-2.5 p-1 rounded-lg text-slate-400 hover:text-primary transition-colors"
                >
                  <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" />
                  </svg>
                </button>
              </div>
              {searchError && <p className="text-[10px] text-red-500 font-semibold">{searchError}</p>}
            </form>
            <p className="text-[10px] text-slate-400 leading-normal flex items-center gap-1.5">
              <svg className="w-3.5 h-3.5 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" /></svg>
              <span>Coordinates are geocoded automatically. New locations will append to your climate tracker.</span>
            </p>
          </div>

          {/* Locations List */}
          <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shadow-xs space-y-4">
            <h4 className="font-bold text-xs text-primary uppercase tracking-wider">Saved Places</h4>
            <div className="flex flex-col gap-1.5 max-h-[360px] overflow-y-auto pr-1 scrollbar-thin">
              {locations.map((loc) => {
                const isSelected = loc.id === selectedLoc.id;
                return (
                  <button
                    key={loc.id}
                    onClick={() => handleSelectLocation(loc)}
                    className={`w-full flex items-center justify-between p-3.5 rounded-xl border text-xs text-left transition-all ${
                      isSelected
                        ? "bg-primary/5 dark:bg-emerald-950/20 border-primary text-primary"
                        : "bg-slate-50 dark:bg-slate-900 border-border-custom text-slate-655 hover:border-slate-300"
                    }`}
                  >
                    <div>
                      <p className="font-extrabold">{loc.name}</p>
                      <p className="text-[10px] text-slate-400 mt-0.5 font-semibold">Lat: {loc.lat} | Lon: {loc.lon}</p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-sm">{loc.temp}°C</span>
                      <span className="shrink-0">{renderWeatherIcon(loc.condition, "w-6 h-6")}</span>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </div>

        {/* Right Column: Weather Summary & Live Map */}
        <div className="lg:col-span-2 space-y-8">
          
          {/* Weather Status Dashboard */}
          <div className="bg-linear-to-br from-primary/5 via-card-bg to-card-bg border border-border-custom p-6 rounded-2xl shadow-xs grid grid-cols-1 md:grid-cols-3 gap-6 relative overflow-hidden">
            <div className="md:col-span-2 space-y-4">
              <div className="flex items-center gap-3">
                <span className="shrink-0">{renderWeatherIcon(selectedLoc.condition, "w-14 h-14")}</span>
                <div>
                  <h3 className="text-xl font-black text-slate-800 dark:text-slate-100">{selectedLoc.name}</h3>
                  <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-450">{selectedLoc.condition}</p>
                </div>
              </div>

              {/* Climate stats details grid */}
              <div className="grid grid-cols-2 gap-4 pt-2">
                <div className="bg-slate-50/50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-border-custom/50">
                  <span className="text-[10px] text-slate-450 uppercase font-bold block">Humidity</span>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-350">{selectedLoc.humidity}%</span>
                </div>
                <div className="bg-slate-50/50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-border-custom/50">
                  <span className="text-[10px] text-slate-450 uppercase font-bold block">Wind Speed</span>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-350">{selectedLoc.windSpeed} km/h ({selectedLoc.windDir})</span>
                </div>
                <div className="bg-slate-50/50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-border-custom/50">
                  <span className="text-[10px] text-slate-450 uppercase font-bold block">Barometric Pressure</span>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-350">{selectedLoc.pressure} hPa</span>
                </div>
                <div className="bg-slate-50/50 dark:bg-slate-900/50 p-2.5 rounded-xl border border-border-custom/50">
                  <span className="text-[10px] text-slate-450 uppercase font-bold block">UV Index radiation</span>
                  <span className="text-xs font-extrabold text-slate-700 dark:text-slate-350">{selectedLoc.uvIndex}</span>
                </div>
              </div>
            </div>

            {/* Giant Temp Display & 5-Day Forecast */}
            <div className="md:col-span-1 flex flex-col justify-between bg-slate-50 dark:bg-slate-955 p-4.5 border border-border-custom rounded-2xl">
              <div className="text-center py-2">
                <h1 className="text-4xl font-black text-primary dark:text-slate-100">{selectedLoc.temp}°C</h1>
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mt-1 block">Current Temperature</span>
              </div>
              <div className="border-t border-border-custom pt-3 space-y-2 mt-2">
                <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mb-1">5-Day Forecast</span>
                {selectedLoc.forecast.map((fc, idx) => (
                  <div key={idx} className="flex justify-between items-center text-[10px] font-semibold text-slate-500 dark:text-slate-400">
                    <span>{fc.day}</span>
                    <span className="text-[9px] truncate max-w-[80px] text-right font-medium">{fc.condition}</span>
                    <span className="font-extrabold text-slate-800 dark:text-slate-200">{fc.temp}°C</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* AI Weather Safety & Advisory Panel */}
          <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-primary uppercase tracking-wider flex items-center gap-1.5">
                <svg className="w-4 h-4 text-amber-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 3v4M3 5h4M6 17v4m-2-2h4m5-16l2.286 6.857L21 12l-5.714 2.143L13 21l-2.286-6.857L5 12l5.714-2.143L13 3z" /></svg>
                <span>AI Weather Safety &amp; Advisory</span>
              </h4>
              <button
                type="button"
                onClick={handleFetchAdvisory}
                disabled={loadingAdvisory}
                className="text-[10px] bg-primary hover:bg-primary-hover text-white px-3 py-1.5 rounded-xl transition-all font-bold cursor-pointer"
              >
                {loadingAdvisory ? "Analyzing..." : advisoryText ? "Refresh Advisory" : "Ask AI Advisory"}
              </button>
            </div>
            
            {loadingAdvisory ? (
              <div className="py-4 flex flex-col items-center justify-center space-y-2">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] text-slate-455 font-bold">Consulting local guide AI...</p>
              </div>
            ) : advisoryText ? (
              <div className="text-xs text-slate-655 dark:text-slate-350 leading-relaxed border-l-2 border-primary pl-3 py-1 whitespace-pre-line">
                {advisoryText}
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 leading-normal">
                Need tips on what to wear or if monsoons will impact your travel? Click above to get Gemini&apos;s instant advice.
              </p>
            )}
          </div>

          {/* AI Weather Packing Checklist Panel */}
          <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-primary uppercase tracking-wider flex items-center gap-1.5">
                <svg className="w-4 h-4 text-primary shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 8h14M5 8a2 2 0 110-4h14a2 2 0 110 4M5 8v10a2 2 0 002 2h10a2 2 0 002-2V8m-9 4h4" />
                </svg>
                Smart Packing Checklist
              </h4>
              {!packingList && (
                <button
                  type="button"
                  onClick={handleGeneratePackingList}
                  disabled={loadingPacking}
                  className="text-[10px] bg-primary hover:bg-primary-hover text-white px-3 py-1.5 rounded-xl transition-all font-bold cursor-pointer"
                >
                  {loadingPacking ? "Generating..." : "Generate packing list"}
                </button>
              )}
            </div>

            {loadingPacking ? (
              <div className="py-4 flex flex-col items-center justify-center space-y-2">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] text-slate-455 font-bold">Creating weather-customized packing lists...</p>
              </div>
            ) : packingList ? (
              <div className="space-y-3">
                <div className="divide-y divide-border-custom max-h-60 overflow-y-auto pr-1">
                  {packingList.map((item, index) => (
                    <div key={index} className="py-2.5 flex items-start gap-2.5 last:pb-0 first:pt-0">
                      <input
                        type="checkbox"
                        checked={item.checked}
                        onChange={() => handleTogglePackingItem(index)}
                        className="w-4 h-4 mt-0.5 accent-primary rounded border-slate-350 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-1.5">
                          <span className={`text-xs font-bold ${item.checked ? "line-through text-slate-400" : "text-slate-700 dark:text-slate-300"}`}>
                            {item.item}
                          </span>
                          <span className="text-[8px] font-extrabold uppercase px-1.5 py-0.5 rounded bg-primary/10 text-primary tracking-wider">
                            {item.category}
                          </span>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-normal mt-0.5">
                          {item.reason}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex items-center justify-between pt-2 border-t border-border-custom">
                  <span className="text-[10px] text-slate-400 font-medium">
                    {packingList.filter(i => i.checked).length} of {packingList.length} items packed
                  </span>
                  <button
                    type="button"
                    onClick={handleGeneratePackingList}
                    disabled={loadingPacking}
                    className="text-[9px] text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 underline font-semibold cursor-pointer"
                  >
                    Regenerate list
                  </button>
                </div>
              </div>
            ) : (
              <p className="text-[10px] text-slate-400 leading-normal">
                Let Gemini build a customized packing list matching this 5-day forecast.
              </p>
            )}
          </div>

          {/* Real-Time Global Disasters Feed */}
          <div className="bg-card-bg border border-border-custom rounded-2xl p-5 shadow-xs space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="font-bold text-xs text-primary uppercase tracking-wider flex items-center gap-1.5">
                <svg className="w-4 h-4 text-red-500 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                </svg>
                <span>Real-Time Global Disasters Feed</span>
              </h4>
              <button
                type="button"
                onClick={fetchDisasters}
                disabled={loadingDisasters}
                className="text-[10px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-200 px-2.5 py-1.5 rounded-lg transition-all font-bold cursor-pointer"
              >
                {loadingDisasters ? "Refreshing..." : "Refresh Feed"}
              </button>
            </div>

            {loadingDisasters ? (
              <div className="py-8 flex flex-col items-center justify-center space-y-2">
                <div className="w-5 h-5 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                <p className="text-[10px] text-slate-455 font-bold">Querying live global disaster databases...</p>
              </div>
            ) : disasterError ? (
              <p className="text-[10px] text-red-550 font-semibold">{disasterError}</p>
            ) : disasters.length === 0 ? (
              <p className="text-[10px] text-slate-400">No active disaster events detected by GDACS.</p>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[400px] overflow-y-auto pr-1 scrollbar-thin">
                {disasters.map((disaster) => {
                  const hasAdvisory = disasterAdvisories[disaster.id];
                  const alertBadgeColor = 
                    disaster.alertlevel === "Red" 
                      ? "bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20" 
                      : disaster.alertlevel === "Orange"
                        ? "bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20"
                        : "bg-emerald-500/10 text-emerald-600 dark:text-emerald-450 border-emerald-500/20";
                  
                  return (
                    <div key={disaster.id} className="bg-slate-50 dark:bg-slate-900 border border-border-custom rounded-xl p-4 flex flex-col justify-between space-y-3">
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <span className={`text-[9px] font-black uppercase px-2 py-0.5 rounded-full border ${alertBadgeColor}`}>
                            {disaster.alertlevel} Alert
                          </span>
                          <span className="text-[9px] text-slate-400 font-semibold">
                            {new Date(disaster.fromdate).toLocaleDateString()}
                          </span>
                        </div>
                        <div>
                          <h5 className="font-extrabold text-xs text-slate-800 dark:text-slate-100">{disaster.name}</h5>
                          <p className="text-[10px] text-slate-455 mt-0.5 font-bold">Location: {disaster.country}</p>
                          <p className="text-[10px] text-slate-500 leading-relaxed mt-1">{disaster.severity}</p>
                        </div>
                      </div>

                      {hasAdvisory && (
                        <div className="bg-primary/5 dark:bg-emerald-950/20 border-l-2 border-primary p-2.5 rounded-r-lg text-[10px] text-slate-655 dark:text-slate-350 leading-relaxed">
                          <span className="font-bold block text-primary mb-0.5 text-[9px] uppercase tracking-wider">AI Safety Advisory:</span>
                          {hasAdvisory}
                        </div>
                      )}

                      <div className="flex items-center gap-2 pt-1 border-t border-border-custom/50">
                        <button
                          type="button"
                          onClick={() => handlePlotDisaster(disaster)}
                          className="flex-1 text-[9px] bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 text-slate-700 dark:text-slate-355 py-1.5 rounded-lg transition-colors font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          <svg className="w-3 h-3 text-slate-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                          </svg>
                          <span>Plot on Map</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => handleAnalyzeDisaster(disaster)}
                          disabled={analyzingDisasterId === disaster.id}
                          className="flex-1 text-[9px] bg-primary hover:bg-primary-hover text-white py-1.5 rounded-lg transition-colors font-bold flex items-center justify-center gap-1 cursor-pointer"
                        >
                          {analyzingDisasterId === disaster.id ? (
                            <>
                              <div className="w-2.5 h-2.5 border border-white border-t-transparent rounded-full animate-spin" />
                              <span>Analyzing...</span>
                            </>
                          ) : (
                            <>
                              <svg className="w-3 h-3 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                              </svg>
                              <span>AI Analyze</span>
                            </>
                          )}
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Interactive Map Box */}
          <div className="bg-card-bg border border-border-custom rounded-2xl shadow-xs overflow-hidden relative space-y-3 p-4">
            <div className="flex justify-between items-center px-1">
              <h4 className="font-bold text-xs text-primary uppercase tracking-wider">Geographic Map Plotter</h4>
              <span className="text-[10px] text-slate-400 font-semibold">Active Marker: {selectedLoc.name} ({selectedLoc.lat}, {selectedLoc.lon})</span>
            </div>
            
            {/* Map Canvas div */}
            <div className="relative rounded-xl overflow-hidden border border-border-custom bg-slate-100 dark:bg-slate-950 h-[400px]">
              {!leafletLoaded && (
                <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/60 dark:bg-slate-900/60 z-10 space-y-3">
                  <div className="w-6 h-6 border-2 border-primary border-t-transparent rounded-full animate-spin" />
                  <p className="text-xs text-slate-450 font-bold">Mounting OpenStreetMap Canvas...</p>
                </div>
              )}
              <div ref={mapContainerRef} className="w-full h-full" style={{ zIndex: 1 }} />
              
              {/* Safety Heatmap Legend */}
              <div className="absolute bottom-4 left-4 bg-white/95 dark:bg-slate-900/95 border border-border-custom px-3 py-2.5 rounded-xl shadow-lg z-20 text-[10px] space-y-1.5 backdrop-blur-xs max-w-40 font-bold text-slate-700 dark:text-slate-350">
                <p className="uppercase text-[9px] font-black tracking-wider text-slate-400 border-b border-border-custom/50 pb-1 mb-1">Safety Alert Legend</p>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ef4444] shrink-0 animate-pulse" />
                  <span>Danger Alert</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#f59e0b] shrink-0" />
                  <span>Warning Advisory</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#10b981] shrink-0" />
                  <span>Safe / Clear</span>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
      
      <style>{`
        @keyframes ping-glow {
          0% { transform: scale(0.7); opacity: 0.6; }
          70% { transform: scale(1.3); opacity: 0.05; }
          100% { transform: scale(0.7); opacity: 0.6; }
        }
      `}</style>
    </div>
  );
}
