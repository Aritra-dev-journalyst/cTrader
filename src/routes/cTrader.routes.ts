import express from 'express';
import { ctraderOAuthService } from '../services/cTrader.service';
import { tokenStore } from '../store/tokenStore';

const router = express.Router();

// Debug endpoint to check configuration
router.get('/debug/config', (_req, res) => {
    res.json({
        clientId: process.env.CTRADER_CLIENT_ID,
        redirectUri: process.env.CTRADER_REDIRECT_URI,
        port: process.env.PORT,
    });
});

// Step 1: Redirect user to cTrader login
router.get('/auth/ctrader', (_req, res) => {
    try {
        const authUrl = ctraderOAuthService.getAuthUrl();
        console.log('🔗 Redirecting to:', authUrl);
        res.redirect(authUrl);
    } catch (error: any) {
        res.status(500).json({ error: error.message });
    }
});

// Step 2: OAuth callback - exchange code for tokens
router.get('/auth/ctrader/callback', async (req, res) => {
    const code = typeof req.query.code === 'string' ? req.query.code : undefined;

    if (!code) {
        return res.status(400).json({ error: 'Missing authorization code' });
    }

    try {
        // For demo: use a fixed userId. In production, map to authenticated user
        const userId = 'demo-user';
        const tokens = await ctraderOAuthService.exchangeCodeForTokens(code);
        tokenStore.set(userId, tokens);

        return res.json({
            message: 'Successfully connected to cTrader!',
            userId,
            expiresAt: new Date(tokens.expiresAt).toISOString(),
        });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// Get user's cTrader accounts
router.get('/api/accounts', async (_req, res) => {
    try {
        const userId = 'demo-user';
        const tokens = tokenStore.get(userId);

        if (!tokens) {
            return res.status(401).json({
                error: 'Not connected to cTrader',
                message: 'Please visit /auth/ctrader to connect your account',
            });
        }

        // Import client
        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();

        // Connect and fetch accounts
        await client.connect(tokens.accessToken);
        const accountsData = await client.getAccounts(tokens.accessToken);
        client.disconnect();

        return res.json({
            source: 'CTRADER',
            data: accountsData,
            fetchedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('Error fetching accounts:', error);
        return res.status(500).json({ error: error.message });
    }
});

// Get positions for an account
router.get('/api/accounts/:accountId/positions', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);

        if (!tokens) {
            return res.status(401).json({
                error: 'Not connected to cTrader',
                message: 'Please visit /auth/ctrader to connect your account',
            });
        }

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();

        await client.connect(tokens.accessToken);
        const positionsData = await client.getPositions(parseInt(accountId), tokens.accessToken);
        client.disconnect();

        return res.json({
            source: 'CTRADER',
            data: positionsData,
            fetchedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('Error fetching positions:', error);
        return res.status(500).json({ error: error.message });
    }
});

// Get deals (trade history) for an account
router.get('/api/accounts/:accountId/deals', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);

        if (!tokens) {
            return res.status(401).json({
                error: 'Not connected to cTrader',
                message: 'Please visit /auth/ctrader to connect your account',
            });
        }

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();

        await client.connect(tokens.accessToken);
        const dealsData = await client.getDeals(parseInt(accountId), tokens.accessToken);
        client.disconnect();

        return res.json({
            source: 'CTRADER',
            data: dealsData,
            fetchedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('Error fetching deals:', error);
        return res.status(500).json({ error: error.message });
    }
});

// Get fills (execution history) for an account  
router.get('/api/accounts/:accountId/fills', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);

        if (!tokens) {
            return res.status(401).json({
                error: 'Not connected to cTrader',
                message: 'Please visit /auth/ctrader to connect your account',
            });
        }

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();

        await client.connect(tokens.accessToken);
        const dealsData = await client.getDeals(parseInt(accountId), tokens.accessToken);
        client.disconnect();

        return res.json({
            source: 'CTRADER',
            data: dealsData,
            fetchedAt: new Date().toISOString(),
        });
    } catch (error: any) {
        console.error('Error fetching fills:', error);
        return res.status(500).json({ error: error.message });
    }
});

// --- Market Data Endpoints ---

// Get symbols
router.get('/api/accounts/:accountId/symbols', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.getSymbols(parseInt(accountId), tokens.accessToken);
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// Get assets
router.get('/api/accounts/:accountId/assets', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.getAssets(parseInt(accountId), tokens.accessToken);
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// Get history (candles)
router.get('/api/accounts/:accountId/history', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const { symbolId, interval } = req.query;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.getHistory(
            parseInt(accountId),
            tokens.accessToken,
            parseInt(symbolId as string),
            parseInt(interval as string)
        );
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// --- Account Management ---

// Get pending orders
router.get('/api/accounts/:accountId/pending', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.getPendingOrders(parseInt(accountId), tokens.accessToken);
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// Get profile
router.get('/api/accounts/:accountId/profile', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.getProfile(parseInt(accountId), tokens.accessToken);
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// --- Trading Execution ---

// Place order
router.post('/api/accounts/:accountId/order', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const order = req.body;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.placeOrder(parseInt(accountId), tokens.accessToken, order);
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

// Close position
router.post('/api/accounts/:accountId/position/close', async (req, res) => {
    try {
        const userId = 'demo-user';
        const { accountId } = req.params;
        const { positionId, volume } = req.body;
        const tokens = tokenStore.get(userId);
        if (!tokens) return res.status(401).json({ error: 'Not connected' });

        const { SimpleCTraderClient } = await import('../services/openApiClient');
        const client = new SimpleCTraderClient();
        await client.connect(tokens.accessToken);
        const data = await client.closePosition(parseInt(accountId), tokens.accessToken, parseInt(positionId), parseInt(volume));
        client.disconnect();
        return res.json({ source: 'CTRADER', data, fetchedAt: new Date().toISOString() });
    } catch (error: any) {
        return res.status(500).json({ error: error.message });
    }
});

export default router;
