# Project Guide: Neon Street Money

This document defines the visual identity, design system, and technical standards for the **Neon Street Money** project. All development should strictly adhere to these guidelines to maintain a consistent "Modern Street Neon" aesthetic.

## 🌌 Brand Vision
**Modern Street Neon** is a high-energy, premium aesthetic that combines urban grit with futuristic technology. It features deep, high-contrast backgrounds, vibrant neon accents, and sleek, transparent interfaces.

- **Theme**: Dark Mode (Primary)
- **Primary Color**: Neon Purple / Violet
- **Vibe**: Fast, Professional, Cutting-edge, High-tech Streetwear.

---

## 🎨 Design System (Tokens)

### 1. Color Palette
| Category | Token | Value | Description |
| :--- | :--- | :--- | :--- |
| **Primary** | `--color-neon-purple` | `#bc13fe` | Core neon glow color |
| **Primary Light** | `--color-neon-purple-light` | `#d883ff` | Hover states and highlights |
| **Background** | `--color-bg-deep` | `#0a0a0c` | Main screen background |
| **Surface** | `--color-bg-surface` | `#16161a` | Card and component background |
| **Surface Glass** | `--color-bg-glass` | `rgba(22, 22, 26, 0.7)` | Backdrop blur surface |
| **Text Primary** | `--color-text-main` | `#ffffff` | Primary readable text |
| **Text Secondary**| `--color-text-dim` | `#9ea3b0` | Meta data and labels |
| **Accent Glow** | `--color-glow` | `rgba(188, 19, 254, 0.5)` | Shadow and glow effects |

### 2. Typography
- **Primary Font**: `Inter`, `Roboto`, or `Outfit` (Modern Sans-serif)
- **Headings**: Semi-bold to Extra-bold for a strong street-style impact.
- **Body**: Regular weight, optimized for readability on dark backgrounds.
- **Monospace**: `JetBrains Mono` or `Fira Code` for numerical data or indicators.

### 3. Effects & Shadows
- **Glassmorphism**: 
  - `backdrop-filter: blur(12px) saturate(180%);`
  - `border: 1px solid rgba(255, 255, 255, 0.1);`
- **Neon Glow**:
  - `box-shadow: 0 0 15px var(--color-glow);`
  - `text-shadow: 0 0 8px var(--color-glow);`
- **Transitions**: 300ms cubic-bezier(0.4, 0, 0.2, 1) for all interactive states.

---

## 🏗️ UI Principles

### 1. Modern Street Layout
- **Spacing**: Generous use of whitespace (padding: 1.5rem+) but with sharp, defined boundaries.
- **Radii**: Small border-radius (8px - 12px) for a modern, slightly "sharp" industrial feel.
- **Grids**: Use 12-column layouts or strict Flexbox alignments.

### 2. Interactive States
- **Hovers**: Components should "glow" or lift when hovered.
- **Active**: Vivid feedback using the primary neon purple.
- **Micro-animations**: Subtle translation (Y-axis) or scale (1.02x) on interaction.

---

## 🛠️ Technical Stack & Standards

### Core Technologies
- **Structure**: Semantic HTML5.
- **Logic**: Modern ES6+ JavaScript.
- **Styling**: Vanilla CSS (using variables defined above).
- **Framework (if needed)**: Vite or Next.js (per web_application_development rules).

### Implementation Rules
- **SEO First**: Every page must have `title`, `meta description`, and one `<h1>`.
- **Accessibility**: Maintain a minimum contrast ratio of 4.5:1. Use ARIA labels.
- **Performance**: Optimize images, lazy load components, and minimize layout shifts (CLS).
- **Organization**:
  - `index.html` (Main entry)
  - `css/main.css` (Design system & global styles)
  - `js/app.js` (Main logic)

---

## ✅ Checklist for Continuity
- [ ] Is the background `#0a0a0c`?
- [ ] Are neon accents using `#bc13fe`?
- [ ] Do cards use the Glassmorphism effect?
- [ ] Is typography using a modern sans-serif font?
- [ ] Are all interactive elements accessible?
