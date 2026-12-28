---
name: "PropertyGuard Sovereign Dark & Gold"
description: "Dark charcoal and brushed-gold compliance design system for California residential property owners, managers, and residents."
---

## Overview

PropertyGuard Sovereign Dark & Gold is a **Dark-mode Luxury Institutional** design system built for California multifamily property owners, on-site resident managers, and tenants. Anchored on deep obsidian surfaces (`#0A0A0A`, `#1A1A1A`, `#2A2A2A`) and brushed metallic gold (`#D4AF37` / `#F4E4C1`), it delivers high-contrast clarity and unmistakable visual hierarchy for financial, legal, and compliance workflows.

## Colors

The default theme mode is **dark**. Surfaces layer from deep charcoal (`#0A0A0A` `surface`) to elevated card obsidian (`#1A1A1A` `surface-container-lowest`) and interactive slate (`#2A2A2A` `surface-container`). Brushed gold (`#D4AF37` `primary` and `#F4E4C1` `secondary`) drives primary CTAs, active navigation, and key metrics, paired with `#0A0A0A` (`on-primary`) ink on gold buttons.

```yaml
colors:
  navy-mid: "#1A1A1A"
  navy-deep: "#0A0A0A"
  gold-light: "#F4E4C1"
  gold-dark: "#B8941F"
  light:
    primary: "#00142F"
    on-primary: "#FFFFFF"
    primary-container: "#0F294A"
    on-primary-container: "#7A91B7"
    secondary: "#3755C3"
    on-secondary: "#FFFFFF"
    tertiary: "#00171F"
    on-tertiary: "#FFFFFF"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    success: "#006D30"
    on-success: "#FFFFFF"
    success-container: "#95F8A7"
    on-success-container: "#00210A"
    warning: "#904D00"
    on-warning: "#FFFFFF"
    warning-container: "#FFDCC3"
    on-warning-container: "#2F1500"
    surface: "#FAF9FC"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F5F3F6"
    surface-container: "#EFEDF1"
    surface-container-high: "#E9E7EB"
    on-surface: "#1B1B1E"
    on-surface-variant: "#44474E"
    outline: "#74777F"
    outline-variant: "#C4C6CF"
  dark:
    primary: "#D4AF37"
    on-primary: "#0A0A0A"
    primary-container: "#2A2412"
    on-primary-container: "#F4E4C1"
    secondary: "#F4E4C1"
    on-secondary: "#1A1608"
    tertiary: "#81D1F0"
    on-tertiary: "#003544"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#5C1414"
    on-error-container: "#FFDAD6"
    success: "#4ADE80"
    on-success: "#052E16"
    success-container: "#0D3B22"
    on-success-container: "#BBF7D0"
    warning: "#FBBF24"
    on-warning: "#2E1A00"
    warning-container: "#452800"
    on-warning-container: "#FDE68A"
    surface: "#0A0A0A"
    surface-container-lowest: "#1A1A1A"
    surface-container-low: "#222222"
    surface-container: "#2A2A2A"
    surface-container-high: "#3A3A3A"
    on-surface: "#F5F4F6"
    on-surface-variant: "#B8B8C2"
    outline: "#8E8E98"
    outline-variant: "#3A3A3E"
```

## Typography

**Mulish** delivers confident geometric structure for brand wordmarks and headings, **Instrument Sans** provides crisp neo-grotesque legibility for form labels, inputs, and compliance copy, and **Spline Sans Mono** ensures tabular clarity for 6-digit MFA codes and countdown timers.

```yaml
typography:
  headline-lg:
    fontFamily: "Mulish"
    fontSize: 32px
    fontWeight: 700
    lineHeight: 38px
    letterSpacing: -0.5px
  headline-lg-mobile:
    fontFamily: "Mulish"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-sm:
    fontFamily: "Mulish"
    fontSize: 20px
    fontWeight: 700
    lineHeight: 26px
    letterSpacing: -0.2px
  title-md:
    fontFamily: "Mulish"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0.1px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 0.2px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 14px
    letterSpacing: 0.2px
  mono-lg:
    fontFamily: "Spline Sans Mono"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Spline Sans Mono"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile-first centered card framing at `390px` viewport width with `16px` outer gutter and generous `32px` internal card padding (`p-8`), built on a strict `4px`/`8px` spacing scale. Interactive controls meet a minimum `48px` touch target height.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  touch-target: 48px
```

## Elevation & Depth

Cards sit on a deep navy gradient canvas using crisp **Ambient Shadows** (`shadow-2xl` on the primary auth card) rather than heavy borders, separating the white form surface cleanly from the dark backdrop. Form inputs use subtle `1px` `outline-variant` borders that sharpen to `primary` on focus.

## Shapes

Generous architectural rounding (`rounded-3xl` / `24px`) frames the primary authentication card, stepping down to `12px` (`rounded-md`) on inputs, alert banners, and primary/secondary buttons, and `9999px` (`rounded-full`) on status pills and strength meter segments.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  3xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Interactions feel immediate and tactile: button presses and focus rings respond within `120ms`, state transitions (MFA view, success confirmation) decelerate smoothly over `220ms`, and invalid submissions trigger a crisp horizontal shake animation (`360ms`) paired with mobile haptic vibration where supported.

```yaml
motion:
  state-change:
    duration: 120ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  error-shake:
    duration: 360ms
    delay: 0ms
    timingFunction: cubic-bezier(0.36, 0.07, 0.19, 0.97)
```

## Voice & Content Strategy

- **Tone of voice:** Direct, institutional, and reassuring — built for California property owners managing legal and financial compliance. No marketing fluff.
- **Capitalisation:** Sentence case for taglines, helper text, and error messages; Title Case for brand wordmarks and primary button labels ("Sign In", "Sign in with Google").
- **State copy:** Errors name the exact problem and remaining attempts ("Invalid credentials. 3 attempts remaining."). Security footers state concrete compliance facts ("SOC 2 Compliant • CA Data Residency • AES-256 Encrypted").

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Alert** → `@components/alert.html` — `alert-info`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
