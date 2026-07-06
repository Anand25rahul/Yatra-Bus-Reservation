# Project Guidelines & Rules (claude.md)

This document defines the strict styling, architectural patterns, typography, theme toggling, and multi-language rules for the **yatra.in** codebase. All existing files and future components must strictly adhere to these standards.

---

## 1. Global Multi-Language System

> [!IMPORTANT]
> **Core Rule**: Any language choice selected by the user must apply across **all pages** (both existing and future pages). No hardcoded text strings are allowed directly in the JSX of any page unless they are dynamically mapped.

### Implementation Checklist for Pages
1. **Language Storage**: The selected language must be read from `localStorage.getItem('yatra_lang')` (defaulting to `'english'`).
2. **Dynamic Subscriptions**:
   - For shared headers/navbars, read `yatra_lang` on mount.
   - To make future page development simple, all page-specific UI labels and text must be mapped to a translation dictionary matching the current language:
     ```javascript
     const [lang] = useState(() => localStorage.getItem('yatra_lang') || 'english');
     const text = translations[lang] || translations.english;
     ```
3. **Supported Languages**:
   - English (`english`)
   - Hindi (`hindi`)
   - Tamil (`tamil`)
   - Telugu (`telugu`)
   - Kannada (`kannada`)
   - Urdu (`urdu`)
   - Bangla (`bangla`)
   - Malayalam (`malyalam`)

---

## 2. Global Dark/Light Theme System

- **Core Selector**: System state is controlled via the `data-theme` attribute on the `<html>` root (`document.documentElement`).
- **Storage**: The active theme must be persisted in `localStorage.getItem('yatra_theme')` (defaulting to `'dark'`).
- **CSS Variable Standard**: All components must use vanilla CSS custom properties (defined in `index.css`) rather than hardcoding colors. Toggling `data-theme="light"` automatically adjusts these variables globally:
  - `--bg`: Main background canvas.
  - `--bg-card`: Card/panel backgrounds.
  - `--text`: Main text color.
  - `--text-muted`: Secondary labels and placeholders.
  - `--glass` / `--glass-border`: Translucent background layers.

---

## 3. Design System & Coding Patterns

- **Aesthetics**: Premium Glassmorphism. Cards must use `.glass-card` class with smooth micro-interactions (e.g. hover translateY offset, glow shadows).
- **Layouts**: Highly responsive flexbox and grid layouts. Max-widths on primary wrapper panels (e.g., `420px` for login/signup forms, `940px` for dashboards, `1100px` for directories).
- **Role Theming**:
  - **Admin** (Travel Agency): Purple accents and linear-gradients (`#6c63ff` to `#5a52d5`).
  - **User** (Passenger): Pink/Accent accents and linear-gradients (`#ff6584` to `#e0455e`).

---

## 4. Typography & Font Specifications

- **Font Family**: Modern sans-serif typography using `'Inter', sans-serif` globally.
- **Font Sizes**:
  - **Brand Logos**: `2.2rem` (italicized, premium gradient text).
  - **Main Headings (`h1`, `h2`)**: `1.4rem` to `1.8rem`.
  - **Body / Main text**: `0.95rem` (crisp and readable).
  - **Form Labels / Muted subtitles**: `0.82rem` to `0.875rem` (`letter-spacing: 0.03em`, uppercase for form labels).
