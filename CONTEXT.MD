# cTrader DEMO Backend Integration (Node.js + TypeScript)
> Goal: Fetch Trade History, Fills, Positions, and PnL from cTrader DEMO using client_id and client_secret.  
> This backend is READ-ONLY and does NOT store data in database.

---

## 1. System Architecture

Frontend (React / Next)  
→ Backend API (Node + TypeScript)  
→ cTrader DEMO REST API  
→ JSON Response to frontend

Each user connects their own cTrader demo account via auth token.

---

## 2. API Environment

Base URL:
https://api.ctrader.com

yaml
Copy code

OAuth Endpoint:
https://connect.ctrader.com/oauth2

yaml
Copy code

---

## 3. Environment Variables (.env)

CTRADER_CLIENT_ID=your_client_id
CTRADER_CLIENT_SECRET=your_client_secret
CTRADER_REDIRECT_URI=http://localhost:4000/auth/ctrader/callback

yaml
Copy code

---

## 4. OAuth Login Flow

### Step 1: Redirect User To cTrader Login Page

GET https://connect.ctrader.com/oauth2/authorize
?client_id=CLIENT_ID
&response_type=code
&redirect_uri=REDIRECT_URI
&scope=trading

yaml
Copy code

User logs in and authorizes.

---

### Step 2: Exchange Code for Access Token

POST https://connect.ctrader.com/oauth2/token

css
Copy code

Payload:
```json
{
  "grant_type": "authorization_code",
  "code": "AUTH_CODE",
  "client_id": "CLIENT_ID",
  "client_secret": "CLIENT_SECRET",
  "redirect_uri": "REDIRECT_URI"
}
Expected Response:

json
Copy code
{
  "accessToken": "...",
  "refreshToken": "...",
  "expiresIn": 3600
}
5. Core Auth Utility
src/services/ctraderAuth.ts

exchangeAuthCode()

refreshAccessToken()

getAuthHeaders()

6. Account Discovery
Get Trading Accounts
makefile
Copy code
GET https://api.ctrader.com/me/accounts
Headers:
Authorization: Bearer ACCESS_TOKEN
Response:

json
Copy code
[
  {
    "accountId": 123456,
    "brokerName": "DemoBroker",
    "currency": "USD",
    "environment": "demo",
    "login": 789012
  }
]
Filter for:

ini
Copy code
environment === 'demo'
7. API: Fetch Positions (Open Trades)
bash
Copy code
GET https://api.ctrader.com/trading/accounts/{accountId}/positions
Response format:

ts
Copy code
interface Position {
  positionId: number;
  symbol: string;
  volume: number;
  direction: "BUY" | "SELL";
  unrealizedPnl: number;
  entryPrice: number;
}
8. API: Fetch Fills (Execution History)
bash
Copy code
GET https://api.ctrader.com/trading/accounts/{accountId}/orders/fills
Schema:

ts
Copy code
interface Fill {
  id: number;
  symbol: string;
  side: "BUY" | "SELL";
  volume: number;
  price: number;
  commission: number;
  executedAt: string;
}
9. API: Fetch Closed Trades (Deals)
bash
Copy code
GET https://api.ctrader.com/trading/accounts/{accountId}/deals
Trade Object:

ts
Copy code
interface Trade {
  dealId: number;
  symbol: string;
  volume: number;
  openPrice: number;
  closePrice: number;
  netProfit: number;
  closeTime: string;
}
10. API: PnL Calculation Strategy
Since API does not return daily PnL directly:

Closed PnL:
scss
Copy code
sum(trade.netProfit)
Open (Floating) PnL:
scss
Copy code
sum(position.unrealizedPnl)
Total:
arduino
Copy code
closed + open
11. API Routes (Backend)
Auth
pgsql
Copy code
GET  /auth/ctrader/login
GET  /auth/ctrader/callback
POST /auth/ctrader/refresh
Data Fetching
bash
Copy code
GET /ctrader/accounts
GET /ctrader/{accountId}/positions
GET /ctrader/{accountId}/fills
GET /ctrader/{accountId}/trades
GET /ctrader/{accountId}/pnl
12. Backend Folder Structure
pgsql
Copy code
src/
 ├── index.ts
 ├── routes/
 │   └── ctrader.routes.ts
 ├── services/
 │   ├── ctraderAuth.ts
 │   └── ctraderClient.ts
 └── utils/
     └── tokenStore.ts      // in-memory cache
13. Token Handling (In-Memory)
tokenStore.ts

Store accessToken per user session

Auto-refresh before expiry

NO DB used

Example:

ts
Copy code
const tokenStore = new Map<string, string>()
14. Error Strategy
Handle:

401 → Refresh token

429 → Retry with backoff

5xx → return graceful JSON error

15. Security Rules
Never expose client_secret to frontend

Redact tokens in logs

Enforce HTTPS for production

16. Minimal Axios Wrapper
ctraderClient.ts functions:

fetchAccounts()

fetchPositions()

fetchFills()

fetchDeals()

calculatePnl()

17. Output Models To Frontend (Unified JSON)
Example Response:
json
Copy code
{
  "accountId": 123456,
  "positions": [...],
  "fills": [...],
  "trades": [...],
  "pnl": {
    "closed": 420.5,
    "floating": -12.3,
    "total": 408.2
  }
}
18. Ready for Extensions
Later You Can Add:

DB storage

User accounts

Scheduled syncing

Trade analytics

Dashboard metrics

19. Final Result
✅ OAuth login
✅ Read-only data fetch
✅ Demo account filtering
✅ Live PnL calculation
✅ Multi-user ready
✅ No DB required

END

yaml
Copy code

---

If you want, I can next give you:

✅ **Working TypeScript code for ctraderAuth.ts**  
✅ **Axios request wrapper**  
✅ **Full Express route file**  
✅ **Token auto-refresh logic**  

Just tell me:  
> *"Give me the starter code files."*