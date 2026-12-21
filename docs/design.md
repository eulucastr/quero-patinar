# Quero Patinar: design rules

One look on iOS and Android. The values live in `src/theme/index.ts`; this file says how to use them.

## Identity

| Colour | Light | Use |
|---|---|---|
| Roxo `primary` | `#5B2EE5` | Main buttons, pins |
| Lima `accent` | `#C6F432` | Highlights and floating actions, always with dark text (`onAccent`) |
| Tinta `text` | `#241252` | Text |

- Dark mode has its own values for every colour token. People choose Claro, Escuro or Sistema (default) in Perfil; the choice is saved on the device (`src/theme/preference.ts`).
- Use `tint` (not `primary`) for coloured text and icons on a background, so it stays readable in dark mode.
- Never use lima for text on a light background.

## Rules

- **Font:** Nunito (400, 600, 700). Use `AppText` with a variant; do not set `fontWeight`.
- **Icons:** Ionicons only. Filled when selected, outline otherwise.
- **Spacing and corners:** use `spacing` and `radius`; no loose numbers.
- **Components:** use `src/components/ui` (`AppText`, `Button`, `Card`, `Chip`, `EmptyState`, `TextField`, `ChoiceGroup`, `FormScreen`) before creating new ones. Errors use the `danger` colour.
- **Navigation:** JavaScript tabs from `expo-router/js-tabs` and JavaScript stack from `expo-router/js-stack`, not the native ones.
- **Platforms:** no platform-specific styling without a clear reason.

## What stays native

Base map (Apple Maps on iOS, Google Maps on Android), keyboard, permission prompts and back gestures.
