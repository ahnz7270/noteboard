# Blackbird Theme Baseline

This directory contains the baseline theme structure, animations, and components used in the Blackbird Portal project. You can use these files as a starting point for your other projects to maintain visual consistency.

## Contents

- `tailwind.config.js`: The baseline Tailwind CSS configuration with custom colors, spacing, and animation extensions.
- `globals.css`: Core CSS variables for light/dark modes and global keyframe animations.
- `ThemeContext.tsx / ThemeContext.js`: React Context providers for managing theme state (Light/Dark).
- `animations.ts / animations.js`: Shared Framer Motion animation variants for consistent transitions.
- `ExampleComponent.tsx / ExampleComponent.jsx`: Demonstrations of how to apply the theme and animations to UI elements.

## Getting Started

1. **Install Dependencies**:
   ```bash
   npm install tailwindcss framer-motion lucide-react
   ```

2. **Setup Tailwind**:
   Copy `tailwind.config.js` to your project root and ensure your `globals.css` is imported in your main entry point.

3. **Wrap your App**:
   Use the `ThemeProvider` from `ThemeContext` to wrap your application:
   ```tsx
   import { ThemeProvider } from './blackbirdtheme/ThemeContext';

   function App() {
     return (
       <ThemeProvider>
         <YourAppContent />
       </ThemeProvider>
     );
   }
   ```

4. **Use Animations**:
   Import variants from `animations.ts` to use with Framer Motion:
   ```tsx
   import { motion } from 'framer-motion';
   import { fadeInUp } from './blackbirdtheme/animations';

   const MyComponent = () => (
     <motion.div variants={fadeInUp} initial="initial" animate="animate">
       Hello World
     </motion.div>
   );
   ```
