# Together ❤️ — "Two hearts. One little universe."

A full-stack, cross-platform long-distance couples application built with **React Native Community CLI (Bare Workflow + TypeScript)** and **Node.js / Express / TypeScript / MongoDB / Socket.IO**.

## Project Structure

- `backend/` — Modular Express + TypeScript + Mongoose + Socket.IO API
- `mobile/` — React Native Community CLI (Bare Workflow) Android & iOS app

## Development Commands

### Backend
```bash
cd backend
cp .env.example .env
npm install
npm run dev
```

### Mobile (React Native CLI — No Expo)
```bash
cd mobile
npm install
npm run lint          # TypeScript check
npm start             # Metro bundler
npm run android       # Android debug build
npm run ios           # iOS debug build (macOS)
npm run pod:install   # CocoaPods installation (macOS)
```
