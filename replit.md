# Overview

Krisak Sarathi (Farmer's Companion) is a comprehensive digital agricultural assistant designed to empower farmers in India. The application provides AI-powered government scheme recommendations, crop profitability calculations, plant disease detection, crop suggestions, weather forecasting, and market price information. Built as a modern full-stack web application, it features a React frontend with TypeScript and a Node.js Express backend, designed to support multiple Indian languages and accommodate varying levels of digital literacy.

# User Preferences

Preferred communication style: Simple, everyday language.

# System Architecture

## Frontend Architecture
- **Framework**: React 18 with TypeScript using Vite as the build tool
- **UI Library**: Radix UI components with shadcn/ui design system
- **Styling**: Tailwind CSS with custom CSS variables for theming
- **Routing**: Wouter for client-side routing
- **State Management**: TanStack React Query for server state management
- **Form Handling**: React Hook Form with Zod validation
- **Internationalization**: Custom translation system supporting English, Hindi, and Marathi

## Backend Architecture
- **Runtime**: Node.js with Express.js framework
- **Language**: TypeScript with ES modules
- **API Design**: RESTful APIs with file upload support via Multer
- **Authentication**: Replit OAuth integration with session management
- **Error Handling**: Centralized error handling with structured logging
- **File Storage**: Local file system for image uploads (disease detection)

## Database Design
- **Database**: PostgreSQL with Neon serverless hosting
- **ORM**: Drizzle ORM for type-safe database operations
- **Schema Management**: Drizzle Kit for migrations and schema management
- **Session Storage**: PostgreSQL-backed session store using connect-pg-simple

### Core Database Tables
- **users**: User authentication and profile data
- **sessions**: Session storage for authentication (required for Replit Auth)
- **farmerProfiles**: Farmer-specific information (state, land size, crops, income)
- **governmentSchemes**: Available government schemes with eligibility criteria
- **marketPrices**: Real-time crop market pricing data
- **cropRecommendations**: AI-generated crop suggestions
- **diseaseDetections**: Plant disease analysis results with treatments

## AI Integration
- **Provider**: OpenAI GPT-5 for various AI-powered features
- **Use Cases**:
  - Government scheme recommendations based on farmer profiles
  - Crop suggestions considering location, soil type, and weather
  - Plant disease detection from uploaded images
  - Crop profitability calculations with market analysis

## Authentication & Authorization
- **Authentication Provider**: Replit OAuth with OpenID Connect
- **Session Management**: Server-side sessions with PostgreSQL storage
- **Authorization**: Route-level protection with automatic redirect to login
- **User Management**: Automatic user creation and profile management

# External Dependencies

## Core Infrastructure
- **Database**: Neon PostgreSQL serverless database
- **Authentication**: Replit OAuth/OpenID Connect service
- **AI Services**: OpenAI API for GPT-5 model access

## Development & Deployment
- **Hosting Platform**: Replit with integrated development environment
- **Build Tools**: Vite for frontend bundling, esbuild for backend compilation
- **Runtime Environment**: Node.js with environment-based configuration

## UI & Styling Libraries
- **Component Library**: Radix UI primitives for accessible components
- **Design System**: shadcn/ui component collection
- **Styling Framework**: Tailwind CSS with PostCSS processing
- **Icons**: Lucide React icon library

## Utility Libraries
- **HTTP Client**: Native fetch API with custom wrapper
- **Form Validation**: Zod schema validation
- **Date Handling**: date-fns for date manipulation
- **File Upload**: Multer middleware for multipart form handling
- **Session Management**: express-session with connect-pg-simple store