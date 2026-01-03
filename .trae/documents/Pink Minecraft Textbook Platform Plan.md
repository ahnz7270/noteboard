I have analyzed your request and the existing `blackbirdtheme` files. Here is the implementation plan for your **Pink Minecraft Textbook** website.

## 1. Project Initialization & Setup
*   **Initialize Next.js App**: Create a new project in the current directory using `create-next-app` (TypeScript, Tailwind, App Router).
*   **Dependencies**: Install `next-auth`, `prisma`, `@prisma/client`, `framer-motion`, `lucide-react`, `reactflow` (for flowcharts/diagrams), and `clsx`.
*   **Fonts**: Integrate **"VT323"** (for body text) and **"Press Start 2P"** (for headers) from Google Fonts to achieve the Minecraft look.

## 2. Theme Integration & "Pink Style"
*   **Migrate Blackbird Theme**: Move the existing `blackbirdtheme` files (`globals.css`, `ThemeContext.tsx`, animations) into the new project.
*   **Pink Customization**:
    *   Modify `globals.css` to override the default monochrome/dark colors with **Pink Hues** (e.g., Pastel Pink backgrounds, Hot Pink accents).
    *   Create a "Minecraft Book" card component that mimics the pixelated look of a book interface but with the requested pink palette.
    *   Update `tailwind.config.js` to include these new color variables.

## 3. Database & Authentication
*   **Database**: Set up **PostgreSQL** (using Prisma ORM).
*   **Schema Design**:
    *   `User`: Role-based (Admin "Avesta" vs. Member), `approved` status.
    *   `Notebook`: The core "book" entity. Contains JSON content (text + diagram data).
    *   `Task`: For admin task management.
*   **Authentication**: Configure **Auth.js (NextAuth)**.
    *   Implement credential-based login.
    *   Add logic to restrict access to only "approved" members.
    *   **Seed Script**: Create a script to ensure "Avesta" is created as the initial Admin.

## 4. Core Features Implementation
*   **Notebook Editor (The "Book")**:
    *   **UI**: a flip-book or paginated style interface using the Pink Minecraft theme.
    *   **Content**: Rich text editing support.
    *   **Diagrams**: Integrate **React Flow** to allow users/admin to drag-and-drop shapes and make flowcharts within the notebook pages.
*   **Admin Dashboard**:
    *   Interface for Avesta to create Tasks and Notebooks.
    *   User approval management.
*   **Community Forum**:
    *   A view for members to see Notebooks shared by Avesta.
    *   Ability for members to "contribute" (edit) if permissions are granted.

## 5. Verification
*   Verify the "Pink Minecraft" aesthetic.
*   Test Admin vs. Member permissions.
*   Ensure flowcharts can be created and saved within notebooks.
