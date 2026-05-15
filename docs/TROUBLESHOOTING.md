# Troubleshooting Guide

This guide addresses common issues encountered during development and provides solutions.

## General Issues

### `npm install` failures

- **Symptom**: Error messages about missing dependencies or version conflicts.
- **Solution**:
  - Ensure you are using the recommended Node.js version.
  - Delete `node_modules` and `package-lock.json` and run `npm install` again.
  - Run `npm cache clean --force`.

### Port already in use

- **Symptom**: Error saying "Port 5000 is already in use".
- **Solution**:
  - Kill the process running on that port:
    - **Windows**: `netstat -ano | findstr :5000`, then `taskkill /PID <PID> /F`
    - **Mac/Linux**: `lsof -i :5000`, then `kill -9 <PID>`
  - Or change the `PORT` in your `.env` file.

## Backend Issues

### MongoDB Connection Errors

- **Symptom**: "MongoParseError" or "MongooseServerSelectionError".
- **Solution**:
  - Ensure MongoDB is running locally.
  - Check if `MONGO_URI` in `.env` is correct.
  - If using Atlas, ensure your IP is whitelisted.

### CORS Errors

- **Symptom**: "Access to fetch at ... from origin ... has been blocked by CORS policy".
- **Solution**:
  - Ensure `CLIENT_URL` in `backend/.env` matches your frontend URL (including the port).
  - If using Electron or mobile, ensure the backend allows requests from the correct host/IP.

## Frontend Issues

### White Screen / Console Errors

- **Symptom**: The app loads but shows nothing.
- **Solution**:
  - Check the Browser Console (F12) for errors.
  - Ensure the backend is running and reachable.
  - Verify that `REACT_APP_API_URL` is set correctly.

### Tailwind / Styles not loading

- **Symptom**: Layout looks broken or unstyled.
- **Solution**:
  - Ensure `src/index.css` is imported in `src/index.js`.
  - Check for any CSS syntax errors in `index.css`.

## Electron & Mobile Issues

### Electron Crashes on Startup

- **Symptom**: Electron window opens and immediately closes or shows a crash dialog.
- **Solution**:
  - Disable Hardware Acceleration (this is already handled in `main.cjs` but worth checking).
  - Ensure `npm start` (React) is fully loaded before launching Electron.

### Socket.IO Not Connecting

- **Symptom**: Real-time features (like chat) don't work.
- **Solution**:
  - Check if `REACT_APP_SOCKET_URL` is correctly set in the frontend.
  - Ensure the backend is initializing Socket.IO on the same port as the Express server.
