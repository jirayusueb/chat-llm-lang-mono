# Design Tokens

## Color Tokens

### Light Mode Colors

```css
/* Background & Foreground */
--background: oklch(0.9761 0 0);
--foreground: oklch(0.2512 0.0301 284.0237);

/* Card Colors */
--card: oklch(1 0 0);
--card-foreground: oklch(0.2512 0.0301 284.0237);

/* Popover Colors */
--popover: oklch(1 0 0);
--popover-foreground: oklch(0.2512 0.0301 284.0237);

/* Primary Colors */
--primary: oklch(0.7427 0.12 67.1828);
--primary-foreground: oklch(0.2512 0.0301 284.0237);

/* Secondary Colors */
--secondary: oklch(0.5518 0.1092 33.8052);
--secondary-foreground: oklch(0.9761 0 0);

/* Muted Colors */
--muted: oklch(0.834 0.0298 72.4206);
--muted-foreground: oklch(0.3489 0.0299 298.3078);

/* Accent Colors */
--accent: oklch(0.834 0.0298 72.4206);
--accent-foreground: oklch(0.2512 0.0301 284.0237);

/* Destructive Colors */
--destructive: oklch(0.5518 0.1092 33.8052);
--destructive-foreground: oklch(0.9761 0 0);

/* Border & Input */
--border: oklch(0.834 0.0298 72.4206);
--input: oklch(0.834 0.0298 72.4206);
--ring: oklch(0.7427 0.12 67.1828);
```

### Dark Mode Colors

```css
/* Background & Foreground */
--background: oklch(0.2512 0.0301 284.0237);
--foreground: oklch(0.9761 0 0);

/* Card Colors */
--card: oklch(0.3489 0.0299 298.3078);
--card-foreground: oklch(0.9761 0 0);

/* Popover Colors */
--popover: oklch(0.3489 0.0299 298.3078);
--popover-foreground: oklch(0.9761 0 0);

/* Primary Colors */
--primary: oklch(0.7427 0.12 67.1828);
--primary-foreground: oklch(0.2512 0.0301 284.0237);

/* Secondary Colors */
--secondary: oklch(0.5518 0.1092 33.8052);
--secondary-foreground: oklch(0.9761 0 0);

/* Muted Colors */
--muted: oklch(0.3489 0.0299 298.3078);
--muted-foreground: oklch(0.834 0.0298 72.4206);

/* Accent Colors */
--accent: oklch(0.3489 0.0299 298.3078);
--accent-foreground: oklch(0.9761 0 0);

/* Destructive Colors */
--destructive: oklch(0.5518 0.1092 33.8052);
--destructive-foreground: oklch(0.9761 0 0);

/* Border & Input */
--border: oklch(0.3489 0.0299 298.3078);
--input: oklch(0.3489 0.0299 298.3078);
--ring: oklch(0.7427 0.12 67.1828);
```

## Typography Tokens

```css
/* Font Families */
--font-sans: Noto Sans Thai, ui-sans-serif, sans-serif, system-ui;
--font-serif: Noto Serif Thai, ui-serif, serif;
--font-mono: monospace;

/* Letter Spacing */
--tracking-tighter: calc(var(--tracking-normal) - 0.05em);
--tracking-tight: calc(var(--tracking-normal) - 0.025em);
--tracking-normal: 0px;
--tracking-wide: calc(var(--tracking-normal) + 0.025em);
--tracking-wider: calc(var(--tracking-normal) + 0.05em);
--tracking-widest: calc(var(--tracking-normal) + 0.1em);
```

## Spacing Tokens

```css
/* Base Spacing Unit */
--spacing: 0.25rem; /* 4px */
```

## Border Radius Tokens

```css
/* Base Radius */
--radius: 0.5rem; /* 8px */

/* Calculated Radius Variants */
--radius-sm: calc(var(--radius) - 4px); /* 4px */
--radius-md: calc(var(--radius) - 2px); /* 6px */
--radius-lg: var(--radius); /* 8px */
--radius-xl: calc(var(--radius) + 4px); /* 12px */
```

## Shadow Tokens

```css
/* Light Mode Shadows */
--shadow-2xs: 0px 4px 12px -4px hsl(0 0% 0% / 0.03);
--shadow-xs: 0px 4px 12px -4px hsl(0 0% 0% / 0.03);
--shadow-sm: 0px 4px 12px -4px hsl(0 0% 0% / 0.05), 0px 1px 2px -5px hsl(0 0%
        0% / 0.05);
--shadow: 0px 4px 12px -4px hsl(0 0% 0% / 0.05), 0px 1px 2px -5px hsl(0 0% 0% /
        0.05);
--shadow-md: 0px 4px 12px -4px hsl(0 0% 0% / 0.05), 0px 2px 4px -5px hsl(0 0%
        0% / 0.05);
--shadow-lg: 0px 4px 12px -4px hsl(0 0% 0% / 0.05), 0px 4px 6px -5px hsl(0 0%
        0% / 0.05);
--shadow-xl: 0px 4px 12px -4px hsl(0 0% 0% / 0.05), 0px 8px 10px -5px hsl(0 0%
        0% / 0.05);
--shadow-2xl: 0px 4px 12px -4px hsl(0 0% 0% / 0.13);

/* Dark Mode Shadows */
--shadow-2xs: 0px 4px 12px -4px hsl(0 0% 0% / 0.05);
--shadow-xs: 0px 4px 12px -4px hsl(0 0% 0% / 0.05);
--shadow-sm: 0px 4px 12px -4px hsl(0 0% 0% / 0.1), 0px 1px 2px -5px hsl(0 0%
        0% / 0.1);
--shadow: 0px 4px 12px -4px hsl(0 0% 0% / 0.1), 0px 1px 2px -5px hsl(0 0% 0% /
        0.1);
--shadow-md: 0px 4px 12px -4px hsl(0 0% 0% / 0.1), 0px 2px 4px -5px hsl(0 0%
        0% / 0.1);
--shadow-lg: 0px 4px 12px -4px hsl(0 0% 0% / 0.1), 0px 4px 6px -5px hsl(0 0%
        0% / 0.1);
--shadow-xl: 0px 4px 12px -4px hsl(0 0% 0% / 0.1), 0px 8px 10px -5px hsl(0 0%
        0% / 0.1);
--shadow-2xl: 0px 4px 12px -4px hsl(0 0% 0% / 0.25);
```

## Chart Colors

```css
/* Chart Color Palette */
--chart-1: oklch(0.7427 0.12 67.1828);
--chart-2: oklch(0.5518 0.1092 33.8052);
--chart-3: oklch(0.3489 0.0299 298.3078);
--chart-4: oklch(0.834 0.0298 72.4206);
--chart-5: oklch(0.2512 0.0301 284.0237);
```

## Sidebar Colors

```css
/* Light Mode Sidebar */
--sidebar: oklch(1 0 0);
--sidebar-foreground: oklch(0.2512 0.0301 284.0237);
--sidebar-primary: oklch(0.7427 0.12 67.1828);
--sidebar-primary-foreground: oklch(0.2512 0.0301 284.0237);
--sidebar-accent: oklch(0.834 0.0298 72.4206);
--sidebar-accent-foreground: oklch(0.2512 0.0301 284.0237);
--sidebar-border: oklch(0.834 0.0298 72.4206);
--sidebar-ring: oklch(0.7427 0.12 67.1828);

/* Dark Mode Sidebar */
--sidebar: oklch(0.3489 0.0299 298.3078);
--sidebar-foreground: oklch(0.9761 0 0);
--sidebar-primary: oklch(0.7427 0.12 67.1828);
--sidebar-primary-foreground: oklch(0.2512 0.0301 284.0237);
--sidebar-accent: oklch(0.2512 0.0301 284.0237);
--sidebar-accent-foreground: oklch(0.9761 0 0);
--sidebar-border: oklch(0.2512 0.0301 284.0237);
--sidebar-ring: oklch(0.7427 0.12 67.1828);
```
