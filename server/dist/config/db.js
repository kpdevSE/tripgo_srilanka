"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.connectDB = connectDB;
const mongoose_1 = __importDefault(require("mongoose"));
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const Destination_1 = __importDefault(require("../models/Destination"));
const Tour_1 = __importDefault(require("../models/Tour"));
const BlogPost_1 = __importDefault(require("../models/BlogPost"));
const ChatMessage_1 = __importDefault(require("../models/ChatMessage"));
const TravelAlert_1 = __importDefault(require("../models/TravelAlert"));
const Review_1 = __importDefault(require("../models/Review"));
const User_1 = __importDefault(require("../models/User"));
// Initial premium data arrays for database seeding
const defaultDestinations = [
    {
        id: "sigiriya",
        name: "Sigiriya Rock Fortress",
        nameSi: "සීගිරිය මහා බලකොටුව",
        nameTa: "சிகிரியா குன்று கோட்டை",
        region: "Cultural Triangle",
        regionSi: "සංස්කෘතික ත්‍රිකෝණය",
        regionTa: "கலாச்சார முக்கோணம்",
        budget: "midRange",
        category: "historical",
        image: "https://images.unsplash.com/photo-1588598124084-2454fb07637a?w=800&auto=format&fit=crop&q=60",
        description: "An ancient rock fortress near the town of Dambulla, dominated by a massive column of rock nearly 200 meters high. Built by King Kasyapa, it features beautiful frescoes, a mirror wall, and monumental Lion Gate paw remains.",
        descriptionSi: "දඹුල්ල නගරයට ආසන්නව පිහිටි පුරාණ ගල් බලකොටුවකි. කාශ්‍යප රජු විසින් ඉදිකරන ලද මෙහි සීගිරි ලලනාවන්, කැඩපත් තාප්පය සහ සිංහ පාද මූර්තිය දැකගත හැක.",
        descriptionTa: "தம்புள்ளை நகருக்கு அருகில் உள்ள ஒரு பழங்கால பாறை கோட்டை. காசியப்ப மன்னனால் கட்டப்பட்ட இதில் அழகான ஓவியங்கள், கண்ணாடிச்சுவர் மற்றும் சிம்ம வாயில் எஞ்சியுள்ளன.",
        highlights: ["Lion Paw Entrance Gateway", "Mirror Wall & Ancient Graffiti", "Sky Palace Frescoes", "Water Gardens Layout"],
        highlightsSi: ["සිංහ පාද ද්වාරය", "කැඩපත් තාප්පය සහ සීගිරි කුරුටු ගී", "සීගිරි ලලනාවන්ගේ බිතුසිතුවම්", "දිය උද්‍යාන පද්ධතිය"],
        highlightsTa: ["சிம்ம பாத வாயில்", "கண்ணாடிச் சுவரும் பழங்காலக் கவிதைகளும்", "வானுயர ஓவியங்கள்", "நீர் பூங்காக்கள்"],
        priceMin: 7500,
        priceMax: 12000,
        latitude: 7.9570,
        longitude: 80.7603
    },
    {
        id: "galle",
        name: "Galle Dutch Fort",
        nameSi: "ගාල්ල ලන්දේසි කොටුව",
        nameTa: "காலி டச்சு கோட்டை",
        region: "South Coast",
        regionSi: "දකුණු වෙරළ තීරය",
        regionTa: "தெற்கு கடற்கரை",
        budget: "luxury",
        category: "beach",
        image: "https://images.unsplash.com/photo-1546708973-b339540b5162?w=800&auto=format&fit=crop&q=60",
        description: "A historical UNESCO World Heritage site built by the Portuguese and fortified by the Dutch. Today it is a vibrant neighborhood filled with boutique hotels, cafes, local crafts shops, and the iconic white lighthouse.",
        descriptionSi: "පෘතුගීසීන් විසින් ඉදිකර ලන්දේසීන් විසින් ශක්තිමත් කරන ලද යුනෙස්කෝ ලෝක උරුම අඩවියකි. අද වන විට එය සංචාරක හෝටල්, කැෆේ සහ ප්‍රදීපාගාරයෙන් සමන්විත අලංකාර නගරයකි.",
        descriptionTa: "போர்த்துகீசியர்களால் கட்டப்பட்டு டச்சுக்காரர்களால் பலப்படுத்தப்பட்ட வரலாற்று சிறப்புமிக்க யுனெஸ்கோ உலக பாரம்பரிய தளம். இன்று இது பூட்டிக் விடுதிகள் மற்றும் காலனித்துவ கலங்கரை விளக்கங்களைக் கொண்ட துடிப்பான பகுதியாகும்.",
        highlights: ["Galle Lighthouse & Bastions", "Dutch Reformed Church", "Maritime Museum", "Coastal Ramparts Walk"],
        highlightsSi: ["ප්‍රදීපාගාරය සහ මුරකොටු", "ලන්දේසි ප්‍රතිසංස්කරණ පල්ලිය", "නාවික කෞතුකාගාරය", "කොටු බැම්ම දිගේ සක්මන"],
        highlightsTa: ["கலங்கரை விளக்கம் மற்றும் அரண்கள்", "டச்சு சீர்திருத்த தேவாலயம்", "கடல்சார் அருங்காட்சியகம்", "கடற்கரை கோட்டைச்சுவர் நடைப்பயிற்சி"],
        priceMin: 0,
        priceMax: 4500,
        latitude: 6.0535,
        longitude: 80.2210
    },
    {
        id: "ella",
        name: "Ella Mountain Village",
        nameSi: "ඇල්ල කඳුකර ගම්මානය",
        nameTa: "எல்ல மலை கிராமம்",
        region: "Hill Country",
        regionSi: "කඳුකර ප්‍රදේශය",
        regionTa: "மலை நாடு",
        budget: "budget",
        category: "adventure",
        image: "https://images.unsplash.com/photo-1542856391-010fb87dcfed?w=800&auto=format&fit=crop&q=60",
        description: "A misty mountain getaway famous for its breathtaking views, tea estates, hikes, and the iconic Nine Arch Bridge. Perfect for adventure lovers looking to scale Ella Rock or hike up Little Adam's Peak.",
        descriptionSi: "සුන්දර දර්ශන, තේ වතු, සහ සුප්‍රසිද්ධ ආරුක්කු නවයේ පාලම නිසා ප්‍රසිද්ධ කඳුකර නගරයකි. ඇල්ල රොක් සහ පුංචි ශ්‍රී පාදය තරණය කිරීමට කැමති අයට කදිම තැනකි.",
        descriptionTa: "மூடுபனி படர்ந்த மலை கிராமம், அழகிய காட்சிகள், தேயிலைத் தோட்டங்கள் மற்றும் புகழ்பெற்ற ஒன்பது வளைவு பாலம் ஆகியவற்றிற்கு பிரபலமானது. எல்ல பாறை அல்லது சிறிய ஆதாமின் சிகரத்தை ஏற விரும்புவோருக்கு ஏற்றது.",
        highlights: ["Nine Arch Bridge Train Crossing", "Little Adam's Peak Hike", "Ella Rock Scenic Trek", "Ravana Waterfalls viewpoint"],
        highlightsSi: ["ආරුක්කු නවයේ පාලම සහ දුම්රිය", "පුංචි ශ්‍රී පාද තරණය", "ඇල්ල රොක් දුෂ්කර ගමන", "රාවණා ඇල්ල දිය ඇල්ල"],
        highlightsTa: ["ஒன்பது வளைவு பாலம் ரயில் பயணம்", "சிறிய ஆதாமின் சிகர மலையேற்றம்", "எல்ல பாறை உச்சிப் பயணம்", "இராவணன் நீர்வீழ்ச்சி"],
        priceMin: 1500,
        priceMax: 5000,
        latitude: 6.8667,
        longitude: 81.0466
    },
    {
        id: "kandy",
        name: "Kandy Sacred City",
        nameSi: "මහනුවර පූජනීය නගරය",
        nameTa: "கண்டி புனித நகரம்",
        region: "Hill Country",
        regionSi: "කඳුකර ප්‍රදේශය",
        regionTa: "மலை நாடு",
        budget: "midRange",
        category: "historical",
        image: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=800&auto=format&fit=crop&q=60",
        description: "The last royal capital of Sri Lankan kings, nestled around a picturesque central lake. Home to the Temple of the Sacred Tooth Relic, Kandy is the spiritual heartland of Sri Lanka and host to the grand Esala Perahera.",
        descriptionSi: "ශ්‍රී ලංකාවේ අවසාන රාජධානියයි. ශ්‍රී දන්ත ධාතූන් වහන්සේ වැඩසිටින මාළිගාව පිහිටි මහනුවර නගරය, ඇසළ පෙරහැර මංගල්‍යය පවත්වනු ලබන පූජනීය නගරයයි.",
        descriptionTa: "இலங்கை மன்னர்களின் கடைசி அரச தலைநகரம், அழகிய ஏரியைச் சுற்றி அமைந்துள்ளது. புனித தத்துவக் கோவில் அமைந்துள்ள கண்டி நகரம், இலங்கையின் ஆன்மீக மையமாகும்.",
        highlights: ["Temple of the Tooth Relic (Dalada Maligawa)", "Royal Botanic Gardens, Peradeniya", "Kandy Lake Scenic Boardwalk", "Traditional Kandyan Dance Show"],
        highlightsSi: ["ශ්‍රී දන්ත ධාතු මන්දිරය", "පේරාදෙණිය රාජකීය උද්භිද උද්‍යානය", "නුවර වැව රවුම", "උඩරට සාම්ප්‍රදායික නැටුම් සංදර්ශන"],
        highlightsTa: ["புнить பல் கோவில் (திலதா மாளிகை)", "பேராதனை அரச தாவரவியல் பூங்கா", "கண்டி ஏரி நடைபாதை", "பாரம்பரிய கண்டி நடன நிகழ்ச்சி"],
        priceMin: 2000,
        priceMax: 6000,
        latitude: 7.2906,
        longitude: 80.6337
    },
    {
        id: "colombo",
        name: "Colombo Metropolis",
        nameSi: "කොළඹ මහා නගරය",
        nameTa: "கொழும்பு பெருநகரம்",
        region: "West Coast",
        regionSi: "බටහිර වෙරළ තීරය",
        regionTa: "மேற்கு கடற்கரை",
        budget: "midRange",
        category: "historical",
        image: "https://images.unsplash.com/photo-1565017228303-3f9f8702e5a3?w=800&auto=format&fit=crop&q=60",
        description: "A bustling commercial hub blending colonial architecture with towering modern skyscrapers. Offers colorful street markets in Pettah, serene temples like Gangaramaya, and delicious street food along Galle Face Green.",
        descriptionSi: "යටත් විජිත ගෘහ නිර්මාණ ශිල්පය සහ නවීන අහස උසට නැඟි ගොඩනැගිලි මුසුවූ අගනුවරයි. පිටකොටුවේ විචිත්‍රවත් වෙළඳපොල සහ ගාලු මුවදොර පිටිය මෙහි ප්‍රධාන ආකර්ෂණ වේ.",
        descriptionTa: "துடிப்பான வணிக மையம், காலனித்துவ கட்டிடக்கலை மற்றும் நவீன வானளாவிய கட்டிடங்களை இணைக்கிறது. பெட்டா வீதிச் சந்தைகள் மற்றும் காலி முகத்திடல் தெரு உணவுகளுக்குப் பெயர் பெற்றது.",
        highlights: ["Galle Face Green Sunset Promenade", "Gangaramaya Temple", "Lotus Tower Observation", "Pettah Floating Market Walk"],
        highlightsSi: ["ගාලු මුවදොර සන්ධ්‍යා සක්මන", "ගංගාරාම විහාරස්ථානය", "නෙළුම් කුළුණ නැරඹුම් මැදිරිය", "පිටකොටුව පාවෙන වෙළඳපොල"],
        highlightsTa: ["காலி முகத்திடல் சூரிய அஸ்தமன உலா", "கங்காராமய கோவில்", "தாமரை கோபுரம் அவதானிப்பு", "பெட்டா மிதக்கும் சந்தை"],
        priceMin: 1000,
        priceMax: 5000,
        latitude: 6.9271,
        longitude: 79.8612
    },
    {
        id: "yala",
        name: "Yala National Park",
        nameSi: "යාල ජාතික උද්‍යානය",
        nameTa: "யால தேசிய பூங்கா",
        region: "Southern Wilds",
        regionSi: "දකුණු වනගත කලාපය",
        regionTa: "தெற்கு வனப்பகுதி",
        budget: "luxury",
        category: "nature",
        image: "https://images.unsplash.com/photo-1581888227599-779811939961?w=800&auto=format&fit=crop&q=60",
        description: "Sri Lanka's premier wildlife sanctuary, hosting one of the highest densities of leopards in the world. Visitors can enjoy thrilling jeep safaris to spot wild elephants, sloth bears, and vibrant birdlife.",
        descriptionSi: "ශ්‍රී ලංකාවේ ප්‍රමුඛතම වනජීවී අභයභූමියකි. ලොව වැඩිම දිවියන් ගහණයක් වෙසෙන මෙහි අලි ඇතුන්, වළසුන් සහ කුරුල්ලන් නැරඹීමට ජීප් රථ සෆාරි පහසුකම් ඇත.",
        descriptionTa: "இலங்கையின் முதன்மையான வனவிலங்கு சரணாலயம், உலகின் அதிகப்படியான சிறுத்தைகளைக் கொண்டுள்ளது. யானைகள், கரடிகள் மற்றும் பறவைகளைக் காண ஜீப் சஃபாரி வசதிகள் உள்ளன.",
        highlights: ["Leopard Spotting Safari", "Sloth Bear & Elephant sightings", "Sithulpawwa Rock Temple trek", "Scenic Coastal sand dunes"],
        highlightsSi: ["කොටි නැරඹීමේ සෆාරි ගමන්", "වලසුන් සහ අලි ඇතුන් දැකබලා ගැනීම", "සිතුල්පව්ව ඓතිහාසික විහාරය", "සුන්දර වෙරළබඩ වැලි කඳු"],
        highlightsTa: ["சிறுத்தை பார்க்கும் சஃபாரி பயணம்", "கரடி மற்றும் யானைகள் தரிசனம்", "சிதுல்பவ்வ பாறை கோவில்", "கடற்கரை மணல் மேடுகள்"],
        priceMin: 12000,
        priceMax: 25000,
        latitude: 6.3694,
        longitude: 81.5208
    }
];
const defaultTours = [
    {
        id: "t1",
        title: "Sigiriya Fortress Guided Climbing Tour",
        image: "https://images.unsplash.com/photo-1586861635167-e5223aadc9fe?w=400&auto=format&fit=crop&q=60",
        duration: "4 Hours",
        pricePerPerson: 4500,
        rating: 4.8,
        reviewsCount: 124,
        description: "Scale the eighth wonder of the world with an expert local historian. Includes entrance ticket assistance, guided tour of gardens, frescoes, mirror wall and summit palace, plus fresh king coconut drink at the exit.",
        availableTimes: ["06:30 AM", "08:30 AM", "03:30 PM"]
    },
    {
        id: "t2",
        title: "Ella Nine Arch Bridge & Tea Plantation Trek",
        image: "https://images.unsplash.com/photo-1542856391-010fb87dcfed?w=400&auto=format&fit=crop&q=60",
        duration: "6 Hours",
        pricePerPerson: 2500,
        rating: 4.9,
        reviewsCount: 89,
        description: "Hike through lush emerald tea estates, watch local tea pluckers at work, explore the Nine Arch Bridge, and wait for the iconic blue train to cross the arches. Top off with a tea-tasting session at an active factory.",
        availableTimes: ["08:00 AM", "01:00 PM"]
    },
    {
        id: "t3",
        title: "Mirissa Deep Sea Whale Watching Excursion",
        image: "https://images.unsplash.com/photo-1568430462989-4b16f61f2cf6?w=400&auto=format&fit=crop&q=60",
        duration: "5 Hours",
        pricePerPerson: 8500,
        rating: 4.7,
        reviewsCount: 202,
        description: "Set sail in a comfortable safety-approved vessel from Mirissa Harbour. Spot massive Blue Whales, Sperm Whales, Spinner Dolphins, and turtles in their natural habitat. Light breakfast and seasickness tablets provided.",
        availableTimes: ["06:15 AM"]
    },
    {
        id: "t4",
        title: "Yala National Park Afternoon Safari Drive",
        image: "https://images.unsplash.com/photo-1581888227599-779811939961?w=400&auto=format&fit=crop&q=60",
        duration: "5 Hours",
        pricePerPerson: 15000,
        rating: 4.6,
        reviewsCount: 167,
        description: "Hop into an open-top 4x4 safari jeep with an expert wildlife tracker. Target the golden hours when leopards emerge onto rocky outcrops, elephants bath in water basins, and crocodiles sunbathe by the lakes.",
        availableTimes: ["02:00 PM"]
    }
];
const defaultBlogPosts = [
    {
        title: "The Ultimate Guide to Sri Lankan Train Travel",
        author: "Elena Rostova",
        role: "Travel Blogger",
        date: "2026-06-15",
        category: "Transport",
        snippet: "Everything you need to know about booking tickets, finding the best side of the train, and capturing the beautiful Ella to Kandy train ride.",
        content: "The train journey from Kandy to Ella is frequently cited as one of the most beautiful train rides in the entire world. Windswept hills, endless emerald tea plantations, tumbling waterfalls, and mist-wrapped mountains await you. To make the most of this journey, we recommend booking a 2nd Class Reserved seat. Unlike 1st class, in 2nd class you can open the windows and doors to feel the cool breeze and capture incredible photographs. Don't forget to purchase some hot, crispy 'vadai' and fresh sliced pineapple from local vendors who board the train at intermediate stations!",
        likes: 342
    },
    {
        title: "10 Sri Lankan Foods You Must Try Before You Leave",
        author: "Chef Kusal Perera",
        role: "Local Gastronomy Guide",
        date: "2026-06-20",
        category: "Food",
        snippet: "From crispy egg hoppers and spicy pol sambol to fragrant sour fish curry. Prepare your palate for an explosion of spices and coconut milk.",
        content: "Sri Lankan cuisine is a celebration of spices, fresh coconut milk, and rice. The standout dish is undoubtedly Hoppers (Appa) – bowl-shaped pancakes made from fermented rice flour batter and coconut milk, crispy on the edges and soft in the middle. Try it with a soft-boiled egg in the center (Egg Hopper) paired with fiery Pol Sambol (ground coconut, chili, onion, and lime). Another absolute staple is Sour Fish Curry (Ambul Thiyal), cooked in black pepper and dried goraka fruit which gives it a distinct tangy, dark profile that preserves the fish naturally.",
        likes: 512
    },
    {
        title: "How to Safely Climb Ella Rock: A Solo Backpacker Guide",
        author: "Marcus Vance",
        role: "Backpacker",
        date: "2026-06-22",
        category: "Adventure",
        snippet: "A detailed step-by-step route to avoid scammers, find the right turnoffs near the railway tracks, and secure the best summit panoramas.",
        content: "Climbing Ella Rock is a fantastic adventure, but the trail is notorious for having false markers and locals offering 'help' to navigate for a hefty fee. Start early (around 5:30 AM) to beat both the heat and the mist. Walk along the railway tracks starting from Ella station towards Kithaella. Look out for a small bridge around marker 166 1/2. Turn left immediately after the bridge and cross the stream. Follow the path through the high grass and tea bushes. Keep ascending, and do not take paths leading back down. The final push is steep but rewarding, offering a 360-degree view of the Ella Gap.",
        likes: 198
    }
];
const defaultReviews = [
    {
        destinationId: "sigiriya",
        author: "Sarah Connor",
        rating: 5,
        comment: "Absolutely breathtaking! Getting there at 7 AM is highly recommended to beat the crowds and heat. The views from the top are worth every single step.",
        date: "2026-06-20",
        verified: true
    },
    {
        destinationId: "ella",
        author: "John Doe",
        rating: 4,
        comment: "Ella is wonderful and so green. The hike up Little Adam's Peak was easy, but the Nine Arch Bridge was crowded. Watch out for train timings!",
        date: "2026-06-22",
        verified: true
    },
    {
        destinationId: "galle",
        author: "Amelie Poulain",
        rating: 5,
        comment: "Felt like walking through a southern European seaside village but with warm tropical wind. Excellent coffee shops inside the Fort walls.",
        date: "2026-06-21",
        verified: false
    }
];
const defaultChatMessages = [
    {
        author: "Sophia G.",
        role: "Traveler",
        avatar: "👩‍🦰",
        message: "Hi everyone! Is it safe to travel to Ella right now? I heard there were heavy rains last night. Are the trains running normally?",
        timestamp: "2026-06-24T08:30:00Z",
        channel: "general",
        replies: [
            {
                id: "cr1",
                author: "Chathura Bandara",
                role: "Local Guide",
                avatar: "👨",
                message: "Hi Sophia! The trains are running, but with some minor delays (about 30-45 mins) due to speed limits. I recommend taking the morning train as afternoon showers are more common.",
                timestamp: "2026-06-24T08:45:00Z"
            },
            {
                id: "cr2",
                author: "Liam K.",
                role: "Traveler",
                avatar: "👱",
                message: "I am in Ella right now! It did rain hard last night, but the sun is shining today. The hike to Little Adam's Peak was muddy but totally fine. Just wear shoes with good grip!",
                timestamp: "2026-06-24T09:12:00Z"
            }
        ]
    },
    {
        author: "David Miller",
        role: "Traveler",
        avatar: "🧔",
        message: "Can anyone recommend a good boutique accommodation near Galle Fort that is walking distance to the lighthouse?",
        timestamp: "2026-06-23T15:20:00Z",
        channel: "general",
        replies: [
            {
                id: "cr3",
                author: "Anuka Perera",
                role: "Local Guide",
                avatar: "👨‍🦱",
                message: "Hi David, check out Fort Bazaar or The Galle Fort Hotel. Both are historic properties inside the fort and less than a 5-minute walk to the lighthouse. Booking in advance is highly recommended!",
                timestamp: "2026-06-23T16:05:00Z"
            }
        ]
    }
];
const defaultAlerts = [
    {
        destinationId: "ella",
        type: "weather",
        title: "Heavy Rainfall Warning",
        message: "Monsoon rains are causing slippery trails at Ella Rock. Hikes are advised before 10 AM only. Carry proper rain gear and expect lightning in the evenings.",
        severity: "warning",
        date: new Date().toISOString().split("T")[0]
    },
    {
        destinationId: "ella",
        type: "road",
        title: "Ella-Wellawaya Road Lane Closure",
        message: "Minor rockfall near Ravana Ella has restricted traffic to a single lane. Expect 20-30 min delays for transport arriving from the South Coast.",
        severity: "info",
        date: new Date().toISOString().split("T")[0]
    },
    {
        destinationId: "sigiriya",
        type: "safety",
        title: "Wasp Activity Near Summit",
        message: "High wasp activity warning near the lion claws climbing zone. Visitors are requested to maintain silence and avoid wearing bright yellow clothing.",
        severity: "warning",
        date: new Date().toISOString().split("T")[0]
    },
    {
        destinationId: "all",
        type: "weather",
        title: "South-West Monsoon Active",
        message: "Sea conditions along South and South-West coasts (Mirissa, Hikkaduwa) are rough. Boat safaris may experience sudden cancellations. Please check with coordinators.",
        severity: "warning",
        date: new Date().toISOString().split("T")[0]
    }
];
async function connectDB() {
    const MONGO_URI = process.env.MONGO_URI || "mongodb://127.0.0.1:27017/tipgo_srilanka";
    try {
        console.log("Connecting to MongoDB...");
        mongoose_1.default.set("bufferCommands", false);
        const conn = await mongoose_1.default.connect(MONGO_URI, {
            serverSelectionTimeoutMS: 5000 // 5 seconds timeout
        });
        console.log(`MongoDB Connected: ${conn.connection.host}`);
        // Self-seeding logic
        await seedDatabase();
    }
    catch (error) {
        console.error(`Database Connection Error: ${error.message}`);
        process.exit(1);
    }
}
async function seedDatabase() {
    try {
        // 0. Seed Admin User
        const adminUser = await User_1.default.findOne({ email: "admin@tipgo.lk" });
        if (!adminUser) {
            const salt = await bcryptjs_1.default.genSalt(10);
            const passwordHash = await bcryptjs_1.default.hash("admin123", salt);
            const newAdmin = new User_1.default({
                name: "TipGo Admin",
                email: "admin@tipgo.lk",
                passwordHash,
                role: "admin",
                preferences: [],
                savedFavorites: {
                    destinations: [],
                    accommodations: [],
                    activities: [],
                },
                emailAlerts: true
            });
            await newAdmin.save();
            console.log("Seeded default admin user: admin@tipgo.lk / admin123");
        }
        // 1. Seed Destinations
        const destCount = await Destination_1.default.countDocuments();
        if (destCount === 0) {
            await Destination_1.default.insertMany(defaultDestinations);
            console.log("Database seeded with default destinations.");
        }
        // 2. Seed Tours
        const toursCount = await Tour_1.default.countDocuments();
        if (toursCount === 0) {
            await Tour_1.default.insertMany(defaultTours);
            console.log("Database seeded with default tours.");
        }
        // 3. Seed Blog Posts
        const blogCount = await BlogPost_1.default.countDocuments();
        if (blogCount === 0) {
            await BlogPost_1.default.insertMany(defaultBlogPosts);
            console.log("Database seeded with default blog posts.");
        }
        // 4. Seed Reviews
        const reviewCount = await Review_1.default.countDocuments();
        if (reviewCount === 0) {
            await Review_1.default.insertMany(defaultReviews);
            console.log("Database seeded with default reviews.");
        }
        // 5. Seed Chat Messages
        const chatCount = await ChatMessage_1.default.countDocuments();
        if (chatCount === 0) {
            await ChatMessage_1.default.insertMany(defaultChatMessages);
            console.log("Database seeded with default chat messages.");
        }
        // 6. Seed Travel Alerts
        const alertCount = await TravelAlert_1.default.countDocuments();
        if (alertCount === 0) {
            await TravelAlert_1.default.insertMany(defaultAlerts);
            console.log("Database seeded with default travel alerts.");
        }
    }
    catch (error) {
        console.error(`Database seeding failed: ${error.message}`);
    }
}
