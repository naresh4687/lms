# Development Workflow Guide

This document outlines the architecture, coding standards, and best practices for developing on the EduLMS project.

## Architecture Overview

The project follows a decoupled client-server architecture:

- **Backend**: Express.js server providing a RESTful API and real-time communication via Socket.IO.
- **Frontend**: React.js SPA (Single Page Application) styled with custom CSS (Tailwind-like system).
- **Desktop**: Electron wrapper for the React frontend.
- **Mobile**: Capacitor-based Android application.

## Folder Structure

### Backend (`/backend`)
- `controllers/`: Logic for handling requests and responses.
- `models/`: Mongoose schemas for MongoDB.
- `routes/`: Express route definitions.
- `middleware/`: Custom middleware (auth, error handling).
- `utils/`: Helper functions (seeder, file upload).
- `uploads/`: Local storage for temporary file processing.

### Frontend (`/frontend`)
- `src/components/`: Reusable UI components.
- `src/pages/`: Main view components for each route.
- `src/context/`: React Context providers (Auth, Theme).
- `src/services/`: API communication logic (Axios instances).
- `src/utils/`: Helper functions and constants.
- `electron/`: Electron main and preload scripts.

## Coding Conventions

- **Naming**: 
  - Components: PascalCase (e.g., `CourseCard.jsx`).
  - Functions/Variables: camelCase (e.g., `fetchCourses`).
  - CSS Classes: kebab-case (e.g., `btn-primary`).
- **State Management**: Use React Hooks (`useState`, `useEffect`) and Context API for global state.
- **API Calls**: Use the pre-configured Axios instance in `services/api.js`.
- **Styling**: Prefer utility classes from `index.css`. Avoid inline styles unless dynamic.

## Branching Strategy

We follow a simplified Git Flow:

- `main`: Production-ready code.
- `develop`: Integration branch for features.
- `feature/*`: New features or improvements.
- `bugfix/*`: Bug fixes.

**Workflow**:
1. Pull latest `develop`.
2. Create a new feature branch: `git checkout -b feature/awesome-feature`.
3. Commit changes with descriptive messages.
4. Push and create a Pull Request to `develop`.

## Best Practices

- **Error Handling**: Always use `try...catch` in async functions and display user-friendly notifications (using `react-hot-toast`).
- **Performance**: Use `React.memo` or `useMemo` only when necessary for expensive computations.
- **Security**: Never store sensitive data in `localStorage` beyond the JWT. Use HTTP-only cookies if possible in production.
- **Validation**: Validate user input on both frontend (UI feedback) and backend (Mongoose schema / custom validation).
