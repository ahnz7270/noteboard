# NoteBoard

Official board management platform for Blackbird Company, featuring collaborative notebooks, rich text editing, and strategic diagrams.

## Setup

1.  **Install Dependencies**:
    ```bash
    npm install
    ```

2.  **Database Setup**:
    *   Ensure you have a PostgreSQL database running.
    *   Update `.env` with your `DATABASE_URL`:
        ```env
        DATABASE_URL="postgresql://user:password@localhost:5432/blackbird?schema=public"
        ```
    *   Run migrations:
        ```bash
        npx prisma db push
        ```

3.  **Run Development Server**:
    ```bash
    npm run dev
    ```

## Features

*   **Sleek Blackbird Theme**: A modern, dark-first UI with pink accents, professional typography (Inter), and smooth Framer Motion animations.
*   **Secure Governance**: 
    *   First user to register becomes **Administrator** and is auto-approved.
    *   Subsequent users require Admin approval to access the workspace.
*   **Collaborative Notebooks**:
    *   Create notebooks with multiple pages for strategic planning.
    *   Support for **Rich Text** and **Diagrams** (React Flow).
    *   Flip-book style interface for intuitive navigation.
*   **Strategic Sharing**:
    *   Admins can create public notebooks for the entire company.
    *   Granular sharing with specific users via email for focused collaboration.

## Deployment

This project is configured for Docker deployment on a VPS.

1.  **Build and Run**:
    ```bash
    docker-compose up -d --build
    ```
2.  **VPS Details**:
    *   **IP**: 82.115.20.124
    *   **Port**: 3003
    *   **Domain**: [blckbrd.ir/board](https://blckbrd.ir/board)
    *   **SSL**: Active (configured via reverse proxy on VPS)

## Tech Stack

*   **Framework**: Next.js 16 (App Router)
*   **Database**: PostgreSQL + Prisma ORM
*   **Authentication**: Auth.js (NextAuth v5)
*   **Styling**: Tailwind CSS v4 + shadcn/ui
*   **Components**: Radix UI
*   **Diagrams**: React Flow
*   **Animations**: Framer Motion
*   **Notifications**: Sonner (Toasts)
