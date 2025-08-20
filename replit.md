# HungryHub Staff Advocacy Web App

## Overview

This responsive web application for HungryHub's internal staff advocacy program aims to motivate employees to post on TikTok and Instagram about HungryHub restaurant experiences. It achieves this through weekly challenges, leaderboards, and rewards, fostering a team-based competitive environment. The project's vision is to leverage employee enthusiasm for organic social media promotion, enhancing HungryHub's brand presence and market reach. It supports a comprehensive bilingual experience (English/Thai) and robust content management.

## User Preferences

Preferred communication style: Simple, everyday language.

## HungryHub Branding Guidelines (Updated August 20, 2025)

### Brand Colors
- **Primary Red**: #DE272A (HSL: 354, 77%, 51%) - Pantone 1788 C
- **Secondary Dark Red**: #9E1D21 (HSL: 354, 68%, 37%)
- **Secondary Light Gray**: #CDCFCF (HSL: 0, 0%, 82%)
- **White**: #FFFFFF
- **Black**: #000000

### Typography Guidelines
- **Thai Text**: DB Ozone X (Bold for headlines, Medium for body text)
- **English Text**: Futura PT (Bold/Demi for headlines, Medium for body text)
- **Fallback Fonts**: Prompt for Thai, Helvetica Neue/Arial for English

### Logo Usage
- Primary logo with red diamond icon and "HungryHub" text
- Used in navigation header with h-8 sizing
- Maintains brand consistency across all pages

## System Architecture

### Frontend Architecture

The frontend is built with React and TypeScript, utilizing Vite for development and production builds. It employs a component-based architecture with Radix UI components styled using shadcn/ui and Tailwind CSS for custom theming. Wouter handles client-side routing, TanStack Query manages server state, and React Hook Form with Zod provides form validation.

### Backend Architecture

The backend is developed with Node.js and Express.js in TypeScript, following a RESTful API pattern. It uses Neon PostgreSQL for persistent storage, managed via Drizzle ORM. The database schema is centralized in `shared/schema.ts`. ESBuild is used for server bundling.

### Key Features and Design Decisions

-   **Bilingual Implementation**: Full English/Thai translation with dynamic language toggle and real-time switching without page refresh.
-   **Team-Based Competition**: Focus on team-only competition for rewards, eliminating individual leaderboards and cash rewards.
-   **Dynamic Challenges**: Database-driven weekly challenges with varying requirements, tips, and judging criteria, revealed based on Bangkok timezone.
-   **Comprehensive Points System**: New tranche-based points calculation system with view ranges (10-9,999: 200pts to 700k-1M: 5,400pts) and engagement ranges (10-99: 200pts to 7k+: 4,000pts), plus content type base points and new account bonuses. Posts with less than 10 views or 10 engagements receive 0 points for those metrics.
-   **Prize Distribution System**: Admin interface for managing and distributing prizes based on team standings, with smart challenge filtering.
-   **Social Media Accounts Management**: Team-based system for tracking social accounts with platform selection and bonus multipliers.
-   **Role-Based Access Control**: Admin panel access is restricted to specific users.
-   **UI/UX**: Features entertaining UX elements like animated titles, gradient buttons, hover effects, and a professional tabbed interface for resources.
-   **Image Handling**: File upload functionality for profile images using object storage with a 5MB limit.

### Database Schema

The core entities are Users, Challenges, Posts, and Departments, structured relationally to support complex management workflows.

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