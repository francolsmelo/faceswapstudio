# FaceSwap Studio

## Overview
A full-stack web application for creating face swaps with celebrities using AI technology. Users can upload photos, choose celebrities, add animations, and download the result.

## Features
- **User Authentication**: Admin login (admin/admin123$), user registration
- **Photo Upload**: Drag & drop, take photo, or select from gallery
- **Celebrity Selection**: 20 celebrities across actors, musicians, athletes, influencers
- **Animations/Effects**: Dancing, waving, talking, blinking, smiling, winking + image effects
- **Free Tier**: 2 free face swaps per user, then premium required
- **Social Sharing**: Facebook, Twitter, X, TikTok, Instagram share buttons
- **Navigation Pages**: Gallery, Tutorials, Pricing with working routes

## Tech Stack
- **Runtime**: Node.js 20
- **Frontend**: React 18 with Vite, TailwindCSS, Radix UI components
- **Backend**: Express.js with TypeScript
- **Database**: PostgreSQL with Drizzle ORM (Neon serverless)
- **Build Tools**: Vite, esbuild, tsx

## Project Structure
```
├── client/           # React frontend
│   ├── src/          # React components and pages
│   └── index.html    # Entry HTML
├── server/           # Express backend
│   ├── index.ts      # Server entry point
│   ├── routes.ts     # API routes
│   ├── db.ts         # Database connection
│   ├── storage.ts    # Storage utilities
│   └── vite.ts       # Vite dev server setup
├── shared/           # Shared code
│   └── schema.ts     # Drizzle database schema
└── dist/             # Build output
    └── public/       # Static assets
```

## Database Schema
- **users**: User accounts (id, username, email, password, createdAt)
- **celebrities**: Celebrity profiles (id, name, category, imageUrl, isActive)
- **creations**: User creations (id, userId, title, originalImageUrl, processedImageUrl, celebrityId, animationType, settings, status, createdAt, updatedAt)

## Scripts
- `npm run dev`: Start development server with hot reload
- `npm run build`: Build for production
- `npm run start`: Start production server
- `npm run db:push`: Push database schema changes

## Configuration
- Server binds to `0.0.0.0:5000`
- Vite configured with `allowedHosts: true` for Replit proxy
- Database connection via `DATABASE_URL` environment variable
