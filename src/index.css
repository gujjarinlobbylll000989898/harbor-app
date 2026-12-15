@import "tailwindcss";
@custom-variant dark (&:where(.dark, .dark *));

@theme {
  --font-serif: "Instrument Serif", Georgia, "Times New Roman", serif;
  --font-sans: "Plus Jakarta Sans", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
  --font-mono: "JetBrains Mono", ui-monospace, SFMono-Regular, Menlo, monospace;

  --color-aurora-bg: #070B14;
  --color-aurora-surface: #111827;
  --color-aurora-teal: #2DD4BF;
  --color-aurora-amber: #F59E0B;

  --color-paper-bg: #FFF9F5;
  --color-paper-surface: #FFFFFF;
  --color-paper-teal: #0F766E;
}

@layer base {
  html {
    font-family: var(--font-sans);
    scroll-behavior: smooth;
  }

  h1, h2, .font-display {
    font-family: var(--font-serif);
    text-wrap: balance;
  }

  .dark body {
    letter-spacing: 0.008em;
  }
}

/* Vibrant Sunrise Pastel (Light) & Vivid Midnight Aurora (Dark) */
.harbor-canvas {
  background-color: #FFF9F5;
  background-image:
    radial-gradient(ellipse 70% 55% at 8% 0%, rgba(255, 107, 43, 0.20), transparent 60%),
    radial-gradient(ellipse 70% 55% at 92% 6%, rgba(20, 184, 166, 0.20), transparent 60%),
    radial-gradient(ellipse 65% 55% at 50% 98%, rgba(168, 85, 247, 0.16), transparent 62%);
  background-attachment: fixed;
}

.dark .harbor-canvas {
  background-color: #070B14;
  background-image:
    radial-gradient(ellipse 75% 55% at 12% -5%, rgba(45, 212, 191, 0.24), transparent 62%),
    radial-gradient(ellipse 65% 50% at 90% 8%, rgba(249, 115, 22, 0.20), transparent 60%),
    radial-gradient(ellipse 65% 50% at 50% 102%, rgba(168, 85, 247, 0.22), transparent 62%);
  background-attachment: fixed;
}

/* Glossy frosted glass cards */
.harbor-surface {
  background-color: rgba(255, 255, 255, 0.86);
  backdrop-filter: blur(16px);
  -webkit-backdrop-filter: blur(16px);
  border: 1px solid rgba(255, 255, 255, 0.9);
  box-shadow:
    0 8px 28px -8px rgba(15, 118, 110, 0.12),
    0 2px 6px rgba(255, 107, 43, 0.06);
}

.dark .harbor-surface {
  background-color: rgba(17, 24, 39, 0.72);
  backdrop-filter: blur(18px);
  -webkit-backdrop-filter: blur(18px);
  border: 1px solid rgba(255, 255, 255, 0.12);
  box-shadow: 0 14px 36px -12px rgba(0, 0, 0, 0.6);
}

.harbor-surface-subtle {
  background-color: rgba(255, 255, 255, 0.65);
  border: 1px solid rgba(15, 118, 110, 0.12);
}

.dark .harbor-surface-subtle {
  background-color: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.10);
}

.harbor-input {
  background-color: rgba(255, 255, 255, 0.95);
  border: 1px solid rgba(24, 34, 38, 0.14);
  color: #182226;
  transition: border-color 150ms cubic-bezier(0.16, 1, 0.3, 1), box-shadow 150ms cubic-bezier(0.16, 1, 0.3, 1);
}

.harbor-input::placeholder {
  color: #6B7B82;
}

.harbor-input:focus {
  outline: none;
  border-color: #FF5B00;
  box-shadow: 0 0 0 3px rgba(255, 91, 0, 0.15);
}

.dark .harbor-input {
  background-color: rgba(11, 15, 23, 0.80);
  border: 1px solid rgba(255, 255, 255, 0.14);
  color: #ECF2F7;
}

.dark .harbor-input::placeholder {
  color: #7D8DA1;
}

.dark .harbor-input:focus {
  border-color: #2DD4BF;
  box-shadow: 0 0 0 3px rgba(45, 212, 191, 0.20);
}

::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

::-webkit-scrollbar-track {
  background: transparent;
}

::-webkit-scrollbar-thumb {
  background: rgba(100, 116, 139, 0.25);
  border-radius: 9999px;
}

.dark ::-webkit-scrollbar-thumb {
  background: rgba(148, 163, 184, 0.2);
}

.no-scrollbar::-webkit-scrollbar {
  display: none;
}

.no-scrollbar {
  -ms-overflow-style: none;
  scrollbar-width: none;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
