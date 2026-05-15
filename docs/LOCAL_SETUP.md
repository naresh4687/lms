# Local Setup Requirements

This guide provides the necessary steps to set up the development environment for the EduLMS project on your local machine.

## Prerequisites

Ensure you have the following installed:

- **Node.js**: v18.x or higher (Recommended: v20 LTS)
- **npm**: v9.x or higher (usually bundled with Node.js)
- **MongoDB**: v6.0 or higher (Local Community Edition or MongoDB Atlas)
- **Git**: Latest version
- **VS Code**: Recommended IDE

## OS-Specific Instructions

### Windows
1.  **Node.js**: Download and install from [nodejs.org](https://nodejs.org/).
2.  **MongoDB**: Install [MongoDB Community Server](https://www.mongodb.com/try/download/community) and [MongoDB Compass](https://www.mongodb.com/products/compass).
3.  **Git**: Install [Git for Windows](https://gitforwindows.org/).

### macOS
1.  **Homebrew**: Install Homebrew if you haven't already: `/bin/bash -c "$(curl -fsSL https://raw.githubusercontent.com/Homebrew/install/HEAD/install.sh)"`
2.  **Node.js**: `brew install node`
3.  **MongoDB**: 
    ```bash
    brew tap mongodb/brew
    brew install mongodb-community@6.0
    brew services start mongodb-community@6.0
    ```
4.  **Git**: `brew install git`

### Linux (Ubuntu/Debian)
1.  **Node.js**: Use NodeSource or NVM to install Node.js.
2.  **MongoDB**: Follow the [official MongoDB installation guide](https://www.mongodb.com/docs/manual/administration/install/on-linux/).
3.  **Git**: `sudo apt update && sudo apt install git`

## Recommended VS Code Extensions

To maintain code quality and productivity, we recommend the following extensions:

- **ESLint**: `dbaeumer.vscode-eslint`
- **Prettier**: `esbenp.prettier-vscode`
- **Tailwind CSS IntelliSense**: `bradlc.vscode-tailwindcss`
- **ES7+ React/Redux/React-Native snippets**: `dsznajder.es7-react-js-snippets`
- **Thunder Client** or **Postman**: For API testing.

## Next Steps

1.  Clone the repository:
    ```bash
    git clone <repository-url>
    cd lms
    ```
2.  Follow the [Installation Guide](../README.md#installation) in the main README.
3.  Configure your environment variables using the [Environment Setup Guide](./ENVIRONMENT_SETUP.md).
