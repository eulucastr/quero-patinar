# Quero Patinar: design rules

One look on iOS and Android, white and near-black, with colour coming from the map, photos and three highlights. The values live in `src/theme/index.ts`.

## Colours

| Token | Value | Use |
|---|---|---|
| `spot` | `#0A9396` | Spots. Near-black on top (`onSpot`) |
| `group` | `#EE9B00` | Groups. Near-black on top (`onGroup`) |
| `event` | `#AE2012` | Events. White on top (`onEvent`) |
| `primary` | near-black | General actions and the tab bar (inverted in dark mode) |
| `accent` | light grey | Secondary actions |

- Highlights mark what something is: pins, chips, buttons and tags. Never for general actions.
- Use highlights as fills or rings, not as text colour: orange on white is unreadable.
- Never rely on colour alone: each type also has its icon or label.
- Red is also the colour of events, so errors and destructive actions need clear wording.
- Dark mode has its own values. People choose Claro, Escuro or Sistema (default) in Perfil.

## Rules

- **Font:** Inter. Use `AppText` with a variant; do not set `fontWeight`.
- **Icons:** Ionicons only.
- **Shapes:** very rounded (`radius`), soft `shadow` on anything floating. Use `spacing`, no loose numbers.
- **Components:** use `src/components/ui` before creating new ones.
- **Navigation:** floating tab bar (`src/components/floating-tab-bar.tsx`) with a **+** button. Screens inside tabs leave room with `useTabBarSpace()`. The stack uses `expo-router/js-stack`.
- **Map:** full screen, with search, filter chips and details sliding up from the bottom.
- **Map headers:** profile (the city) and group page (its pin) open with a still map (`components/map-header.tsx`), with the avatar or logo overlapping it.
- **Lists and forms:** types are marked with `Tag` (icon + label); inputs are filled with `accent`; buttons that delete use the `danger` variant with an icon and a clear label.
- **Platforms:** no platform-specific styling without a clear reason.

## What stays native

Base map (Apple Maps on iOS, Google Maps on Android), keyboard, permission prompts and back gestures.
