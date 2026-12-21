# Quero Patinar: project scope

Last updated: 2026-12-21

## Problem

Brazilian roller skaters have a hard time finding other people to skate with.

## Product

A free social network for skaters, with a map as its main feature. The whole interface is in Brazilian Portuguese.

- **Skates:** inline and quad.
- **Modalities:** all, including passeio/urbano, street, park, freestyle slalom, velocidade, downhill, dança, artístico, hockey, roller derby and "outra". A person can pick several, and can filter spots, events and skaters by them.
- **Region:** the map covers all of Brazil. The first spots, events and tests are in Rio de Janeiro. Nothing is locked to Rio.
- **Platforms:** iOS first (the available test device is an iPhone), Android later. Code stays cross-platform.

## Groups (Comunidade)

Skater groups form around cities. A group has a name, logo, city, description and participants, and organizes events.

- Any user can create a group and join any other group, with no approval.
- Each group has a pin on the map, at a public meeting place. New groups are found only on the Mapa tab; Comunidade lists your own groups.
- The creator is the admin and can edit or delete the group.
- Events will be able to belong to a group.
- Needed before public launch: reporting groups and removing members.

## Moderation

New groups and spots are visible right away and marked as pending. An admin approves or rejects them in the Moderação tab. Rejected items are hidden from everyone except their creator and admins, and can be restored. Editing an approved group sends it back to pending. Events will use the same flow.

Content created by an admin is approved automatically. The map opens at the person's current location, or Rio de Janeiro if unavailable.

Admins are added only in the Supabase SQL Editor; the database enforces the permissions.

## Features by phase

Spots and events come first because they stay useful while there are few users.

### 1. First release (MVP)

- Sign-up and profile (skates, modalities, skill level, city)
- Groups: create, join, leave (Comunidade tab)
- Map with skating spots
- Adding spots with photos
- Events with "Eu vou" (RSVP) and a share link
- Report, block and account deletion

### 2. Connection

- Skaters on the map
- "Estou patinando agora" check-in that expires
- Connection requests
- 1:1 chat
- Push notifications

### 3. Community

- Photo feed, likes and comments
- Spot ratings
- Group chats
- Group moderation

## Safety and privacy rules

- Never show anyone's exact or home position.
- Visibility on the map is opt-in and shows an approximate area.
- Follow the LGPD (Brazil's data protection law).
- Users can report and block, and can delete their account.

## Technologies

| Part | Choice |
|---|---|
| App | React Native with Expo, TypeScript, Expo Router |
| Backend | Supabase: Auth, Postgres, Storage, Realtime |
| Location queries | PostGIS |
| Map | `react-native-maps` (Apple Maps on iOS). MapLibre is the alternative if more customization is needed |
| Notifications | Expo Notifications |

## Development on iOS from Windows

- Start on Expo SDK 58, which matches the App Store version of Expo Go on 2026-12-21. SDK 59 is due in early January 2027.
- Early development uses Expo Go and is free.
- Push notifications, custom native code, TestFlight and the App Store release need EAS cloud builds and the Apple Developer Program (about US$99/year).
- Offering Google sign-in likely means also offering Sign in with Apple.

## Costs

The app is free to users, so running costs fall on the project:

- Apple Developer Program, about US$99/year
- Supabase paid plan at launch (the free plan has limited storage and pauses inactive projects)
- EAS builds beyond the free tier
- Google Play developer registration when Android ships

## Open points

- Minimum age for users
- Whether "Quero Patinar" is free in the app stores, as a domain and as a trademark
