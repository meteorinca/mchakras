# Chakra Assets and Styling Guide

## Background Context
- Background: Dark (#000000) with a slight overlay/blur.
- Text: White/Primary, left-aligned on the left half of the screen.

## Right-Side Visualization Assets

### 1. Base Silhouette
- **File**: `yogaposte2.png`
- **Color**: White (as provided)
- **Position**: Centered in the right-side container, sticky while scrolling.
- **Role**: Serves as the base frame for the chakras to inhabit.

### 2. Chakra "Glows" (Dynamic Code-Generated or SVG Assets)
We will implement these as glowing circular elements with specific HSL colors for maximum vibrancy against the dark background.

| Chakra | Color Name | Hex Code | HSL Value | Position (approx on silhouette) |
|--------|------------|----------|-----------|----------------------------------|
| Root | Red | #FF4B2B | 9°, 100%, 58% | Base of spine |
| Sacral | Orange | #FFB75E | 33°, 100%, 68% | Below navel |
| Solar Plexus| Yellow | #F8EF42 | 57°, 94%, 61% | Upper abdomen |
| Heart | Green | #00B09B | 173°, 100%, 35% | Center of chest |
| Throat | Blue | #00D2FF | 191°, 100%, 50% | Throat area |
| Third Eye | Indigo | #4B0082 | 275°, 100%, 25% | Between eyebrows |
| Crown | Violet | #8E2DE2 | 272°, 75%, 53% | Top of head |

## Placement & Hierarchy
- **Container**: `#wisdom-visualization` (Right 50% of screen).
- **Sub-elements**: 
  - `.silhouette`: `yogaposte2.png` (opacity 0.6 initially).
  - `.chakra-point`: 7 points positioned absolutely over the silhouette.
  - `.chakra-glow`: Radial gradients behind/on each point that "expand" and "glow brighter" as the user scrolls to relevant text sections.

## Assets Recommended for USER to provide (Optional):
- **SVG version of yogaposte2**: For sharper lines and easier color manipulation via CSS.
- **Individual Chakra Symbols**: As seen in `Chakra.png` (the triangle, square, lotus, etc.) to be placed inside the glows as they emerge.
