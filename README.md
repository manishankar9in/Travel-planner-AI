# ✈️ AI Travel Planner

### Plan Smarter. Travel Better. Explore More.

<p align="center">
  <a href="https://travelplannerai-six.vercel.app/"><strong>🌐 Live Demo</strong></a> |
  <a href="https://github.com/manishankar9in/AI-Travel-Planner"><strong>💻 GitHub Repository</strong></a>
</p>

<p align="center">
  <img src="https://img.shields.io/badge/Next.js-14-black?logo=next.js" alt="Next.js" />
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react" alt="React" />
  <img src="https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript" alt="TypeScript" />
  <img src="https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss" alt="Tailwind CSS" />
  <img src="https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb" alt="MongoDB" />
  <img src="https://img.shields.io/badge/OpenAI-API-412991?logo=openai" alt="OpenAI" />
</p>

---

## 🌍 Overview

AI Travel Planner is a full-stack web application designed to simplify travel planning using artificial intelligence and modern web technologies.

Users can enter their destination, travel dates, budget, companions, and activity preferences to generate personalized travel itineraries.

The platform brings together AI-powered itinerary generation, destination discovery, interactive maps, weather information, expense tracking, and collaborative travel planning in one place.

**Try the application:** https://travelplannerai-six.vercel.app/

## ✨ Key Features

### 🤖 AI-Powered Travel Planning
- Generate personalized travel itineraries using AI.
- Organize activities into morning, afternoon, and evening schedules.
- Customize plans based on travel preferences and companions.
- Discover recommended attractions and experiences.

### 📍 Destination Discovery
- Explore popular travel destinations.
- Discover tourist attractions and places to visit.
- Find local food and dining recommendations.
- View destination information and travel insights.

### 🗺️ Interactive Google Maps
- Explore destinations and nearby attractions.
- Visualize travel locations on interactive maps.
- Add and customize itinerary stops.
- Use location autocomplete for destination selection.

### 🌤️ Weather Information
- Retrieve destination weather information.
- View weather conditions while planning trips.
- Use weather insights to support travel decisions.

### 💰 Travel Expense Tracker
- Record and manage travel expenses.
- Organize spending throughout a trip.
- View expense summaries and metrics.
- Support multiple currencies.

### 👥 Collaborative Travel Planning
- Invite friends and travel companions through email.
- Collaborate on shared travel plans.
- Manage collaborators and invitations.
- Share travel plans with other users.

### 🌐 Community Travel Plans
- Explore publicly shared travel itineraries.
- Discover travel ideas from other users.
- Publish and share travel plans.
- Get inspiration from community experiences.

### 🔐 Authentication & User Management
- User authentication through Supabase.
- Email verification and account management.
- Forgot-password and password-reset workflows.
- Protected routes and authenticated API requests.

### 🎨 User Experience
- Responsive interface for desktop and mobile.
- Light and dark themes.
- Interactive components and smooth navigation.
- Personalized dashboard for managing travel plans.

---

## 🛠️ Technology Stack

| Technology | Purpose |
|---|---|
| Next.js 14 | Full-stack application framework |
| React.js | User interface development |
| TypeScript | Type-safe development |
| Tailwind CSS | Responsive styling |
| shadcn/ui | Reusable UI components |
| Supabase Auth | Authentication and session management |
| MongoDB | Application data storage |
| Mongoose | MongoDB object modeling |
| OpenAI API | AI-powered itinerary generation |
| Google Maps API | Maps, places and autocomplete |
| Unsplash API | Destination images |
| OpenWeatherMap | Weather information |
| Resend | Email invitations |
| Vercel | Application deployment |

---

## 🏗️ Project Architecture

The application follows a full-stack architecture using Next.js API routes to connect the frontend with external services and the database.

```text
AI-Travel-Planner/
│
├── app/
│   ├── (home)/              # Landing page
│   ├── api/                 # Backend API routes
│   │   ├── auth/
│   │   ├── expenses/
│   │   ├── feedback/
│   │   ├── invites/
│   │   ├── plans/
│   │   └── weather/
│   ├── auth/                # Authentication pages
│   ├── dashboard/           # User dashboard
│   ├── community-plans/     # Public travel plans
│   └── plans/               # Travel plan management
│
├── components/
│   ├── auth/
│   ├── dashboard/
│   ├── expenseTracker/
│   ├── home/
│   ├── plan/
│   ├── sections/
│   ├── settings/
│   └── ui/
│
├── contexts/                # Application contexts
├── hooks/                   # Custom React hooks
├── lib/
│   ├── auth/
│   ├── db/
│   ├── openai/
│   ├── places/
│   ├── supabase/
│   └── actions/
│
├── convex/                  # Existing Convex-related source files
├── public/                  # Static assets
├── middleware.ts            # Route protection
├── package.json
└── README.md
```

---

## ⚙️ Getting Started

Follow these steps to run the project locally.

### 1. Clone the Repository

```bash
git clone https://github.com/manishankar9in/AI-Travel-Planner.git
```

### 2. Navigate to the Project

```bash
cd AI-Travel-Planner
```

### 3. Install Dependencies

```bash
npm install
```

### 4. Configure Environment Variables

Create a `.env.local` file in the project root directory.

Add the required environment variables:

```env
# Supabase Authentication
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_ANON_KEY=
SUPABASE_SERVICE_ROLE_KEY=

# MongoDB Database
MONGODB_URI=

# OpenAI API
OPENAI_API_KEY=

# Google Maps
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=
NEXT_PUBLIC_GOOGLE_MAPS_MAP_ID=DEMO_MAP_ID

# Unsplash
UNSPLASH_ACCESS_KEY=

# OpenWeatherMap
OPEN_WEATHER_MAP_API_KEY=

# Resend Email Service
RESEND_API_KEY=
```

**Important:** Obtain API keys from their respective service providers. Never commit `.env.local` or expose secret keys in your GitHub repository.

### 5. Start the Development Server

```bash
npm run dev
```

### 6. Open in Browser

```text
http://localhost:3000
```

---

## 🔑 External Services

The project integrates with the following services:

- **Supabase:** User authentication and session management.
- **MongoDB Atlas:** Persistent application data storage.
- **OpenAI:** AI-powered travel itinerary generation.
- **Google Maps Platform:** Location discovery and interactive maps.
- **Unsplash:** Destination images.
- **OpenWeatherMap:** Weather information.
- **Resend:** Email invitation delivery.

---

## 🚀 Live Deployment

The application is deployed using Vercel.

**Live Application:** https://travelplannerai-six.vercel.app/

**GitHub Repository:** https://github.com/manishankar9in/AI-Travel-Planner

---

## 🔮 Future Enhancements

- Advanced AI-based travel recommendations.
- Improved itinerary optimization.
- More detailed budget forecasting.
- Additional travel booking integrations.
- Enhanced location-based recommendations.
- More intelligent travel assistance.

---

## 🤝 Contributing

Contributions, suggestions, and improvements are welcome.

1. Fork the repository.
2. Create a new feature branch.
3. Implement your changes.
4. Commit and push your changes.
5. Submit a pull request.

---

## 👨‍💻 Developer

**Mani Shankar Yellumgudla**

Computer Science Engineering (AI & ML)

- GitHub: [@manishankar9in](https://github.com/manishankar9in)
- Project Repository: [AI Travel Planner](https://github.com/manishankar9in/AI-Travel-Planner)
- Live Demo: [AI Travel Planner](https://travelplannerai-six.vercel.app/)

---

<p align="center">
  <strong>Built with ❤️ using AI and modern web technologies.</strong>
  <br />
  Plan Smarter. Travel Better. ✈️
</p>
