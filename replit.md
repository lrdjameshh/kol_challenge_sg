# HungryHub Staff Advocacy Web App

## Overview

This responsive web application for HungryHub's internal staff advocacy program aims to motivate employees to post on TikTok and Instagram about HungryHub restaurant experiences. It achieves this through weekly challenges, leaderboards, and rewards, fostering a team-based competitive environment. The project's vision is to leverage employee enthusiasm for organic social media promotion, enhancing HungryHub's brand presence and market reach. It supports a comprehensive bilingual experience (English/Thai) and robust content management.

## User Preferences

Preferred communication style: Simple, everyday language.

## System Architecture

### Frontend Architecture

The frontend is built with React and TypeScript, utilizing Vite for development and production builds. It employs a component-based architecture with Radix UI components styled using shadcn/ui and Tailwind CSS for custom theming. Wouter handles client-side routing, TanStack Query manages server state, and React Hook Form with Zod provides form validation.

### Backend Architecture

The backend is developed with Node.js and Express.js in TypeScript, following a RESTful API pattern. It uses a dual-database architecture:
- **PostgreSQL (Neon)**: Primary database for all data, managed via Drizzle ORM. Source of truth for leaderboards and existing queries.
- **MongoDB**: Secondary database for Posts collection only, enabling easy access for n8n and external automation tools.

The database schema is centralized in `shared/schema.ts`. ESBuild is used for server bundling.

### Key Features and Design Decisions

-   **Bilingual Implementation**: Full English/Thai translation with dynamic language toggle and real-time switching without page refresh.
-   **Team-Based Competition**: Focus on team-only competition for rewards, eliminating individual leaderboards and cash rewards.
-   **Dynamic Challenges**: Database-driven weekly challenges with varying requirements, tips, and judging criteria, revealed based on Bangkok timezone. Includes bonus challenges like "Reply to Comment" for interactive content creation and main challenges like "Hook Me Up" focusing on scroll-stopping hooks.
-   **Comprehensive Points System**: Simple 1:1 points calculation where points = views (direct mapping). Posts are calculated and totals updated via automated scheduler.
-   **Prize Distribution System**: Admin interface for managing and distributing prizes based on team standings, with smart challenge filtering.
-   **Social Media Accounts Management**: Team-based system for tracking social accounts with platform selection and bonus multipliers.
-   **Role-Based Access Control**: Admin panel access is restricted to specific users.
-   **UI/UX**: Features entertaining UX elements like animated titles, gradient buttons, hover effects, and a professional tabbed interface for resources.
-   **Image Handling**: File upload functionality for profile images using object storage with a 5MB limit.
-   **n8n Webhook Integration**: Admin "Check Posts" button sends all post data to n8n webhook at https://n8n.hungryhub.com/webhook/KOL_campaign for external processing.
-   **Production Cache Fix**: Leaderboard queries configured with 60-second staleTime and refetch triggers to ensure fresh data in production (previously cached indefinitely causing stale leaderboards).

### Database Schema

The core entities are Users, Challenges, Posts, and Departments, structured relationally to support complex management workflows.

### Prize Distribution System

**Weekly Challenge Winners (Team-based):**
- Week 1: Marketing team (Winner of Weekly Challenge)
- Week 2: Status unknown
- Week 3: Sit team (Winner of Weekly Challenge)

**Prize Distribution System:**
- Weekly Challenge Winner: Spa ½ Day / สปาครึ่งวัน (Week 3: Marketing team with 11,500 points for "All you can eat" + "Let's Go Viral" challenges)
- Challenge & Bonus Challenge Winner: Lunch on HH / สนับสนุนมื้อกลางวันโดย Hungry Hub (Week 3: Marketing team - ทีมที่ชนะทั้งชาเลนจ์หลักและชาเลนจ์โบนัสมากที่สุด)
- Evaluation: Based on combined main challenge and bonus challenge performance

### API Endpoints

Standard RESTful API endpoints for managing users, challenges, posts, and leaderboards (individual and team).

### Frontend Pages

Homepage, Leaderboard, Submit Post, Resources (Content Creation Tools, Tips & Best Practices, Campaign Guidelines), and Challenges (renamed from Rewards, with weekly structure).

## External Dependencies

### Frontend Dependencies

-   **UI Libraries**: Radix UI
-   **State Management**: TanStack Query
-   **Form Handling**: React Hook Form, Zod
-   **Styling**: Tailwind CSS, class-variance-authority
-   **Date Handling**: date-fns

### Backend Dependencies

-   **Database**: Neon serverless PostgreSQL
-   **ORM**: Drizzle ORM (with PostgreSQL adapter)
-   **Validation**: Zod
-   **Session Management**: Connect-pg-simple