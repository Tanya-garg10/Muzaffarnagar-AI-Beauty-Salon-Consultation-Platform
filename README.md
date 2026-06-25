<div align="center">

# 💄 Muzaffarnagar AI Beauty & Salon Consultation Platform

**An elegant, full-stack, and visually polished platform designed for personalized beauty consultations, live bookings, and AI-driven recommendations — built specifically for Muzaffarnagar.**

Localized support for areas like **New Mandi**, **Civil Lines**, and **Gandhi Colony**.

[![Node.js](https://img.shields.io/badge/Node.js-v18+-339933?style=for-the-badge&logo=nodedotjs&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-Vite-61DAFB?style=for-the-badge&logo=react&logoColor=black)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?style=for-the-badge&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Gemini AI](https://img.shields.io/badge/Google-Gemini%20AI-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://ai.google.dev/)

</div>

---

## 🌟 Key Features

### 1. 🤖 AI Consultation & Matching Engine
- **Gemini-Powered Matches** — Custom recommendations based on your hair texture/type, skin type, specific event (Bridal Reception, Sangeet, Festivals, etc.), and budget.
- **High-Contrast Text Formatting** — Structured and beautifully formatted suggestions highlighting key products, timings, and services.
- **Robust Fallback Layer** — Integrated fallback logic that ensures recommendations continue to function perfectly using specialized local beauty catalogs even if the AI service experiences peak demand.

### 2. 🖼️ Scrollable Salon Gallery & Lightbox
- **Work Showcases** — A horizontal scrollable slider highlighting real interior shots, state-of-the-art facilities, and past client transformations.
- **Immersive Lightbox** — Click any image to instantly trigger an elegant, high-contrast backdrop-blurred modal view for deep-dive inspections.

### 3. 💬 Contextual Skincare Chatbot
- **Interactive Companion** — Ask instant questions regarding seasonal skin advice, Uttar Pradesh weather care, O3+ Facials, beard grooming, or specific salon timings.
- **Visual Formatting** — The chatbot formats complex styling guides automatically, making guides, warnings, and ingredients bold and easy to scan.

### 4. 📅 Interactive Booking Engine
- **Seamless Reservation** — Pick your favorite salon, select services, customize appointments with specific dates and times, and track real-time booking updates.
- **Area Filtering** — Filter catalogs instantly across different prominent hubs in Muzaffarnagar.

### 5. ✨ Immersive Dark & Light Themes
- **Aesthetic Typography** — Styled with high-legibility display interfaces.
- **Micro-interactions** — Enhanced card transitions featuring a smooth scale-up animation and elevated shadow depth on hover.

---

## 🛠️ Technology Stack

| Layer | Technology |
|---|---|
| **Frontend** | React (Vite), TypeScript, Tailwind CSS, Lucide Icons, Framer Motion |
| **Backend** | Express.js with CJS bundling |
| **AI Integration** | Google Gemini API (server-side secure proxy) |
| **Build Tool** | Vite + esbuild |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js** v18 or higher
- **npm** or **yarn**

### Installation

1. **Install all dependencies:**
   ```bash
   npm install
   ```

2. **Copy the environment template and configure your keys:**
   ```bash
   cp .env.example .env
   ```
   Open the `.env` file and add your Gemini API key:
   ```env
   GEMINI_API_KEY=your_api_key_here
   ```

### Running in Development

Start the full-stack development server (Express API + Vite frontend running concurrently):

```bash
npm run dev
```

The application will launch on **http://localhost:3000** 🚀

### Production Build & Deployment

Bundle the client-side SPA and compile the TypeScript backend into an optimized `dist/server.cjs` file:

```bash
# Build both frontend and backend bundles
npm run build

# Start the compiled production app
npm start
```

---

## 💅 Styling & Visual Details

- **Typography** — Clean sans-serif and monospace pairings designed to convey a tech-forward yet editorial beauty vibe.
- **Themes** — Complete CSS-driven dark and light interfaces adapting automatically to user preferences.
- **Animations** — Staggered cards, smooth fades, and interactive layout elements optimized for smooth **60fps** performance on mobile and desktop screens alike.

---

## 📁 Project Structure

```
beauty-salon/
├── src/
│   ├── components/       # Reusable UI components
│   ├── App.tsx           # Root application component
│   ├── main.tsx          # Entry point
│   ├── index.css         # Global styles
│   ├── types.ts          # TypeScript interfaces
│   └── muzaffarnagarData.ts  # Local salon data catalog
├── server.ts             # Express.js API server
├── index.html            # HTML shell
├── vite.config.ts        # Vite configuration
├── tsconfig.json         # TypeScript configuration
├── .env.example          # Environment variable template
└── package.json
```

---

<div align="center">

Made with ❤️ for **Muzaffarnagar** &nbsp;|&nbsp; Powered by **Google Gemini AI**

</div>
