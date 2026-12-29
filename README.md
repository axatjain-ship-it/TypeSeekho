# TypeSeekho ⌨️

### Learn to Type. Practice with Purpose. Track Your Progress.

TypeSeekho is a browser-based typing learning platform designed to help users improve their typing speed, accuracy, and confidence through structured lessons, interactive practice, typing games, and performance tracking.

## ✨ Features

- **Structured Learning:** Follow progressive typing lessons and unlock new levels as you improve.
- **Practice Drills:** Practice keyboard rows, fingers, words, and sentences.
- **Typing Games:** Improve your reflexes with Catch the Letter and Rocket Typing.
- **Timed Typing Tests:** Measure your typing speed and accuracy.
- **Progress Dashboard:** Review performance, achievements, typing history, and weaker keys.
- **Local Data Persistence:** Keep your learning progress saved in your browser.
- **Data Management:** Export, restore, or reset your learning data.
- **Responsive Interface:** Use the application across desktop and mobile screen sizes.

## 🖥️ Preview

<!-- Add screenshots to public/screenshots/ and replace these placeholders. -->

| Home Dashboard                                | Learning Experience                                   |
| --------------------------------------------- | ----------------------------------------------------- |
| <!-- ![Home](public/screenshots/home.png) --> | <!-- ![Learning](public/screenshots/learning.png) --> |

| Typing Practice                                       | Progress Dashboard                                    |
| ----------------------------------------------------- | ----------------------------------------------------- |
| <!-- ![Practice](public/screenshots/practice.png) --> | <!-- ![Progress](public/screenshots/progress.png) --> |

## 🛠️ Tech Stack

| Technology            | Purpose                           |
| --------------------- | --------------------------------- |
| React 19              | User interface                    |
| TypeScript            | Type safety                       |
| Vite                  | Development and production builds |
| Tailwind CSS          | Styling                           |
| React Router          | Application navigation            |
| Dexie.js / IndexedDB  | Local data persistence            |
| Recharts              | Progress visualizations           |
| Lucide React          | Icons                             |
| Vitest                | Unit and component testing        |
| React Testing Library | UI testing                        |
| Playwright            | End-to-end testing                |
| axe-core              | Accessibility testing             |

## 🚀 Getting Started

### Prerequisites

- Node.js (LTS recommended)
- npm
- Git

### Installation

1. Clone the repository:

   ```bash
   git clone https://github.com/axatjain-ship-it/TypeSeekho.git
   ```

2. Navigate to the project directory:

   ```bash
   cd TypeSeekho
   ```

3. Install dependencies:

   ```bash
   npm install
   ```

4. Start the development server:

   ```bash
   npm run dev
   ```

5. Open the local URL displayed in your terminal.

## 🧪 Testing

Run the available quality checks:

```bash
# Run unit and component tests
npm run test:run

# Run end-to-end tests
npm run test:e2e

# Run ESLint
npm run lint

# Type-check and create a production build
npm run build
```

Playwright may require browser installation on a new machine:

```bash
npx playwright install
```

## 📁 Project Structure

```text
TypeSeekho/
├── docs/               # Product, design and tech-stack documentation
├── e2e/                # Playwright end-to-end tests
├── public/             # Static assets
├── src/
│   ├── components/     # Reusable UI components
│   ├── config/         # Lessons, keyboard layouts and content
│   ├── db/             # Local database and repositories
│   ├── engine/         # Typing metrics and core logic
│   ├── games/          # Typing game logic
│   ├── hooks/          # React hooks
│   ├── pages/          # Application pages
│   ├── services/       # Application services
│   └── test/           # Test setup and utilities
├── index.html
├── package.json
└── vite.config.ts
```

## 🔐 Privacy & Data

TypeSeekho follows a local-first approach. Learning progress is stored in the browser using IndexedDB.

The core application does not require user accounts, API keys, or a paid backend. Users can manage their locally stored learning data through the application.

**Note:** Browser data can be lost if site data is cleared. Export your progress periodically if you want to keep a backup.

## 🗺️ Future Improvements

Potential areas for future development include:

- Optional cross-device progress synchronization.
- More lessons, drills, and typing games.
- Additional typing challenges and learning analytics.
- Further accessibility and performance improvements.

## 🤝 Contributing

Contributions, ideas, and bug reports are welcome. Feel free to open an issue or submit a pull request.

## 📄 License

No open-source license has been added yet. All rights are reserved unless a license is subsequently included in this repository.

---

**Built with ❤️ as TypeSeekho.**
