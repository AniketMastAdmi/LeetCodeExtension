# LeetCode2GitHub 🚀

A production-ready, feature-packed Chrome & Brave Extension (Manifest V3) that automatically detects accepted LeetCode submissions, extracts solution details, generates AI-powered approach explanations, and pushes everything directly to your GitHub repository.

![LeetCode2GitHub Banner](https://raw.githubusercontent.com/github/explore/main/topics/chrome/chrome.png)

---

## ✨ Features

- **Automated Sync**: Seamlessly listens for `Accepted` submissions on `leetcode.com` & `leetcode.cn` and pushes code to your GitHub repo in real time.
- **AI Approach & Complexity Analysis**: Integrates with **Google Gemini API** & **OpenAI API** to automatically generate algorithmic approaches, time complexities, and space complexities. Fallback generation included if no key is provided.
- **Clean Repository Hierarchy**: Organizes problems into standard folders:
  ```
  LeetCode/
  ├── Easy/
  │   └── 0001_Two_Sum/
  │       ├── README.md
  │       └── solution.py
  ├── Medium/
  ├── Hard/
  ├── README.md
  └── stats.json
  ```
- **Automated Root README & stats.json**: Maintains real-time stats (Total Solved, Easy/Medium/Hard breakdown, language statistics) and solved problems table in your repository's root `README.md` and `stats.json`.
- **Duplicate Prevention**: Intelligently checks existing file content & Git SHAs to update code without producing duplicate commits.
- **Offline Queue & Auto-Retry**: Network failure or rate limits automatically queue submissions locally (`chrome.storage.local`). Chrome Alarms periodically retry queued items.
- **Interactive Popup Dashboard**: Features connection status, repository quick-links, stats summary, language breakdown, search & filter by difficulty/language, manual "Sync All" button, and Dark/Light theme switching.
- **Options & Security**: Securely stores GitHub PAT and API keys using `chrome.storage.sync`. Never exposes secrets to web pages.

---

## 🛠️ Tech Stack

- **Manifest V3**: Chrome / Brave Extension API specification.
- **React 18 & TypeScript**: Strongly typed, modular user interface.
- **Vite & Rollup**: High-performance multi-entry build pipeline.
- **TailwindCSS**: Sleek dark & light glassmorphic user experience.
- **GitHub REST API (v3)**: Direct contents API integration for commit management.
- **Vitest**: Unit testing suite.

---

## 📦 Installation & Setup

### Prerequisites

- **Node.js** (v18.x or higher)
- **npm** (v9.x or higher)
- Google Chrome or Brave Browser

### 1. Build the Extension locally

```bash
# Clone or navigate to the project directory
cd LeetCode2GitHub

# Install dependencies
npm install

# Build production bundle
npm run build
```

This generates a `dist/` directory containing the complete extension build.

### 2. Load into Chrome / Brave Browser

1. Open Chrome or Brave browser and navigate to `chrome://extensions/` (or `brave://extensions/`).
2. Enable **Developer mode** in the top right corner.
3. Click **Load unpacked**.
4. Select the **`dist`** folder generated inside `LeetCode2GitHub`.
5. The **LeetCode2GitHub** extension icon will now appear in your browser toolbar!

---

## ⚙️ Configuration (Options Page)

1. Right-click the extension icon and select **Options** (or click **Configure** in the Popup Dashboard).
2. Configure **GitHub Settings**:
   - **GitHub Username**: Your GitHub username.
   - **Repository Name**: Target repository (e.g. `LeetCode-Solutions`).
   - **Target Branch**: Default `main`.
   - **Personal Access Token (PAT)**: Create a token on GitHub (`Settings` -> `Developer Settings` -> `Personal Access Tokens` -> `Tokens (classic)` or `Fine-grained`) with **`repo`** scope permissions.
3. (Optional) Configure **AI Settings**:
   - Choose **Gemini API** or **OpenAI API**.
   - Paste your API Key.
4. Click **Save Configuration** and click **Test GitHub API Connection** to verify setup!

---

## 💻 Development Instructions

```bash
# Run Vite dev server
npm run dev

# Run Vitest test suite
npm run test

# Run ESLint check
npm run lint

# Format codebase with Prettier
npm run format

# Production build
npm run build
```

---

## 📚 GitHub REST API Reference Documentation

- [GitHub Contents API](https://docs.github.com/en/rest/repos/contents)
- [Chrome Extension Storage API](https://developer.chrome.com/docs/extensions/reference/api/storage)
- [Chrome Extension Alarms API](https://developer.chrome.com/docs/extensions/reference/api/alarms)
- [Google Gemini API Docs](https://ai.google.dev/docs)
- [OpenAI API Docs](https://platform.openai.com/docs/api-reference)

---

## 📄 License

MIT License © 2026 LeetCode2GitHub Team
