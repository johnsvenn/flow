# Flow

A minimal desktop app for rapid repetitive data entry using keyboard shortcuts.

The app is designed specifically to facilitate the transcription of mindful observations as part of a conceptual art project, although it could be equally useful for recording other types of observations or notes such as a nature watch.

## Overview

Flow is an Electron-based desktop application designed for quick, efficient, and repetitive nature observations and data entry. It provides a focused interface for creating, managing, and searching through your notes using tag-based organization and markdown with frontmatter for metadata.

## Tech Stack

The application is built using the following technologies:
- **Electron**: For cross-platform desktop application capabilities.
- **Vue 3**: For the frontend user interface.
- **Vite (via electron-vite)**: For fast building and development.
- **Vitest**: For unit and component testing.

## Project Structure

- `src/main`: Electron main process code (backend).
- `src/preload`: Preload scripts for secure IPC communication between main and renderer processes.
- `src/renderer`: Vue 3 application code (frontend).
- `tests`: Test suites using Vitest.

## Getting Started

### Prerequisites

- Node.js (v18 or higher recommended)
- npm (Node Package Manager)

### Installation

1. Clone the repository or navigate to the project directory:
   ```bash
   cd flow
   ```
2. Install the dependencies:
   ```bash
   npm install
   ```

### Development

To start the application in development mode with Hot Module Replacement (HMR):

```bash
npm run dev
```

### Testing

The project uses Vitest for testing. To run the tests once:

```bash
npm run test
```

To run tests in watch mode during development:

```bash
npm run test:watch
```

### Building for Production

To build the application for your operating system:

**For macOS:**
```bash
npm run build:mac
```

**For Linux:**
```bash
npm run build:linux
```

The compiled application and installer files will be located in the `build/` directory (or as configured in `package.json`).

## License

This project is licensed under the MIT License.
