# TipGo Sri Lanka - Complete Web Application Functions Catalog

This document details the code-level structure of the entire application. It catalogues every backend API endpoint, database schema configuration, helper utility, React context provider, page-level hook, and frontend component event handler in the codebase.

---

## 1. BACKEND CORE & ARCHITECTURE (Express API Server)

The backend server is built with Node.js, Express, TypeScript, and MongoDB (Mongoose). It runs on port `5000` (or `process.env.PORT`) and handles requests under the `/api` route prefix.

### 1.1 Express Entry Point (`server/src/index.ts`)
*   **`dotenv.config()`**: Loads environment variables from the `.env` file (e.g., `MONGO_URI`, `PORT`, `JWT_SECRET`, `GEMINI_API_KEY`, and SMTP credentials).
*   **`connectDB()`**: Invoked to establish a connection to the MongoDB Atlas cluster.
*   **Express Middleware Suite**:
    *   `cors()`: Configures Cross-Origin Resource Sharing.
    *   `express.json({ limit: "5mb" })`: Parses JSON request bodies (increased limit to support Base64 profile pictures).
    *   `express.urlencoded({ limit: "5mb", extended: true })`: Parses URL-encoded parameters.
    *   `Request Logger Middleware`: Custom log handler that logs the HTTP method, URL, and timestamp for every incoming request.
*   **Routes Mounting**: Mounts sub-routers under `/api/auth`, `/api/destinations`, `/api/tours`, `/api/bookings`, `/api/itineraries`, `/api/blog`, `/api/reviews`, `/api/chat`, `/api/alerts`, and `/api/ai`.
*   **Base Route handler (`GET /`)**: Returns a plain text API health check string: `"TipGo Sri Lanka Travel Platform API is running..."`.
*   **Global Error Handling Middleware**: Catch-all Express handler that logs errors (`err.stack`) and returns an HTTP 500 error code with a JSON payload: `{ error: "Something went wrong on the server." }`.

### 1.2 Mongoose Schema Definitions (`server/src/models/`)
Each collection is mapped as a Mongoose schema and exported as a model:
1.  **User Model (`User.ts`)**:
    *   *Fields*: `name` (String), `email` (String, unique, lowercase), `passwordHash` (String), `role` (String, enum: `["user", "admin"]`), `profilePicture` (String, Base64), `preferences` (Array of Strings), `savedFavorites` (Object of Arrays containing String references for `destinations`, `accommodations`, and `activities`), `emailAlerts` (Boolean), `phone` (String), `countryCode` (String), `birthday` (String), `address` (String), `nationality` (String), `createdAt` (Date).
2.  **Destination Model (`Destination.ts`)**:
    *   *Fields*: `id` (String, unique slug), `name`/`nameSi`/`nameTa` (String), `region`/`regionSi`/`regionTa` (String), `budget` (String), `category` (String), `image` (String), `description`/`descriptionSi`/`descriptionTa` (String), `highlights`/`highlightsSi`/`highlightsTa` (Array of Strings), `priceMin` (Number), `priceMax` (Number), `latitude` (Number), `longitude` (Number).
3.  **Tour Model (`Tour.ts`)**:
    *   *Fields*: `id` (String, unique), `title` (String), `description` (String), `duration` (String), `price` (Number), `image` (String), `rating` (Number), `reviewsCount` (Number), `highlights` (Array of Strings).
4.  **Booking Model (`Booking.ts`)**:
    *   *Fields*: `user` (ObjectId ref User), `tourId` (String), `tourTitle` (String), `date` (String), `time` (String), `guests` (Number), `totalCost` (Number), `bookingCode` (String), `status` (String), `bookedAt` (Date).
5.  **Itinerary Model (`Itinerary.ts`)**:
    *   *Fields*: `user` (ObjectId ref User), `day` (Number), `type` (String, e.g., `activity` | `transport` | `destination`), `name` (String), `details` (String), `time` (String).
6.  **BlogPost Model (`BlogPost.ts`)**:
    *   *Fields*: `title` (String), `author` (String), `role` (String), `date` (String), `snippet` (String), `content` (String), `category` (String), `likes` (Number), `comments` (Array of subdocuments containing `author`, `role`, `profilePicture`, `comment`, `date`).
7.  **ChatMessage Model (`ChatMessage.ts`)**:
    *   *Fields*: `author` (String), `role` (String), `avatar` (String), `message` (String), `channel` (String), `timestamp` (String), `user` (ObjectId ref User, optional), `replies` (Array of subdocuments containing `id`, `author`, `role`, `avatar`, `message`, `timestamp`, and `user` ObjectId ref User).
8.  **TravelAlert Model (`TravelAlert.ts`)**:
    *   *Fields*: `destinationId` (String), `type` (String), `title` (String), `message` (String), `severity` (String), `date` (String).
9.  **Review Model (`Review.ts`)**:
    *   *Fields*: `destinationId` (String), `author` (String), `rating` (Number), `comment` (String), `verified` (Boolean), `date` (String).

### 1.3 Database Setup & Initial Seed (`server/src/config/db.ts`)
*   **`connectDB()`**: Connects to the database using `process.env.MONGO_URI`. Seeds default items (Destinations, Tours, Blog posts, Chat logs, Safety warnings, and Reviews) if the database collection size is zero.
*   **`seedDefaultData()`**: Asynchronously calls all sub-seeders.
*   **`seedUsers()`**: Seeds default traveler and administrator accounts.
*   **`seedDestinations()`**: Seeds main Sri Lankan travel hotspots (Sigiriya, Kandy, Ella, Galle, Yala, Colombo).
*   **`seedTours()`**: Seeds excursions like Mirissa Whale Watching, Ella Rock Hike, and Sigiriya Guided Tour.
*   **`seedBlogPosts()`**: Seeds initial traveler journals.
*   **`seedChatMessages()`**: Seeds baseline forum comments.
*   **`seedAlerts()`**: Seeds initial safety advisories.
*   **`seedReviews()`**: Seeds initial ratings for Sigiriya and Ella.

### 1.4 Security Middlewares (`server/src/middleware/auth.ts`)
*   **`authMiddleware(req, res, next)`**:
    *   *Input*: `Authorization` header containing `Bearer <token>`.
    *   *Logic*: Decodes the JWT token via `jwt.verify`. Adds `userId`, `userEmail`, and `userRole` to the `req` context and invokes `next()`. Returns HTTP 401 if token is missing, invalid, or expired.
*   **`adminMiddleware(req, res, next)`**:
    *   *Input*: `Authorization` header containing `Bearer <token>`.
    *   *Logic*: Decodes the JWT token. Queries the `User` collection. If the user does not exist or has `role !== "admin"`, returns HTTP 403 (Access Denied). Otherwise, mounts credentials to `req` and invokes `next()`.

### 1.5 Mail Utility (`server/src/utils/mail.ts`)
*   **`getTransporter()`**: 
    *   *Logic*: Checks for custom SMTP variables (`SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASS`) in the env. If configured, returns a secure SMTP transport client. If not, dynamically generates a mock Ethereal SMTP account using `nodemailer.createTestAccount()` and caches it.
*   **`sendBookingConfirmation(params)`**:
    *   *Input*: `email`, `name`, `tourTitle`, `date`, `time`, `guests`, `totalCost`, `bookingCode`.
    *   *Logic*: Formulates a responsive HTML email using a Sri Lankan green-accented template (with LKR currency pricing and Ayubowan greetings) and transmits it via the SMTP transporter. Prints the Ethereal test message inbox preview URL to the console.

---

## 2. BACKEND API CONTROLLERS (`server/src/routes/`)

### 2.1 Authentication & User Profiles (`auth.ts`)
*   **`POST /api/auth/register`**:
    *   *Input*: `{ name, email, password }`
    *   *Logic*: Checks for email uniqueness. Hashes password using `bcryptjs` (salt rounds = 10). Saves new User record. Signs JWT token. Returns JSON session containing the signed JWT token and user profile fields.
*   **`POST /api/auth/login`**:
    *   *Input*: `{ email, password }`
    *   *Logic*: Locates User by email. Compares password hash using `bcrypt.compare`. Signs JWT token. Returns JSON session payload.
*   **`GET /api/auth/profile`**:
    *   *Input*: (Requires `authMiddleware`)
    *   *Logic*: Locates user by `req.userId`. Returns user details.
*   **`PUT /api/auth/profile`**:
    *   *Input*: (Requires `authMiddleware`) `{ name, preferences, savedFavorites, emailAlerts, profilePicture, email, password, phone, countryCode, birthday, address, nationality }`
    *   *Logic*: Updates supplied attributes. If `email` is updated, verifies uniqueness. If `password` is updated, re-hashes it. Re-signs the JWT token with the new metadata and returns the session payload.
*   **`GET /api/auth/users`**:
    *   *Input*: (Requires `adminMiddleware`)
    *   *Logic*: Returns all users in the system sorted by registration date.
*   **`PUT /api/auth/users/:id`**:
    *   *Input*: (Requires `adminMiddleware`) `{ role, profilePicture }`
    *   *Logic*: Modifies role (`user` | `admin`) or updates profile image of any target user.
*   **`DELETE /api/auth/users/:id`**:
    *   *Input*: (Requires `adminMiddleware`)
    *   *Logic*: Deletes the target user. Prevents deleting own active admin account.

### 2.2 Gemini AI travel Assistant Operations (`ai.ts`)
*   **`getGenAI()`**: Helper function that reads `process.env.GEMINI_API_KEY` and returns a `GoogleGenerativeAI` instance.
*   **`generateContentWithRetry(...)`**: Robust wrapper for Gemini content generation. Implements a fallback chain of models (`gemini-2.5-flash`, `gemini-2.0-flash`, `gemini-2.0-flash-lite`, etc.) and exponential backoff retry logic.
*   **`sendMessageWithRetry(...)`**: Chat-session equivalent of the retry wrapper.
*   **`POST /api/ai/chat`**:
    *   *Input*: `{ message, history, profile }`
    *   *Logic*: Passes query history and traveler preferences (pace, travel style, dietary limitations) to the Gemini model. Generates context-aware responses adhering to the TipGo Guide system persona, using only LKR currency.
*   **`POST /api/ai/itinerary`**:
    *   *Input*: `{ preferences, pace, diet }`
    *   *Logic*: Builds a prompt with the user's travel preferences. Directs Gemini to respond with a structured JSON array representing a 3-day itinerary.
*   **`POST /api/ai/audioguide`**:
    *   *Input*: `{ destinationName, description }`
    *   *Logic*: Returns a warm 3-sentence virtual audio guide script in English (welcoming the traveler with Ayubowan/Vanakkam) detailing the location's historical background.
*   **`POST /api/ai/sentiment`**:
    *   *Input*: `{ reviews }` (Array of strings)
    *   *Logic*: Directs Gemini to return a structured JSON object containing a positive sentiment score percentage, 3 pros, and 2 cons extracted from the reviews text.
*   **`POST /api/ai/packinglist`**:
    *   *Input*: `{ location, forecast }`
    *   *Logic*: Directs Gemini to return a structured JSON array containing 5 checkable packing items (categorized with reasons) matching the weather forecast.
*   **`POST /api/ai/phrases`**:
    *   *Input*: `{ category }`
    *   *Logic*: Returns a JSON array of 5 useful phrases in English, Sinhala, and Tamil, complete with phonetic English pronunciation guides.
*   **`POST /api/ai/budget`**:
    *   *Input*: `{ budgetAmount, places }`
    *   *Logic*: Directs Gemini to return an LKR budget breakdown object split across Accommodation, Transport, Food, and Activities, along with 3 cost-saving tips.

### 2.3 Travel Alerts / Safety warnings (`alerts.ts`)
*   **`GET /api/alerts`**: Returns all alerts sorted by date descending.
*   **`GET /api/alerts/gdacs`**:
    *   *Logic*: Calls GDACS API to retrieve active worldwide disasters. Maps tropical cyclones, floods, and earthquakes to travel disruption objects with name, country, coordinates, and severity parameters. Falls back to mock East-Coast cyclone and Indian Ocean earthquake alerts if GDACS is down.
*   **`POST /api/alerts`**: Simulates/creates a warning alert.
*   **`DELETE /api/alerts`**: Deletes all simulated alerts and resets to default advisories.
*   **`DELETE /api/alerts/:id`**: (Requires `adminMiddleware`) Deletes alert by ID.

### 2.4 Forum chat (`chat.ts`)
*   **`GET /api/chat`**: Retrieves all discussion board chat messages, populating user details (names, profile pictures, and roles) for both main posts and replies.
*   **`POST /api/chat`**:
    *   *Input*: `{ author, role, avatar, message, channel, userId }`
    *   *Logic*: Saves chat post. If `userId` is supplied, links to the User document.
*   **`POST /api/chat/:id/reply`**:
    *   *Input*: `{ author, role, avatar, message, userId }`
    *   *Logic*: Appends reply to the subdocument replies array of the chat message (using fallback checks for custom string IDs).

### 2.5 Attraction Directories (`destinations.ts` & `tours.ts` & `reviews.ts`)
*   **`GET /api/destinations`**: Returns all attractions.
*   **`GET /api/destinations/:id`**: Returns destination details by custom slug id.
*   **`POST /api/destinations`**: (Requires `adminMiddleware`) Saves new attraction, auto-generating slug.
*   **`PUT /api/destinations/:id`**: (Requires `adminMiddleware`) Modifies fields of an attraction.
*   **`DELETE /api/destinations/:id`**: (Requires `adminMiddleware`) Deletes destination.
*   **`GET /api/tours`**: Returns all excursions.
*   **`GET /api/reviews`**: Gets all ratings or filters by `destinationId` query.
*   **`POST /api/reviews`**: Saves rating and review comments.
*   **`DELETE /api/reviews/:id`**: (Requires `adminMiddleware`) Deletes review.

### 2.6 Bookings & Itinerary Sync (`bookings.ts` & `itineraries.ts`)
*   **`GET /api/bookings`**: (Requires `authMiddleware`) Returns bookings logged by the active user.
*   **`GET /api/bookings/admin`**: (Requires `adminMiddleware`) Returns all bookings populated with user details.
*   **`POST /api/bookings`**:
    *   *Input*: `{ tourId, tourTitle, date, time, guests, totalCost, bookingCode }`
    *   *Logic*: Saves Booking. Fetches user details and calls `sendBookingConfirmation` utility in the background.
*   **`GET /api/itineraries`**: (Requires `authMiddleware`) Returns active traveler's itinerary items sorted by day and time.
*   **`POST /api/itineraries`**: (Requires `authMiddleware`) Appends single activity to user itinerary.
*   **`PUT /api/itineraries`**: (Requires `authMiddleware`)
    *   *Input*: `{ items }` (Array of itinerary items)
    *   *Logic*: Bulk-syncs the itinerary. Deletes user's existing itinerary items and bulk inserts the new list.
*   **`DELETE /api/itineraries/:id`**: (Requires `authMiddleware`) Deletes item by ID.

### 2.7 Blog board (`blog.ts`)
*   **`GET /api/blog`**: Returns all articles sorted by date.
*   **`GET /api/blog/:id`**: Returns specific article.
*   **`POST /api/blog`**: Saves a new article.
*   **`POST /api/blog/:id/like`**: Increments likes count.
*   **`POST /api/blog/:id/comment`**: (Requires `authMiddleware`) Saves blog post comment.

---

## 3. FRONTEND CONTEXTS & HELPERS (`context/` & `utils/`)

### 3.1 Authentication Provider (`context/AuthContext.tsx`)
*   **`fetchProfile(authToken)`**: Performs GET `/api/auth/profile`. Sets user state on success. Logs out on failure.
*   **`login(email, password)`**: Performs POST `/api/auth/login`. On success, saves token in `localStorage`, sets authentication state, and returns `true`.
*   **`register(name, email, password)`**: Performs POST `/api/auth/register`. On success, saves token, sets user state, and returns `true`.
*   **`logout()`**: Clears `localStorage` JWT token, resets user state to `null`.
*   **`updateProfile(fields)`**: Performs PUT `/api/auth/profile`. Syncs token and refreshes user state.

### 3.2 Notification Provider (`context/NotificationContext.tsx`)
*   **`showToast(message, type)`**: Pushes a new alert toast (success, error, warning, info) with a unique ID onto the toast stack. Sets a timeout to call `dismissToast` after 4 seconds.
*   **`dismissToast(id)`**: Removes the target toast from the stack.

### 3.3 JWT Utility (`utils/jwt.ts`)
*   **`base64UrlEncode(str)`**: Encodes text to url-safe Base64 representation.
*   **`base64UrlDecode(str)`**: Decodes url-safe Base64 back to text.
*   **`signJwt(payload, expiresIn)`**: Locally encodes header, payload, and generates HMAC-SHA256 signature token.
*   **`verifyJwt(token)`**: Validates local JWT signature and checks expiration time.

### 3.4 File Database Mock (`utils/db.ts`)
*   **`initDb()`**: Verifies workspace `/data` directory exists, writing empty `users.json` if absent.
*   **`getUsers()`**: Reads and parses user list from `users.json`.
*   **`saveUsers(users)`**: Writes user list back to `users.json`.

---

## 4. FRONTEND STATE & COMPONENT FUNCTIONS (`components/` & `app/`)

### 4.1 Home Page Controller (`app/page.tsx`)
*   **`handleSearchPlanAI()`**: Configures travel pace and style in the logged-in user's profile, then redirects the traveler to the Planner tab.
*   **`handleQuickPrompt(promptText)`**: Clears prompt input and sends quick query to the AI chatbot.
*   **`handleSendMessage(e)`**: Submits form trigger for AI chatbot message.
*   **`sendChatMessage(userMessage)`**: Adds message to history state, calls POST `/api/ai/chat`, and appends AI response.
*   **`handleAlertSimulate(type, destId, title, message, severity)`**: Calls POST `/api/alerts` to create safety advisory.
*   **`handleClearSimAlerts()`**: Calls DELETE `/api/alerts` to reset warnings to default state.
*   **`handleAddToItineraryTrigger(destName)`**: Sets state trigger and navigates user to Itinerary tab.
*   **`handleAuthSubmit(e)`**: Triggers context `login` or `register` depending on selected auth mode.
*   **`fetchAlerts()`**: (Runs on mount) Fetches alerts from API, falling back to localStorage if offline.

### 4.2 Explore Attractions Tab (`ExploreSection.tsx`)
*   **`handleFetchAudioGuide()`**: Calls POST `/api/ai/audioguide` with selected attraction name and description, and sets script text.
*   **`handlePlayAudioGuide()`**: Instantiates `SpeechSynthesisUtterance` via browser Web Speech API. Reads AI virtual guide script aloud with configured volume and speech rate.
*   **`handlePauseAudioGuide()`**: Pauses active voice speech synthesis.
*   **`handleStopAudioGuide()`**: Cancels voice synthesis.
*   **`handleFetchSentiment()`**: Calls POST `/api/ai/sentiment` with reviews to get pro/con analysis.
*   **`handleFetchInsight()`**: Calls POST `/api/ai/chat` requesting Gemini to summarize destination reviews in 3 sentences.
*   **`handleFetchFoodGuide()`**: Calls POST `/api/ai/chat` to get attraction-specific local dining tips.
*   **`handleSaveFavorite(destId)`**: Toggles bookmark in user's `savedFavorites` array.
*   **`handleAddReview(e)`**: Submits POST `/api/reviews` containing comment and star rating.

### 4.3 Itinerary Planner Tab (`ItineraryPlanner.tsx`)
*   **`handleGenerateAIItinerary()`**: Calls POST `/api/ai/itinerary` with preferences, maps generated items, and inserts them into the itinerary state.
*   **`handleAddItem(e)`**: Creates a custom activity item and appends it to state.
*   **`handleDeleteItem(id)`**: Filters out the target item by ID.
*   **`handleExport()`**: Triggers browser print dialog (`window.print()`).
*   **`handleClearItinerary()`**: Triggers database DELETE on itineraries and resets state.
*   **`syncItinerary(items)`**: Syncs client state to backend via PUT `/api/itineraries`.

### 4.4 Booking Checkout Tab (`BookingSection.tsx`)
*   **`handleBookTour(guestsCount)`**: Submits POST `/api/bookings` with tour details, generates reference code, and displays success card.
*   **`handleFetchAdvisory(tourTitle)`**: Calls POST `/api/ai/chat` to retrieve safety tips and footwear recommendations for the excursion.
*   **`handleOpenBooking(tour)`**: Opens the checkout confirmation modal.
*   **`handleConfirmBooking(e)`**: Form submit handler that calculates totals and triggers `handleBookTour`.

### 4.5 Community Board Tab (`CommunityChat.tsx`)
*   **`handlePostMessage(e)`**: Submits POST `/api/chat` with user context. Triggers local state update and schedules an expert guide AI reply via Gemini after 1.5 seconds if the user asks a question.
*   **`handlePostReply(e, parentId)`**: Appends a nested reply to a chat card via POST `/api/chat/:id/reply`.
*   **`handleTranslateMessage(msgId, text)`**: Calls POST `/api/ai/chat` to translate post text into the active language context.
*   **`handleGenerateDigest()`**: Calls POST `/api/ai/chat` requesting Gemini to summarize the last 10 messages of the active board.

### 4.6 Blog Reader Tab (`BlogSection.tsx`)
*   **`handleLikePost(postId)`**: Submits POST `/api/blog/:id/like` and increments likes locally.
*   **`handlePublishPost(e)`**: Submits POST `/api/blog` with article body.
*   **`handleAddComment(e)`**: Submits POST `/api/blog/:id/comment` and appends the comment.
*   **`handleFetchTakeaways(postId)`**: Calls POST `/api/ai/chat` to get a 3-bullet-point summary of the article content.

### 4.7 Profile Settings Tab (`ProfileSection.tsx`)
*   **`handleSaveDetails(e)`**: Updates user settings via `updateProfile()`.
*   **`handleUpdateCredentials(e)`**: Updates traveler password.
*   **`handleFetchCashGuide()`**: Calls POST `/api/ai/chat` to get cash vs card advice.
*   **`handleGeneratePostcard()`**: Calls POST `/api/ai/chat` to write a postcard message, and maps base image.
*   **`handleTogglePlaceSelection(place)`**: Toggles place selections for the budget builder.
*   **`handlePreferenceToggle(pref)`**: Updates travel tags in profile settings.
*   **`handleAlertsToggle()`**: Updates email notification preference.
*   **`handleExtendedPrefsSubmit(e)`**: Saves pace and dietary preferences.
*   **`handleCancelRequest(bookingId)`**: Submits cancellation request.
*   **`handleProfilePicChange(e)`**: Reads image file, converts to Base64, and updates profile picture.
*   **`fetchRecommendations()`**: Loads personalized destination attractions.
*   **`fetchPhrases()`**: Loads translations based on category.
*   **`fetchBudgetPlan()`**: Loads LKR budget allocations.

### 4.8 Safety Map & Weather Tab (`WeatherMapSection.tsx`)
*   **`handlePlotDisaster(disaster)`**: Centers map coordinates on disaster location.
*   **`handleAnalyzeDisaster(disaster)`**: Calls POST `/api/ai/chat` to analyze disaster alert text.
*   **`handleGeneratePackingList()`**: Calls POST `/api/ai/packinglist` based on weather data.
*   **`handleTogglePackingItem(index)`**: Checks/unchecks packing checklist items.
*   **`handleFetchAdvisory()`**: Calls POST `/api/ai/chat` for weather advice.
*   **`handleSelectLocation(loc)`**: Selects location and fetches weather parameters.
*   **`handleAddLocation(e)`**: Queries Nominatim API with location name, resolves coordinates, and centers map.
*   **`fetchDisasters()`**: Fetches global alerts from `/api/alerts/gdacs`.

### 4.9 Admin Panel Dashboard (`AdminSection.tsx`)
*   **`handlePublishAlert(e)`**: Calls POST `/api/alerts` to seed safety warnings.
*   **`handleDeleteAlert(alertId)`**: Calls DELETE `/api/alerts/:id`.
*   **`handleDeleteReview(reviewId)`**: Calls DELETE `/api/reviews/:id`.
*   **`handleImageChange(e)`**: Uploads base image url link.
*   **`handleStartEdit(dest)`**: Sets editing destination state fields.
*   **`handleCancelEdit()`**: Resets forms.
*   **`handleSubmitDestination(e)`**: Submits POST `/api/destinations` or PUT `/api/destinations/:id`.
*   **`handleDeleteDestination(destId)`**: Calls DELETE `/api/destinations/:id`.
*   **`handleDeleteChatMessage(msgId)`**: Calls DELETE `/api/chat/:id`.
*   **`handleUserRoleChange(userId, role)`**: Calls PUT `/api/auth/users/:id` to promote/demote accounts.
*   **`handleUserPicChange(userId, e)`**: Uploads Base64 profile picture.
*   **`handleDeleteUser(userId)`**: Calls DELETE `/api/auth/users/:id`.
*   **`fetchBookings()`** / **`fetchDestinations()`** / **`fetchChatMessages()`** / **`fetchUsersList()`** / **`fetchAlerts()`** / **`fetchReviews()`**: Load dashboard tables data.
