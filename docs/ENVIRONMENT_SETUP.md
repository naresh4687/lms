# Environment Variables Setup

The project uses `.env` files to manage configurations for different environments. This guide explains all variables required for the project to function correctly.

## Backend Configuration (`backend/.env`)

Create a `.env` file in the `backend` directory. You can use `backend/.env.example` as a template.

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `PORT` | The port on which the backend server runs. | `5000` |
| `NODE_ENV` | Environment mode. | `development` or `production` |
| `MONGO_URI` | MongoDB connection string. | `mongodb://localhost:27017/lms_faculty` |
| `JWT_SECRET` | Secret key for signing JSON Web Tokens. | `yoursupersecretkey` |
| `JWT_EXPIRE` | Token expiration duration. | `7d` |
| `CLOUDINARY_CLOUD_NAME` | Your Cloudinary Cloud Name. | `your_name` |
| `CLOUDINARY_API_KEY` | Your Cloudinary API Key. | `your_key` |
| `CLOUDINARY_API_SECRET` | Your Cloudinary API Secret. | `your_secret` |
| `CLIENT_URL` | The URL of the frontend application (for CORS). | `http://localhost:3000` |

## Frontend Configuration (`frontend/.env`)

Create a `.env` file in the `frontend` directory.

| Variable | Description | Example / Default |
| :--- | :--- | :--- |
| `REACT_APP_API_URL` | Base URL for backend API requests. | `http://localhost:5000/api` |
| `REACT_APP_SOCKET_URL` | URL for Socket.IO connection. | `http://localhost:5000` |

> [!NOTE]
> In React, all environment variables must start with `REACT_APP_` to be accessible in the code via `process.env.REACT_APP_*`.

## Electron & Mobile (Capacitor)

For Electron development, additional variables might be needed if you are testing on a local network:

- `HOST`: Set to your local IP address (e.g., `192.168.1.5`) when running `npm run electron-dev` to allow mobile devices/Electron to connect to the React dev server.

## Security Best Practices

- **NEVER** commit `.env` files to version control (they are already included in `.gitignore`).
- Use strong, unique secrets for `JWT_SECRET`.
- Regularly rotate API keys for Cloudinary.
