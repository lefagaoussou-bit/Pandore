# Pandore - Design Philosophy

## Chosen Approach: **Authentic Craftsmanship**

### Design Movement
**Modern Artisanal** — Blending contemporary minimalism with warm, handcrafted authenticity. Inspired by Malian market culture and premium food commerce.

### Core Principles
1. **Authenticity Over Perfection**: Celebrate the natural, honest quality of fresh fish with warm, organic design elements
2. **Clarity & Trust**: Clean typography and transparent information hierarchy build confidence in the product and service
3. **Warmth & Accessibility**: Approachable design that feels personal, not corporate—like dealing with a trusted local vendor
4. **Efficiency**: Every element serves a purpose; no unnecessary decoration

### Color Philosophy
- **Primary Warm Accent**: Deep teal/cyan (#2dd4bf) — evokes freshness, water, and trust
- **Secondary Warm Accent**: Amber/gold (#f59e0b) — warmth, tradition, and value
- **Dark Background**: Deep navy (#0b1320) — sophisticated, food-focused, professional
- **Text**: Soft white (#eef4ff) — easy on the eyes, premium feel
- **Reasoning**: The palette balances modern sophistication with the warmth of Malian markets and fresh-caught fish

### Layout Paradigm
- **Hero Section**: Asymmetric grid (60/40 split) with copy on left, product showcase on right
- **Product Cards**: 3-column grid with rich imagery, clear pricing, and visual hierarchy
- **Sections**: Generous vertical spacing (18px padding between sections) to create breathing room
- **Navigation**: Sticky top bar with brand identity and navigation links

### Signature Elements
1. **Rounded Panels**: Consistent 20px border-radius on all cards and sections for warmth
2. **Gradient Accents**: Subtle radial gradients in backgrounds (teal + amber) for depth
3. **Pill Badges**: Category labels with soft backgrounds and borders (e.g., "Produit frais", "Produit fumé")
4. **Price Emphasis**: Bold typography for pricing with supporting text for quantity/unit

### Interaction Philosophy
- **Smooth Transitions**: All hover states use subtle scale and color shifts (no jarring changes)
- **Button Feedback**: Primary buttons feel responsive with slight press animation
- **Accessibility**: High contrast ratios, clear focus states, keyboard navigation support

### Animation
- **Entrance**: Subtle fade-in on page load (opacity 0 → 1 over 200ms)
- **Hover States**: Scale(1.02) on cards, color shift on links (150ms ease-out)
- **Button Press**: Scale(0.98) on click for tactile feedback (100ms ease-out)
- **Scroll Hints**: Smooth scroll-to-section behavior

### Typography System
- **Display Font**: Bold sans-serif (system fonts: Arial, Helvetica) for headlines
- **Body Font**: Clean sans-serif (system fonts: Arial, Helvetica) for body text
- **Hierarchy**: 
  - H1: 3.6rem (clamp 2rem to 3.6rem) for hero title
  - H2: 1.55rem for section titles
  - H3: 1.15rem for card titles
  - Body: 1rem (16px) for main text
  - Small: 0.92rem for supporting text

### Brand Essence
**"Fresh, honest fish delivered with trust and care to Bamako families and restaurants"**
- **Personality Adjectives**: Reliable, Warm, Authentic

### Brand Voice
- **Tone**: Direct, friendly, informative—like talking to a trusted local vendor
- **Headlines**: Action-oriented, benefit-focused
- **CTAs**: Clear and inviting ("Voir les produits", "Commander maintenant")
- **Example Lines**:
  - "Votre silure frais ou fumé, direct du bassin à votre assiette"
  - "Commande 7j/7 • Livraison Bamako • Paiement mobile"

### Wordmark & Logo
- **Concept**: Bold, geometric symbol representing a stylized fish silhouette or water wave
- **Style**: Minimalist, memorable, works at any size
- **Color**: Teal (#2dd4bf) on transparent background

### Signature Brand Color
**Teal (#2dd4bf)** — Unmistakably Pandore. Used for:
- Primary CTA buttons
- Accent highlights
- Navigation active states
- Brand identity

---

## Design Implementation Notes
- All images use the generated assets (silure frais, silure fumé, livraison)
- Responsive design: Mobile-first approach with breakpoint at 920px
- Dark theme by default (matches the provided HTML's dark aesthetic)
- Accessibility: WCAG AA contrast ratios, semantic HTML, keyboard navigation
