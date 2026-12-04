# ✈️ AI Travel Planner

### Plan Smarter. Travel Better. Explore More.

An AI-powered travel planning platform that helps users create personalized travel itineraries, discover destinations, explore attractions, manage trip expenses, and collaborate with travel companions — all in one place.

\<p align="center">
&#x20; \<img src="[https://img.shields.io/badge/Next.js-14-black?logo=next.js](https://img.shields.io/badge/Next.js-14-black?logo=next.js)" />
&#x20; \<img src="[https://img.shields.io/badge/React-18-61DAFB?logo=react](https://img.shields.io/badge/React-18-61DAFB?logo=react)" />
&#x20; \<img src="[https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript](https://img.shields.io/badge/TypeScript-5-3178C6?logo=typescript)" />
&#x20; \<img src="[https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss](https://img.shields.io/badge/Tailwind_CSS-3-06B6D4?logo=tailwindcss)" />
&#x20; \<img src="[https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb](https://img.shields.io/badge/MongoDB-Database-47A248?logo=mongodb)" />
&#x20; \<img src="[https://img.shields.io/badge/OpenAI-API-412991?logo=openai](https://img.shields.io/badge/OpenAI-API-412991?logo=openai)" />
\</p>

---

## 🌍 Overview

AI Travel Planner is a full-stack web application designed to simplify travel planning through artificial intelligence and modern web technologies.

Users can provide their destination, travel dates, budget, companions, and activity preferences to generate personalized travel plans.

The platform combines AI-generated itineraries with destination information, interactive maps, weather updates, expense tracking, and collaborative planning tools to deliver a complete travel planning experience.

## ✨ Key Features

### 🤖 AI-Powered Travel Planning

- Generate personalized travel itineraries using AI.
- Organize activities into morning, afternoon, and evening schedules.
- Customize plans based on travel preferences and companions.
- Discover recommended attractions and experiences.
- Refine travel plans according to changing requirements.

### 📍 Destination Discovery

- Explore popular destinations.
- Discover tourist attractions and hidden places.
- Find local food and dining recommendations.
- View destination information and travel insights.
- Access location-based suggestions.

### 🗺️ Interactive Google Maps

- Explore destinations and nearby attractions.
- Visualize travel locations on interactive maps.
- Add and customize itinerary stops.
- Use location autocomplete for destination selection.

### 🌤️ Weather Information

- Retrieve destination weather information.
- View weather conditions while planning trips.
- Make better travel decisions using weather insights.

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

- Secure user authentication through Supabase.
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

| Technology      | Purpose                               |
| --------------- | ------------------------------------- |
| Next.js 14      | Full-stack application framework      |
| React.js        | User interface development            |
| TypeScript      | Type-safe development                 |
| Tailwind CSS    | Responsive styling                    |
| shadcn/ui       | Reusable UI components                |
| Supabase Auth   | Authentication and session management |
| MongoDB         | Application data storage              |
| Mongoose        | MongoDB object modeling               |
| OpenAI API      | AI-powered itinerary generation       |
| Google Maps API | Maps, places and autocomplete         |
| Unsplash API    | Destination images                    |
| OpenWeatherMap  | Weather information                   |
| Resend          | Email invitations                     |
| Vercel          | Application deployment                |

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

Create a `.env.local` file in the root directory.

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

# Resend Email Service (Optional)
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

## 🚀 Deployment

The application can be deployed using Vercel.

1. Push the project to GitHub.
2. Import the repository into Vercel.
3. Configure the required environment variables.
4. Deploy the application.
5. Configure authentication redirect URLs and external API settings for the deployed domain.
6. Verify database connectivity and application functionality.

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

---

\<p align="center">   \<b>Built with ❤️ using AI and modern web technologies.\</b>   \<br/>   Plan Smarter. Travel Better. ✈️ \</p>
