## Setup

### 1. **Install and start PostgreSQL:**

```bash
# macOS with Homebrew
brew install postgresql
brew services start postgresql

# Or start manually
pg_ctl -D /usr/local/var/postgres start
```

### 2. **Create database:**

```bash
createdb google_calendar_app
```

### 3. **Setup database schema:**

```bash
cd server
npm run db:setup
```

### 4. **Install dependencies:**

```bash
# Server
cd server
npm install

# Client
cd ../client
npm install
```

### 5. **Run the application:**

```bash
# Terminal 1 - Start server
cd server
npm run dev

# Terminal 2 - Start client
cd client
npm run dev
```

### 6. **Open http://localhost:5173**

**Note:** The application uses your system username to connect to PostgreSQL. No additional user setup is required.
