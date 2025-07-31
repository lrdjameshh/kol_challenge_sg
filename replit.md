# HungryHub Staff Advocacy Web App

## Overview

This is a responsive web application for HungryHub's internal staff advocacy program. The app motivates employees to post on TikTok and Instagram about HungryHub restaurant experiences through weekly challenges, leaderboards, and rewards.

## Recent Changes

**July 31, 2025 - Complete Bilingual Website (English/Thai) with File Upload System**
- **Full Bilingual Implementation:** Implemented comprehensive Thai/English translation system covering entire website including navigation, home page, leaderboard, submit forms, and all UI components
- **Complete Resources Page Translation:** All 12 component descriptions on Resources page now properly translated to Thai with accurate descriptions for every tool (CapCut, Canva, Picsart, HungryHub assets, etc.)
- **Dynamic Language Toggle:** Added professional language toggle with flag icons positioned in header next to profile for easy access on desktop and mobile
- **Extensive Translation Database:** Created comprehensive translation system with 120+ translated phrases covering all website content, user interactions, and component descriptions
- **File Upload Integration:** Enhanced registration form with proper file upload functionality for profile images using object storage with 5MB file limit
- **Real-time Language Switching:** Users can instantly switch between English and Thai with all content updating dynamically without page refresh - no English text remains visible when Thai is selected
- **Mobile-Friendly Multilingual:** Language toggle properly integrated into mobile menu ensuring consistent bilingual experience across all devices

**July 28, 2025 - Complete Prize Distribution System with Admin Interface**
- **Fixed Prize Distribution Functionality:** Resolved database schema issues with team name storage and API parameter mapping for successful prize distribution
- **Enhanced Admin Interface:** Added comprehensive "Distribute Rewards" tab showing team standings with points rankings and easy prize distribution workflow
- **Smart Challenge Filtering:** Submit Post form now automatically hides challenges from weeks where prizes have already been distributed
- **Prize Winners Display:** Leaderboard page shows distributed prizes and winning teams under Team Rankings section with visual indicators
- **Database Schema Updates:** Modified prizes table to use winner_team_name (text) instead of winner_team_id (integer) for better team name handling
- **Improved Error Handling:** Added detailed error logging and user feedback for prize distribution operations

**July 28, 2025 - Social Media Accounts System with Extended Platform Support**
- **Extended Platform Support:** Added Lemon8, Pantip, and Other to social media platform options for broader content submission coverage
- **Social Media Accounts System:** Implemented complete team-based social accounts management with platform selection, campaign creation tracking, and 1.5x bonus multiplier
- **Database-Driven Account Management:** Created social_accounts table with team ownership filtering and campaign-specific bonus status tracking
- **Enhanced Submit Form:** Integrated social account selection dropdown with "Add Account" dialog for seamless account registration during post submission
- **Automated Points Integration:** Updated points calculation system to use actual social account campaign status for accurate 1.5x multiplier application
- **Team-Filtered Accounts:** Users only see social accounts belonging to their department, ensuring proper team-based competition tracking

**July 28, 2025 - Complete Database-Driven System with Role-Based Access**
- **Database-Driven Architecture:** Implemented fully database-managed prize and distribution system with PostgreSQL persistence
- **Admin Database Management:** Created comprehensive admin interface for adding, editing, and deleting prizes directly through the web interface
- **CRUD Prize Operations:** Built complete Create, Read, Update, Delete functionality for prizes with form validation and error handling
- **Database Statistics Dashboard:** Added database statistics showing prize counts, distribution status, and weekly breakdowns
- **SQL Management Tools:** Provided direct database management guidance with SQL examples for advanced administration
- **Role-Based Access Control:** Restricted admin panel access to guillaume@hungryhub.com only with proper authentication checks
- **Challenge Database Integration:** Added 14 comprehensive template challenges to database with Primary/Bonus structure for all 7 weeks
- **Enhanced Challenge Schema:** Updated challenges table with detailed fields for platform, hashtags, requirements, tips, judging criteria, and rewards
- **Complete Challenge Management:** Built database-driven challenge system with week-based filtering and comprehensive display of all criteria
- **Time-Based Challenge Visibility:** Implemented Bangkok timezone-based challenge reveals (Sunday 3pm) with "Coming Soon" states for future weeks
- **Past Challenge Post Display:** Added post viewing for completed weeks showing all user submissions with social media links and approval status
- **API Enhancement:** Extended API with DELETE endpoints, challenge management, and enhanced error handling for complete system lifecycle
- **HungryHub Points System:** Implemented comprehensive database-driven points system with content type multipliers, engagement calculations, and new account bonuses
- **Points System Database:** Added pointsSystem table with configurable base points, view/engagement multipliers, minimum requirements, and penalty calculations
- **Database Schema:** Full prizes, prizeDistributions, challenges, and pointsSystem tables with relational structure supporting complex management workflows

**July 28, 2025 - Updated Hero Image and Completed Missions**
- **Mission 1 Complete:** Removed all template data from the application and documented counting mechanism
- **Mission 2 Complete:** Removed "Points" section from Campaign Overview on home page (now shows 3 cards instead of 4)
- **Mission 3 Complete:** Redesigned Leaderboard page to show only teams, removed individual leaderboard, added Latest Content Posts section with clickable social media links
- **New Mission:** Replaced hero section image with new HungryHub food spread image showing diverse dishes and culinary presentation
- Updated home page hero section to use authentic restaurant food photography instead of SVG illustration

**July 25, 2025 - Enhanced UX and Fixed Team Leaderboard**
- Fixed team leaderboard by implementing proper aggregation of user stats by department
- Added entertaining UX elements: animated bouncing titles, gradient buttons, hover effects
- Updated rewards page with new final reward list from user requirements
- Enhanced submit form with team competition messaging and improved styling
- Fixed post submission crash by adding points and rewards columns to database
- Removed hashtag and authenticity requirements from submission form per user request
- Added more engaging visual elements: pulse animations, gradient backgrounds, hover scales
- Redesigned home page with presentation text and hero image (later removed per user request)
- Added active challenges section with 3 template challenges and popup details
- Removed individual contributors section to focus on team competition
- Implemented interactive challenge cards with detailed requirements and tips
- Removed hero image from home page and improved layout design
- Created comprehensive Resources/Content Creation Tools page with 12 professional tools
- Added detailed tool descriptions, features, links, and getting started guides
- Organized tools by category: Video Editing, Photo Editing, Design, Planning, etc.
- Redesigned Resources page with professional tabbed interface (Creation Tools, Tips & Best Practices, Campaign Guidelines)
- Renamed "Rewards" page to "Challenges" and restructured with weekly challenge layout
- Added weekly tabs structure with Week 1 challenges featuring "My Favorite Bite" and "Guess the Dish"
- Implemented challenge cards with platform suggestions, hashtags, and judging criteria
- Updated navigation throughout app to reflect Rewards→Challenges page rename
- Maintained rewards section at bottom of challenges page for comprehensive view

**July 24, 2025 - Database Integration**
- Migrated from in-memory storage to PostgreSQL database using Neon
- Updated storage layer from MemStorage to DatabaseStorage implementation
- Added database relations for users, sessions, posts, challenges, and departments
- Configured Drizzle ORM with Neon serverless PostgreSQL
- Successfully pushed database schema with `npm run db:push`
- All API endpoints now use persistent database storage
- Enhanced data integrity and persistence across application restarts

**July 14, 2025 - "Hungry Hub, Beyond the buffet" Team Competition**
- Implemented TEAM-ONLY competition "Hungry Hub, Beyond the buffet" for August 1 - September 15, 2025
- NO individual participation - teams compete for shared rewards
- Removed ALL cash rewards from challenges - replaced with "Team Points" system
- 11 people competing across 5 teams
- Team structure and member counts:
  - PPT Team (3 members)
  - Sales Team (2 members)  
  - Accounting and Ops Team (2 members)
  - Marketing Team (2 members)
  - Surasit & Mik (Founders) (2 members)
- Updated team-based reward structure:
  - Spa / Cinema Day (2p): 22 total
  - Rooftop Party: 1 party
  - Choose Your Team Snack: 1 team
  - Free Restaurant (Tier 1): 11 total
  - Bubble Tea / Coffee: 110 total (weekly drops)
  - Custom Medals: 5 total (for MVPs)
- Added team competition notices across all pages
- Updated leaderboard to emphasize team-only competition
- Modified homepage banner to show team competition details

**July 9, 2025 - Enhanced Challenges and Rewards**
- Added 3 new creative challenge templates:
  - Foodie Challenge Series (spicy food challenges, eating contests)
  - Behind the Scenes (kitchen magic, staff interactions)
  - Group Dining Experience (group bookings, social moments)
- Updated comprehensive reward structure with two categories:
  - Person-based rewards: Bubble tea, restaurant meals, cash-back, rooftop access, gift cards, surprise boxes, free subscriptions, extra day off, spa experiences
  - Team-based rewards: Team subscriptions, team recognition, team lunches, snack selection, team cash-back, staycations, restaurant partnerships
- Improved rewards page layout with 4-column grid for better mobile display
- Added informational banner explaining the new reward system

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with React and TypeScript using Vite as the build tool. It follows a modern component-based architecture with:

- **UI Framework**: React with TypeScript
- **Build Tool**: Vite for development and production builds
- **UI Components**: Radix UI components with shadcn/ui styling
- **Styling**: Tailwind CSS with custom theming for HungryHub branding
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack Query for server state management
- **Forms**: React Hook Form with Zod validation

### Backend Architecture

The backend uses Express.js with TypeScript in a RESTful API pattern:

- **Runtime**: Node.js with Express framework
- **Database**: Neon PostgreSQL with Drizzle ORM for persistent storage
- **Schema**: Centralized database schema in `shared/schema.ts` with relations
- **Storage**: DatabaseStorage implementation with full PostgreSQL integration
- **Build**: ESBuild for server bundling

### Development Environment

- **Hot Reload**: Vite dev server with HMR
- **Type Safety**: Full TypeScript coverage across client and server
- **Development Tools**: Replit integration with error overlay and cartographer

## Key Components

### Database Schema

The application uses four main entities:

1. **Users**: Staff members with departments and performance metrics
2. **Challenges**: Weekly preset challenges with requirements and rewards
3. **Posts**: User submissions with social media links and approval status
4. **Departments**: Team-based leaderboards and statistics

### API Endpoints

- `GET /api/users` - Retrieve all users
- `POST /api/users` - Create new user
- `GET /api/challenges` - Get all challenges
- `GET /api/challenges/active` - Get active challenges
- `POST /api/posts` - Submit new post
- `GET /api/leaderboard/individual` - Individual rankings
- `GET /api/leaderboard/team` - Department rankings

### Frontend Pages

1. **Homepage**: Hero section with weekly challenges and leaderboard previews
2. **Leaderboard**: Individual and team rankings with filtering
3. **Submit Post**: Form for submitting social media posts
4. **Resources**: Content creation guidelines and brand assets
5. **Rewards**: Reward structure and bonus information

## Data Flow

1. **User Authentication**: Simple form-based user identification by name and department
2. **Challenge Participation**: Users select preset challenges or create custom content
3. **Post Submission**: Social media links are submitted with required confirmations
4. **Approval Process**: Posts go through pending -> approved/rejected status
5. **Leaderboard Updates**: Automatic calculation of individual and team rankings
6. **Rewards Tracking**: Earnings and achievements are tracked per user

## External Dependencies

### Frontend Dependencies

- **UI Libraries**: Radix UI primitives for accessible components
- **State Management**: TanStack Query for server state caching
- **Form Handling**: React Hook Form with Zod validation
- **Styling**: Tailwind CSS with class-variance-authority
- **Date Handling**: date-fns for date formatting

### Backend Dependencies

- **Database**: Neon serverless PostgreSQL
- **ORM**: Drizzle ORM with PostgreSQL adapter
- **Validation**: Zod schema validation
- **Session Management**: Connect-pg-simple for session storage

## Deployment Strategy

The application is configured for deployment on Replit with:

- **Build Process**: Vite builds the client, ESBuild bundles the server
- **Environment**: NODE_ENV-based configuration
- **Database**: PostgreSQL connection via DATABASE_URL environment variable
- **Static Assets**: Served through Express with Vite middleware in development
- **Production**: Compiled client assets served from `/dist/public`

### Build Commands

- `npm run dev` - Development server with hot reload
- `npm run build` - Production build (client + server)
- `npm run start` - Production server
- `npm run db:push` - Database schema migration

The application uses a monorepo structure with shared TypeScript definitions and a unified build process optimized for the Replit environment.