# PokeGuess

A Reddit Devvit application for animating characters, built with React, Vite, and TypeScript.

## 🚀 Technologies

- **Frontend**: React, Vite, TypeScript
- **Backend/Platform**: Devvit, Express (for local dev simulation)
- **Styling**: CSS (Vanilla/Modules)

## 📋 Prerequisites

- **Node.js**: Ensure you have Node.js installed.
- **Devvit CLI**: Install the Devvit CLI globally:
  ```bash
  npm install -g devvit
  ```
- **Login**: Log in to your Reddit account via Devvit:
  ```bash
  devvit login
  ```

## 🛠️ Installation

Clone the repository and install dependencies:

```bash
npm install
```

## 💻 Development

To start the development environment with concurrent servers for client, server, and Devvit playtest:

```bash
npm run dev
```

This will run:

- Client watcher (`npm run dev:client`)
- Server watcher (`npm run dev:server`)
- Devvit playtest (`npm run dev:devvit`)

## 📜 Scripts

| Script               | Description                                  |
| :------------------- | :------------------------------------------- |
| `npm run build`      | Builds both the client and server code.      |
| `npm run deploy`     | Builds the project and uploads it to Devvit. |
| `npm run launch`     | Builds, deploys, and publishes the app.      |
| `npm run type-check` | Runs TypeScript type checking.               |
| `npm run dev:client` | Runs the client build in watch mode.         |
| `npm run dev:server` | Runs the server build in watch mode.         |

## 📂 Project Structure

- `src/client`: Frontend React application code.
- `src/server`: Backend logic and server-side code.
- `devvit.json`: Configuration file for the Devvit app.
- `devvit.yaml`: (If present) Additional Devvit definitions.

## 🤝 Contributing

1. Fork the repository.
2. Create your feature branch (`git checkout -b feature/amazing-feature`).
3. Commit your changes (`git commit -m 'Add some amazing feature'`).
4. Push to the branch (`git push origin feature/amazing-feature`).
5. Open a Pull Request.
