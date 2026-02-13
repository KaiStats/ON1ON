# ON1ON.Live - Implementation Guide

## Overview

ON1ON.Live is a comprehensive AI-powered business intelligence platform designed specifically for Las Vegas food truck operators. This guide provides complete information about the implementation, features, and architecture.

## Tech Stack

- **Frontend**: React 18+ with TypeScript, Vite
- **Styling**: Tailwind CSS with custom Vegas-themed design system
- **Backend**: Supabase (PostgreSQL database, Authentication, Edge Functions, Storage)
- **Payments**: Stripe (Subscriptions, Customer Portal)
- **Charts**: Recharts for data visualization
- **AI/ML**: OpenAI GPT-4, Anthropic Claude, Custom rules engine
- **APIs**: OpenWeather, Tavily Search, Vegas event data

## Project Structure

```
/src
  /components          # Reusable UI components
    /auth             # Login/Signup forms
  /contexts           # React contexts (Auth)
  /hooks              # Custom React hooks
  /lib                # Core libraries and utilities
    /ai               # AI analysis engines
    /database         # Database query helpers
    /integrations     # External API connectors
  /pages              # Main application pages
    Dashboard.tsx     # User dashboard with widgets
    Analytics.tsx     # Analytics & charts page
    Settings.tsx      # Account settings (5 tabs)
    Pricing.tsx       # Pricing page with ROI calculator
    LandingPage.tsx   # Marketing landing page
    MyReports.tsx     # Revenue scan reports
  /services           # Business logic services
    /ai               # AI service modules
  App.tsx             # Main app router
  main.tsx            # App entry point

/supabase
  /functions          # Edge functions
  /migrations         # Database migrations

/public               # Static assets
```

## Key Features Implemented

### 1. Landing Page
- Hero section with compelling value proposition
- How It Works section (3-column explainer showcasing AI capabilities)
- 6-step process visualization
- Pricing section with 3 tiers
- Data transparency section (12 data sources)
- ROI calculator
- Testimonials with verified badges
- Comprehensive FAQ (7 questions)
- Trust badges and guarantees

### 2. Authentication
- Email/password authentication via Supabase Auth
- Protected routes with middleware
- Session management
- Password reset flow
- Email verification

### 3. Dashboard
- **KPI Cards**: Monthly revenue, potential loss, active recommendations, ROI
- **Revenue Leaks Widget**: Displays underpriced items with suggested fixes
- **Upcoming Opportunities**: Event calendar with permit status and revenue potential
- **Recent Insights**: AI-generated insights by category (revenue, location, permit)
- **Quick Actions**: Run analysis, upload data, view reports, view analytics

### 4. Analytics Page
- **Date Range Filters**: Week, month, quarter, year
- **Location Filters**: Filter by specific locations
- **Revenue Trend Chart**: Line graph showing daily revenue
- **Location Performance**: Bar chart comparing revenue by location
- **Weather Impact**: Bar chart showing avg revenue by weather condition
- **Menu Item Analysis**: Pie chart showing sales distribution
- **Export to CSV**: Download analytics data

### 5. Settings Page (5 Tabs)
- **Profile**: Edit truck name, phone, email (read-only)
- **Subscription**: View plan, usage metrics, manage billing, upgrade/downgrade
- **Integrations**: Connect POS systems (Square, Clover, Toast)
- **Notifications**: Email/SMS preferences, weekly reports, permit reminders
- **Data & Privacy**: Export data, delete account, privacy links

### 6. Pricing Page
- Three pricing tiers with feature comparison
- Monthly/Annual billing toggle (2 months free on annual)
- Interactive ROI calculator with live calculations
- Guarantees section (30-day money-back, 3x ROI, cancel anytime)
- Pricing-specific FAQ

### 7. Stripe Integration
- Subscription checkout via Edge Functions
- Customer portal for billing management
- Webhook handlers for subscription events
- Multiple pricing tiers support

### 8. Database Schema
Tables implemented:
- `user_profiles` - User account information
- `stripe_user_subscriptions` - Subscription status
- `revenue_scans` - Analysis results
- `revenue_data` - Historical revenue data
- `food_truck_data` - Truck information and menu
- `ai_analyses` - AI-generated insights
- `market_intelligence_cache` - Cached market data
- `permit_predictions` - Permit compliance tracking
- `demo_requests` - Demo booking requests

### 9. API Integrations (Stubs Created)
- **Weather API**: OpenWeather integration for weather impact analysis
- **Events API**: Vegas event calendar scraping and ranking
- **POS Connectors**: Square, Clover, Toast integration classes
- **Market Intelligence**: Competitor pricing and market data

### 10. AI Analysis Engine
- **Hybrid Analyzer**: Combines rules-based and AI-enhanced analysis
- **Vegas Rules Engine**: 60+ built-in rules for instant analysis
- **Revenue Leak Detection**: Identifies underpriced items and missed opportunities
- **Location Optimization**: Recommends high-revenue parking spots
- **Permit Tracking**: Monitors compliance and expiration dates
- **Event Matching**: Finds relevant opportunities for your truck type

## Environment Variables

Required in `.env`:
```
# Supabase
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_anon_key

# Stripe
VITE_STRIPE_PUBLISHABLE_KEY=your_stripe_key

# AI Services (Optional - has fallbacks)
VITE_OPENAI_API_KEY=your_openai_key
VITE_ANTHROPIC_API_KEY=your_anthropic_key
VITE_TAVILY_API_KEY=your_tavily_key

# External APIs (Optional)
VITE_OPENWEATHER_API_KEY=your_weather_key
```

## Database Query Helpers

All database operations use type-safe helper functions in `/src/lib/database/queries.ts`:

- `getUserProfile(userId)` - Fetch user profile
- `updateUserProfile(userId, data)` - Update profile
- `getSubscription(userId)` - Get subscription status
- `getFoodTruckData(userId)` - Get truck data
- `createAnalysis(userId, data)` - Save analysis results
- `getRecentAnalyses(userId, limit)` - Fetch recent analyses
- `insertRevenueData(userId, data)` - Add revenue record
- `getRevenueData(userId, startDate, endDate)` - Fetch revenue data
- `createDemoRequest(data)` - Create demo booking
- `getRevenueScans(userId, limit)` - Get scan history
- `createRevenueScan(data)` - Create new scan
- `updateRevenueScan(scanId, data)` - Update scan
- `getMarketIntelligence(category)` - Get cached market data
- `cacheMarketIntelligence(category, data)` - Cache market data

## Routing

The app uses simple state-based routing:

**Public Routes:**
- `/` - Landing page
- `/pricing` - Pricing page
- `/signup` - Sign up
- `/login` - Login

**Protected Routes (require auth):**
- `/dashboard` - Main dashboard
- `/my-reports` - Revenue scan reports
- `/analytics` - Analytics & charts
- `/settings` - Account settings

**Dev Routes:**
- `/test` - Testing page (dev only)
- `/diagnostic` - Diagnostic tools

## Running Locally

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables in `.env`

3. Run development server:
```bash
npm run dev
```

4. Build for production:
```bash
npm run build
```

5. Preview production build:
```bash
npm run preview
```

## Supabase Edge Functions

Deployed edge functions:
- `stripe-checkout` - Create Stripe checkout session
- `stripe-webhook` - Handle Stripe webhooks
- `customer-portal` - Create customer portal session
- `ai-revenue-analysis` - Run AI analysis (serverless)
- `ai-unified-service` - Unified AI service endpoint

## Design System

Color palette:
- Primary: `#00FF88` (Vegas Neon Green)
- Secondary: `#00D9FF` (Vegas Neon Cyan)
- Accent: `#FF6B9D` (Pink)
- Warning: `#FFC233` (Gold)
- Background: `#0a0a0a` to `#1a1a2e` (Dark gradient)

Typography:
- System fonts with fallbacks
- Bold headings
- Clear hierarchy

Components:
- Glassmorphism effects
- Neon glow shadows
- Smooth transitions
- Mobile-first responsive

## Security

- Row Level Security (RLS) enabled on all tables
- Environment variables never exposed to client
- Stripe webhook signature verification
- Input validation on all forms
- Protected routes require authentication
- No sensitive data in client-side code

## Performance

Optimization strategies:
- Code splitting by route
- Lazy loading for charts
- Image optimization
- Efficient database queries with indexes
- Client-side caching
- Debounced user inputs

## Testing

Test areas to focus on:
1. Authentication flow (signup, login, logout)
2. Subscription checkout and management
3. Dashboard data loading
4. Analytics chart rendering
5. Settings page tab switching
6. Mobile responsiveness
7. Form validation
8. Error handling

## Deployment

Deploy to Vercel/Netlify:

1. Connect repository
2. Set environment variables
3. Build command: `npm run build`
4. Output directory: `dist`
5. Deploy!

Supabase is already deployed and configured.

## Next Steps

Features ready for enhancement:
1. Add actual location map (Google Maps API)
2. Implement real POS integrations
3. Connect OpenWeather API
4. Build event scraping system
5. Add email notification system
6. Implement advanced analytics
7. Add mobile app (React Native)
8. Build admin dashboard

## Support

For questions or issues:
- Documentation: `/docs`
- Email: support@on1on.live
- In-app chat (coming soon)

## License

Proprietary - © 2024 ON1ON.Live
