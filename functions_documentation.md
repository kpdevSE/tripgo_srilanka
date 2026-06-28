# TipGo Sri Lanka - Complete Functional Specifications (Function-Wise Catalog)

This document provides a comprehensive, simple explanation of every single functional operation across the entire TipGo Sri Lanka web application. It describes what each feature does, what it takes as input, and how it behaves, without referencing any code-level function or method names.

---

## 1. DATABASE & SERVER CORE OPERATIONS

*   **Establish Database Connection**:
    *   *What it does*: Automatically connects the backend server to the secure cloud MongoDB database when the application starts up.
*   **Default Database Seeding**:
    *   *What it does*: Scans the database upon server startup. If the database collections are empty, it automatically seeds initial sample destinations, travel articles, traveler profiles, review ratings, forum chats, and safety alerts into the database.
*   **Database Reset**:
    *   *What it does*: Removes all active safety warnings, resets them back to the baseline default alerts, and saves them in the database.
*   **Local JSON File Storage Initialization**:
    *   *What it does*: Verifies if a local directory and a JSON file exist on the server's filesystem for storing registered user accounts. If not, it creates them.
*   **Read Local User Files**:
    *   *What it does*: Accesses the local JSON filesystem database to read and return all registered user accounts.
*   **Write Local User Files**:
    *   *What it does*: Saves the updated list of registered user accounts back to the local JSON filesystem database.

---

## 2. SECURITY & AUTHORIZATION OPERATIONS

*   **Standard Traveler Authorization**:
    *   *What it does*: Intercepts incoming network requests that require login, decodes the authorization security token header, extracts the traveler's credentials, and allows them to proceed if valid. If invalid or expired, it returns an access denied error.
*   **Administrator Authorization**:
    *   *What it does*: Intercepts incoming requests that require admin privileges. It checks the traveler's security token and queries the database to verify if their profile role is set to administrator. If the user is not an administrator, it blocks access.
*   **JWT Security Token Signature**:
    *   *What it does*: Generates a secure, encrypted security token containing a user's ID, email, and role, set to expire after a specified duration.
*   **JWT Security Token Verification**:
    *   *What it does*: Validates whether a given security token is authentic, un-tampered with, and still active, returning the user payload if successful.

---

## 3. EMAIL NOTIFICATIONS & COMMUNICATIONS

*   **Email Client Configuration**:
    *   *What it does*: Looks for custom SMTP mail server details in the system settings. If found, it establishes a mail connection. If not, it creates a temporary test email box on the cloud and prints the access details to the server console.
*   **Send Booking Voucher Email**:
    *   *What it does*: Sends an email to a traveler containing their booking voucher details, name, selected tour, scheduled date/time, total cost in LKR, and booking reference code.

---

## 4. TRAVELER AUTHENTICATION & PROFILE SETTINGS

*   **Traveler Registration**:
    *   *What it does*: Accepts a traveler's name, email, and password. It checks that the email is not already registered, hashes the password, creates a new profile in the database, signs a security token, and logs the user in.
*   **Traveler Login**:
    *   *What it does*: Accepts a user's email and password, verifies them against the hashed credentials in the database, and returns a secure session token with user profile details.
*   **Fetch Traveler Profile**:
    *   *What it does*: Loads the authenticated traveler's personal settings, favorites, and preferences from the database.
*   **Update Personal Profile Details**:
    *   *What it does*: Allows travelers to modify their name, nationality, phone number, address, country code, and birthday, saving updates to the database.
*   **Update Profile Credentials**:
    *   *What it does*: Checks a user's current password and, if correct, updates their password to a new value in the database.
*   **Upload Profile Photo**:
    *   *What it does*: Converts a selected profile photo from the user's device into a text-based image data stream and updates their user record in the database.
*   **Toggle Preferences Tags**:
    *   *What it does*: Allows travelers to check or uncheck travel style tags (e.g., Adventure, Beach, Nature) on their profile dashboard.
*   **Toggle Email Notifications**:
    *   *What it does*: Allows travelers to opt in or out of receiving automated travel alerts via email.
*   **Submit Traveler Cancellation Request**:
    *   *What it does*: Changes the status of an active booking to alert administrators that a traveler has requested a cancellation.
*   **Logout Traveler**:
    *   *What it does*: Deletes the active security token from the user's browser, clearing their login session.

---

## 5. COMMUNITY DISCUSSION FORUMS

*   **Retrieve Chat Boards**:
    *   *What it does*: Retrieves all posts and replies on the community boards, sorted from newest to oldest, resolving the profile picture and name of each post author.
*   **Submit Forum Post**:
    *   *What it does*: Allows logged-in travelers to post comments on discussion channels, saving the message to the database.
*   **Submit Forum Thread Reply**:
    *   *What it does*: Appends replies to nested threads under a parent forum post.
*   **Moderation Delete**:
    *   *What it does*: Permits administrators to remove inappropriate posts or replies from the community board database.

---

## 6. EXCURSION BOOKINGS & ITINERARY TIMELINES

*   **Retrieve User Bookings**:
    *   *What it does*: Retrieves the booking history for the logged-in traveler from the database, sorted from newest to oldest.
*   **Submit Tour Reservation**:
    *   *What it does*: Submits a new tour booking, verifies slot details, calculates the total price in LKR, generates a reference code, and sends a confirmation email.
*   **Retrieve Personal Itinerary**:
    *   *What it does*: Loads the custom travel itinerary for the logged-in traveler, sorted chronologically by travel day and scheduled time.
*   **Add Activity to Itinerary**:
    *   *What it does*: Appends a single custom activity, destination, or transport item to the traveler's itinerary list.
*   **Delete Itinerary Item**:
    *   *What it does*: Removes a specific scheduled item from the traveler's itinerary.
*   **Bulk Sync Itinerary**:
    *   *What it does*: Saves the traveler's entire itinerary list to the database by deleting their old list and inserting the updated list.
*   **Clear Entire Itinerary**:
    *   *What it does*: Deletes all scheduled items from the traveler's itinerary.
*   **Export Itinerary**:
    *   *What it does*: Formats the traveler's itinerary timeline into a clean sheet and opens the browser print dialog.

---

## 7. ATTRACTION DIRECTORIES & REVIEWS

*   **List Attractions**:
    *   *What it does*: Retrieves the catalog of tourist destinations and details in Sri Lanka.
*   **Attraction Details Look-up**:
    *   *What it does*: Retrieves comprehensive information, including description, coordinate locations, translation tags, and price estimates for a specific attraction.
*   **List Reviews**:
    *   *What it does*: Retrieves all ratings and comments, or filters them to show reviews for a specific destination.
*   **Submit Review**:
    *   *What it does*: Saves a star rating (1 to 5 stars) and comment text for an attraction, noting if the reviewer is a verified traveler.
*   **List Excursion Tours**:
    *   *What it does*: Retrieves the list of guided travel excursions.

---

## 8. SAFETY, WEATHER & DISASTER TRACKING

*   **Retrieve Travel Warnings**:
    *   *What it does*: Loads active platform safety alerts, sorting them by publish date.
*   **GDACS Global Disaster Parser**:
    *   *What it does*: Queries the GDACS API to retrieve active worldwide earthquakes, tropical storms, and floods, filtering and parsing coordinates near South Asia.
*   **Plot Disaster Epicenter**:
    *   *What it does*: Pans and focuses the interactive map view on the exact coordinates of a parsed disaster alert.
*   **Interactive Geocoder Location Search**:
    *   *What it does*: Translates a user's typed city name query (e.g., "Kandy") into geographical coordinates, centers the map view, and retrieves weather parameters.
*   **Retrieve External Weather Parameters**:
    *   *What it does*: Queries external weather APIs using latitude and longitude coordinates to get wind, temperature, humidity, and rainfall forecasts.

---

## 9. INTERACTIVE SPEECH STORYTELLING

*   **Text-to-Speech Vocal Reading**:
    *   *What it does*: Reads the Virtual Audio Guide script aloud in English using the browser's voice synthesis engine.
*   **Pause Vocal Reading**:
    *   *What it does*: Pauses the active voice synthesis reading.
*   **Resume Vocal Reading**:
    *   *What it does*: Resumes the paused voice synthesis.
*   **Stop Vocal Reading**:
    *   *What it does*: Cancels the voice synthesis reading entirely.

---

## 10. AI-POWERED TRAVEL ANALYTICS

*   **AI Travel Chatbot Widget**:
    *   *What it does*: Takes the traveler's question, chat history, and preferences, and uses the Gemini AI model to generate a context-aware travel response in English, Sinhala, or Tamil.
*   **AI Itinerary Builder**:
    *   *What it does*: Takes travel style, pace, and dietary constraints, and asks Gemini to generate a tailored 3-day itinerary JSON plan.
*   **AI Destination Insights**:
    *   *What it does*: Analyzes user reviews and attraction descriptions using Gemini, condensing them into a key takeaways advice summary card.
*   **AI Excursion Advisory**:
    *   *What it does*: Examines a chosen tour and generates a checklist of items to pack, hydration tips, and safety advisories.
*   **AI Article Summarizer**:
    *   *What it does*: Summarizes a long blog article into three concise sentences.
    *   *User Inputs*: Triggered by clicking "AI Key Takeaways" on an article.
*   **AI Weather Safety Advisory**:
    *   *What it does*: Analyzes weather parameters (wind, humidity, rain forecast) and location coordinates to generate safety guidelines.
*   **AI Community Discussion Digest**:
    *   *What it does*: Analyzes the last 10 messages in a discussion board channel and compiles a weekly bulletin digest of active trends and warnings.
*   **AI Multi-lingual Forum Translator**:
    *   *What it does*: Translates a community post or reply into the traveler's selected language (English, Sinhala, Tamil, or French).
*   **AI Cash vs Card Advisory**:
    *   *What it does*: Analyzes the traveler's destination list to recommend budget allocations between cash payments and credit card options.
*   **AI Postcard Generator**:
    *   *What it does*: Generates a descriptive digital postcard message and image prompt detailing the user's travel milestones.
*   **AI Local Phrase Translator**:
    *   *What it does*: Takes a travel category (e.g., Dining, Shopping) and generates useful Sinhala and Tamil phrases with phonetic pronunciation guides.
*   **AI LKR Budget Allocator**:
    *   *What it does*: Takes an LKR budget amount and destinations, and calculates allocations across transport, lodging, food, and sightseeing, along with 3 cost-saving tips.
*   **AI Emergency Disaster Analyst**:
    *   *What it does*: Analyzes disaster descriptions (e.g., active tropical cyclone warnings) to output safety recommendations.

---

## 11. PLATFORM ADMINISTRATOR MANAGEMENT

*   **Post Disruption Warning Alert**:
    *   *What it does*: Allows administrators to select a destination, alert category (weather, road, safety), severity level, title, and details to post as a safety alert.
*   **Delete Warning Alert**:
    *   *What it does*: Removes a published safety alert from the database.
*   **Delete Review Comment**:
    *   *What it does*: Deletes inappropriate user reviews and ratings from the database.
*   **Attraction Creation**:
    *   *What it does*: Saves a new destination to the catalog with pricing, category, budget tier, highlights, and coordinates.
*   **Attraction Editing**:
    *   *What it does*: Updates the catalog details of an existing destination.
*   **Attraction Deletion**:
    *   *What it does*: Deletes a destination record from the database.
*   **Moderator Account Deletion**:
    *   *What it does*: Deletes a traveler account from the database (preventing admins from deleting their own account).
*   **User Role Promotion**:
    *   *What it does*: Promotes standard users to administrators or demotes admins to standard user profiles.
*   **Admin Dashboard Loading**:
    *   *What it does*: Automatically queries the database to load bookings list, user accounts, active alerts, reviews, chat boards, and destinations.
