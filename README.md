## cTrader Backend (OAuth + Fetch Accounts/Trades)

### 1) Prerequisites
- Node.js 18+
- cTrader app credentials from `https://connect.spotware.com`

### 2) Configure Environment
Create a `.env` file in the project root with:

```
PORT=4000
CTRADER_CLIENT_ID=your_client_id
CTRADER_CLIENT_SECRET=your_client_secret
CTRADER_REDIRECT_URI=http://localhost:4000/auth/ctrader/callback
```

### 3) Install & Run (Windows PowerShell)

```
npm install
npm run dev
```

Open `http://localhost:4000/health` to verify the server is running.

### 4) Connect a User
1. Visit `http://localhost:4000/auth/ctrader` → login & authorize.
2. You’ll be redirected to `/auth/ctrader/callback` and the server will store tokens in memory (for demo).

### 5) Fetch Data
- Accounts: `GET http://localhost:4000/api/accounts`
- Deals (trades): `GET http://localhost:4000/api/accounts/{accountId}/deals`
- Positions: `GET http://localhost:4000/api/accounts/{accountId}/positions`

Note: This demo uses in-memory storage keyed to `demo-user`. Replace with your user management and a persistent DB for production.


