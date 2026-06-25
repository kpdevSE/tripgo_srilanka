import { Router } from "express";
import { GoogleGenerativeAI } from "@google/generative-ai";

const router = Router();

// Helper to initialize Gemini API dynamically on request
function getGenAI() {
  const key = process.env.GEMINI_API_KEY;
  if (!key) {
    throw new Error("Gemini API key is not configured on the server.");
  }
  return new GoogleGenerativeAI(key);
}

// System instructions helper
const systemInstruction = `You are the "TipGo Sri Lanka AI Travel Assistant".
You speak English, Sinhala, and Tamil. Based on the user's language preference or query, respond in the requested language (English, Sinhala, or Tamil).
Always format prices ONLY in Sri Lankan Rupees (LKR).
Recommend destinations in Sri Lanka like Sigiriya, Galle, Ella, Kandy, Yala, Colombo.
Keep responses concise, premium, travel-focused, and extremely helpful.`;

// Robust Helper to execute Gemini content generation with retries and fallback models
async function generateContentWithRetry(
  genAI: GoogleGenerativeAI,
  modelName: string,
  config: any,
  prompt: string,
  retries = 3,
  delay = 1000
): Promise<any> {
  let lastError: any;
  // If preview model gemini-2.5-flash fails, fall back to other available models to maximize uptime
  const modelsToTry = [
    modelName,
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-2.5-pro"
  ];

  for (const model of modelsToTry) {
    let currentDelay = delay;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`[GEMINI API CALL] Attempt ${attempt} using model ${model}...`);
        const modelInstance = genAI.getGenerativeModel({
          model: model,
          systemInstruction: config.systemInstruction,
          generationConfig: config.generationConfig,
        });

        const result = await modelInstance.generateContent(prompt);
        return result;
      } catch (error: any) {
        lastError = error;
        const statusCode = error.status || 
          (error.message && error.message.includes("503") ? 503 : 
          (error.message && error.message.includes("429") ? 429 : 0));
        console.warn(`[GEMINI API WARNING] Attempt ${attempt} failed for model ${model}. Status: ${statusCode || error.message}`);
        
        // Retry on 503 Service Unavailable, 429 Rate Limit, or other temporary network/spikes errors
        if (statusCode === 503 || statusCode === 429 || error.message?.includes("fetch") || error.message?.includes("demand")) {
          // If rate limited, fall back to the next model immediately instead of waiting for retry
          if (statusCode === 429) {
            console.log(`[GEMINI API 429] Rate limit hit for model ${model}. Falling back to next model in chain...`);
            break;
          }

          if (attempt < retries) {
            console.log(`[GEMINI API RETRY] Waiting ${currentDelay}ms before next attempt...`);
            await new Promise((resolve) => setTimeout(resolve, currentDelay));
            currentDelay *= 2; // Exponential backoff
            continue;
          }
        }
        break; // Break loop to try the fallback model if not retryable or attempts exhausted
      }
    }
  }
  throw lastError;
}

// Robust Helper to execute Gemini chat sessions with retries and fallback models
async function sendMessageWithRetry(
  genAI: GoogleGenerativeAI,
  modelName: string,
  config: any,
  history: any[],
  prompt: string,
  retries = 3,
  delay = 1000
): Promise<any> {
  let lastError: any;
  const modelsToTry = [
    modelName,
    "gemini-2.0-flash",
    "gemini-2.0-flash-lite",
    "gemini-2.5-flash-lite",
    "gemini-3.5-flash",
    "gemini-3.1-flash-lite",
    "gemini-2.5-pro"
  ];

  for (const model of modelsToTry) {
    let currentDelay = delay;
    for (let attempt = 1; attempt <= retries; attempt++) {
      try {
        console.log(`[GEMINI CHAT CALL] Attempt ${attempt} using model ${model}...`);
        const modelInstance = genAI.getGenerativeModel({
          model: model,
          systemInstruction: config.systemInstruction,
        });

        const chat = modelInstance.startChat({
          history: history,
        });

        const result = await chat.sendMessage(prompt);
        return result;
      } catch (error: any) {
        lastError = error;
        const statusCode = error.status || 
          (error.message && error.message.includes("503") ? 503 : 
          (error.message && error.message.includes("429") ? 429 : 0));
        console.warn(`[GEMINI CHAT WARNING] Attempt ${attempt} failed for model ${model}. Status: ${statusCode || error.message}`);

        if (statusCode === 503 || statusCode === 429 || error.message?.includes("fetch") || error.message?.includes("demand")) {
          // If rate limited, fall back to the next model immediately instead of waiting for retry
          if (statusCode === 429) {
            console.log(`[GEMINI CHAT 429] Rate limit hit for model ${model}. Falling back to next model in chain...`);
            break;
          }

          if (attempt < retries) {
            console.log(`[GEMINI CHAT RETRY] Waiting ${currentDelay}ms before next attempt...`);
            await new Promise((resolve) => setTimeout(resolve, currentDelay));
            currentDelay *= 2;
            continue;
          }
        }
        break;
      }
    }
  }
  throw lastError;
}

// @route   POST /api/ai/chat
// @desc    Chat with the AI travel assistant
router.post("/chat", async (req, res) => {
  try {
    const { message, history, profile } = req.body;
    console.log("[AI CHAT REQUEST] body:", JSON.stringify(req.body));

    if (!message) {
      return res.status(400).json({ error: "Message is required." });
    }

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI CHAT CRASH ERROR] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    // Format chat history for Gemini compatibility
    let formattedHistory = Array.isArray(history) ? history.map((h: any) => {
      const role = h.role === "assistant" || h.role === "model" ? "model" : "user";
      const text = h.text || h.content || (h.parts && h.parts[0]?.text) || "";
      return {
        role,
        parts: [{ text }]
      };
    }).filter(h => h.parts && h.parts[0] && h.parts[0].text) : [];

    // Gemini API requires the first message in the history to have the role 'user'.
    // Remove any initial 'model' messages (like the greeting message).
    while (formattedHistory.length > 0 && formattedHistory[0].role === "model") {
      formattedHistory.shift();
    }

    // Ensure strictly alternating roles (user, model, user, model)
    const cleanHistory: any[] = [];
    formattedHistory.forEach((item) => {
      if (cleanHistory.length === 0) {
        if (item.role === "user") {
          cleanHistory.push(item);
        }
      } else {
        const lastItem = cleanHistory[cleanHistory.length - 1];
        if (lastItem.role === item.role) {
          // Merge consecutive identical roles by appending text
          lastItem.parts[0].text += "\n" + item.parts[0].text;
        } else {
          cleanHistory.push(item);
        }
      }
    });
    formattedHistory = cleanHistory;

    // Optional context from traveler profile
    let profileContext = "";
    if (profile) {
      const { preferences, pace, diet } = profile;
      profileContext = `[Context - Traveler Profile: Preferences/Interests: ${
        Array.isArray(preferences) ? preferences.join(", ") : preferences || "None"
      }, Travel Pace: ${pace || "Standard"}, Dietary Needs: ${diet || "None"}]\n\n`;
    }

    const prompt = `${profileContext}${message}`;
    const result = await sendMessageWithRetry(
      genAI,
      "gemini-2.5-flash",
      { systemInstruction },
      formattedHistory,
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI CHAT RESPONSE] success:", responseText);

    return res.json({ response: responseText });
  } catch (error: any) {
    console.error("[AI CHAT CRASH ERROR]:", error);
    return res.status(500).json({ error: error.message || "Failed to generate AI response." });
  }
});

// @route   POST /api/ai/itinerary
// @desc    Generate a curated 3-day itinerary
router.post("/itinerary", async (req, res) => {
  try {
    const { preferences, pace, diet } = req.body;
    console.log("[AI ITINERARY REQUEST] body:", JSON.stringify(req.body));

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI ITINERARY CRASH ERROR] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    const prompt = `Generate a curated 3-day itinerary suggestion for Sri Lanka based on the following traveler profile details:
- Preferences/Interests: ${Array.isArray(preferences) ? preferences.join(", ") : preferences || "None"}
- Travel Pace: ${pace || "Standard"}
- Dietary Restrictions: ${diet || "None"}

Structure the response as a JSON array of 3 days. Each day must match this exact format:
[
  {
    "day": 1,
    "title": "Exploring Historic Kandy",
    "activities": [
      {
        "time": "08:00 AM",
        "activity": "Visit the Temple of the Sacred Tooth Relic",
        "description": "Explore Sri Lanka's most sacred Buddhist temple. Entry fee is LKR 2,000.",
        "location": "Kandy",
        "cost": "LKR 2,000"
      }
    ],
    "diningRecommendations": [
      {
        "meal": "Lunch",
        "venue": "Slightly Chilled Lounge",
        "note": "Offers great views of Kandy Lake and vegetarian options."
      }
    ]
  }
]

Ensure all prices/costs are formatted only in Sri Lankan Rupees (LKR). Keep recommendations realistic for Sri Lanka.`;

    const result = await generateContentWithRetry(
      genAI,
      "gemini-2.5-flash",
      {
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
        }
      },
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI ITINERARY RESPONSE] raw text:", responseText);

    try {
      const parsedItinerary = JSON.parse(responseText);
      console.log("[AI ITINERARY RESPONSE] parsed successfully:", JSON.stringify(parsedItinerary));
      return res.json({ itinerary: parsedItinerary });
    } catch (parseErr) {
      console.error("[AI ITINERARY RESPONSE] Failed to parse JSON:", responseText);
      return res.status(500).json({ error: "AI generated an invalid itinerary layout. Please try again." });
    }
  } catch (error: any) {
    console.error("[AI ITINERARY ERROR] details:", error);
    return res.status(500).json({ error: error.message || "Failed to generate AI itinerary." });
  }
});

// @route   POST /api/ai/audioguide
// @desc    Generate virtual audio guide storytelling script
router.post("/audioguide", async (req, res) => {
  try {
    const { destinationName, description } = req.body;
    console.log("[AI AUDIO GUIDE REQUEST] body:", JSON.stringify(req.body));

    if (!destinationName) {
      return res.status(400).json({ error: "Destination name is required." });
    }

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI AUDIO GUIDE CRASH] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    const prompt = `Generate an engaging, storytelling 3-sentence historical audio guide narration script for the destination: "${destinationName}" (${description || "N/A"}). Speak directly to the traveler, starting with a warm welcome (e.g. Ayubowan or Vanakkam) and focusing on the historical importance. Speak in English. Keep it premium, concise, and captivating.`;

    const result = await generateContentWithRetry(
      genAI,
      "gemini-2.5-flash",
      { systemInstruction },
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI AUDIO GUIDE RESPONSE] success:", responseText);

    return res.json({ script: responseText });
  } catch (error: any) {
    console.error("[AI AUDIO GUIDE ERROR]:", error);
    return res.status(500).json({ error: error.message || "Failed to generate AI audio guide." });
  }
});

// @route   POST /api/ai/sentiment
// @desc    Analyze sentiment and extract key pros/cons from reviews
router.post("/sentiment", async (req, res) => {
  try {
    const { reviews } = req.body;
    console.log("[AI SENTIMENT REQUEST] body:", JSON.stringify(req.body));

    if (!Array.isArray(reviews) || reviews.length === 0) {
      return res.status(400).json({ error: "Reviews array is required and must not be empty." });
    }

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI SENTIMENT CRASH] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    const prompt = `Analyze the traveler reviews provided below:
${reviews.map((r, i) => `${i + 1}. ${r}`).join("\n")}

Determine the positive sentiment score (an integer percentage from 0 to 100), the top 3 positive remarks/pros, and the top 2 complaints/cons.
Structure your response strictly as a JSON object:
{
  "score": 85,
  "pros": ["beautiful views", "clean paths", "friendly guides"],
  "cons": ["slippery steps when wet", "long queues"]
}`;

    const result = await generateContentWithRetry(
      genAI,
      "gemini-2.5-flash",
      {
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
        }
      },
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI SENTIMENT RESPONSE] raw text:", responseText);

    try {
      const parsedSentiment = JSON.parse(responseText);
      return res.json({ sentiment: parsedSentiment });
    } catch (parseErr) {
      console.error("[AI SENTIMENT RESPONSE] Failed to parse JSON:", responseText);
      return res.status(500).json({ error: "AI generated invalid sentiment analytics. Please try again." });
    }
  } catch (error: any) {
    console.error("[AI SENTIMENT ERROR]:", error);
    return res.status(500).json({ error: error.message || "Failed to generate review sentiment." });
  }
});

// @route   POST /api/ai/packinglist
// @desc    Generate custom packing checklist based on weather conditions
router.post("/packinglist", async (req, res) => {
  try {
    const { location, forecast } = req.body;
    console.log("[AI PACKINGLIST REQUEST] body:", JSON.stringify(req.body));

    if (!location || !Array.isArray(forecast)) {
      return res.status(400).json({ error: "Location and forecast array are required." });
    }

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI PACKINGLIST CRASH] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    const prompt = `Generate a checkable packing list for traveling to ${location} based on the weather forecast: ${forecast.join(", ")}.
Include exactly 5 essential items categorized into standard categories (e.g., 'Clothing', 'Gear', 'Toiletries', 'Documents'). For each item, provide a brief reason why it's needed based on the forecast.
Structure your response strictly as a JSON array of items:
[
  {
    "category": "Clothing",
    "item": "Rainproof Jacket",
    "reason": "Ella forecast indicates high probability of afternoon showers."
  }
]`;

    const result = await generateContentWithRetry(
      genAI,
      "gemini-2.5-flash",
      {
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
        }
      },
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI PACKINGLIST RESPONSE] raw text:", responseText);

    try {
      const parsedChecklist = JSON.parse(responseText);
      return res.json({ checklist: parsedChecklist });
    } catch (parseErr) {
      console.error("[AI PACKINGLIST RESPONSE] Failed to parse JSON:", responseText);
      return res.status(500).json({ error: "AI generated invalid packing checklist. Please try again." });
    }
  } catch (error: any) {
    console.error("[AI PACKINGLIST ERROR]:", error);
    return res.status(500).json({ error: error.message || "Failed to generate packing list." });
  }
});

// @route   POST /api/ai/phrases
// @desc    Generate localized English/Sinhala/Tamil phrases with pronunciation guides
router.post("/phrases", async (req, res) => {
  try {
    const { category } = req.body;
    console.log("[AI PHRASES REQUEST] body:", JSON.stringify(req.body));

    if (!category) {
      return res.status(400).json({ error: "Category is required." });
    }

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI PHRASES CRASH] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    const prompt = `Generate 5 useful travel phrases for the category: "${category}" in Sri Lanka.
For each phrase, provide:
1. The phrase in English.
2. The translation in Sinhala.
3. The translation in Tamil.
4. Phonetic English pronunciation guide for Sinhala.
5. Phonetic English pronunciation guide for Tamil.

Structure your response strictly as a JSON array:
[
  {
    "english": "How much is this?",
    "sinhala": "මේක කීයද?",
    "tamil": "இது எவ்வளவு?",
    "sinhalaPhonetic": "Meka keeyada?",
    "tamilPhonetic": "Ithu evvalavu?"
  }
]`;

    const result = await generateContentWithRetry(
      genAI,
      "gemini-2.5-flash",
      {
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
        }
      },
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI PHRASES RESPONSE] raw text:", responseText);

    try {
      const parsedPhrases = JSON.parse(responseText);
      return res.json({ phrases: parsedPhrases });
    } catch (parseErr) {
      console.error("[AI PHRASES RESPONSE] Failed to parse JSON:", responseText);
      return res.status(500).json({ error: "AI generated invalid phrases. Please try again." });
    }
  } catch (error: any) {
    console.error("[AI PHRASES ERROR]:", error);
    return res.status(500).json({ error: error.message || "Failed to generate phrase translations." });
  }
});

// @route   POST /api/ai/budget
// @desc    Calculate optimized budget allocations and financial tips in LKR
router.post("/budget", async (req, res) => {
  try {
    const { budgetAmount, places } = req.body;
    console.log("[AI BUDGET REQUEST] body:", JSON.stringify(req.body));

    if (!budgetAmount || !Array.isArray(places) || places.length === 0) {
      return res.status(400).json({ error: "Budget amount and places array are required." });
    }

    let genAI;
    try {
      genAI = getGenAI();
    } catch (err: any) {
      console.error("[AI BUDGET CRASH] Key check failed:", err.message);
      return res.status(500).json({ error: err.message });
    }

    const prompt = `Optimize a travel budget of LKR ${budgetAmount} for traveling to these destinations in Sri Lanka: ${places.join(", ")}.
Allocate the budget across exactly 4 categories: 'Accommodation', 'Transport', 'Food & Dining', and 'Activities & Excursions'.
Ensure the sum of allocations equals exactly LKR ${budgetAmount}.
Provide 3 smart cost-saving optimization tips for this itinerary.

Structure your response strictly as a JSON object:
{
  "allocations": [
    { "category": "Accommodation", "amount": 60000 },
    { "category": "Transport", "amount": 30000 },
    { "category": "Food & Dining", "amount": 35000 },
    { "category": "Activities & Excursions", "amount": 25000 }
  ],
  "tips": [
    "Use public buses/trains for transit between Galle and Colombo.",
    "Stay in local guest houses rather than luxury hotels.",
    "Book activities in advance or choose free attractions."
  ]
}`;

    const result = await generateContentWithRetry(
      genAI,
      "gemini-2.5-flash",
      {
        systemInstruction,
        generationConfig: {
          responseMimeType: "application/json",
        }
      },
      prompt
    );
    const responseText = result.response.text();
    console.log("[AI BUDGET RESPONSE] raw text:", responseText);

    try {
      const parsedBudget = JSON.parse(responseText);
      return res.json({ budget: parsedBudget });
    } catch (parseErr) {
      console.error("[AI BUDGET RESPONSE] Failed to parse JSON:", responseText);
      return res.status(500).json({ error: "AI generated invalid budget plan. Please try again." });
    }
  } catch (error: any) {
    console.error("[AI BUDGET ERROR]:", error);
    return res.status(500).json({ error: error.message || "Failed to generate optimized budget." });
  }
});

export default router;
