import axios from 'axios';
import { tokenStore, StoredTokens } from '../store/tokenStore';

const CONNECT_BASE = 'https://connect.spotware.com';
const OPENAPI_BASE = 'https://api.ctrader.com';

export class CTraderOAuthService {
    /**
     * Generate the authorization URL to redirect users to cTrader login
     */
    getAuthUrl(): string {
        const clientId = process.env.CTRADER_CLIENT_ID;
        const redirectUri = process.env.CTRADER_REDIRECT_URI;

        if (!clientId || !redirectUri) {
            throw new Error('Missing CTRADER_CLIENT_ID or CTRADER_REDIRECT_URI');
        }

        const url = new URL('/apps/auth', CONNECT_BASE);
        url.searchParams.set('client_id', clientId);
        url.searchParams.set('redirect_uri', redirectUri);
        url.searchParams.set('response_type', 'code');
        url.searchParams.set('scope', 'trading');

        return url.toString();
    }

    /**
     * Exchange authorization code for access and refresh tokens
     */
    async exchangeCodeForTokens(code: string): Promise<StoredTokens> {
        const clientId = process.env.CTRADER_CLIENT_ID;
        const clientSecret = process.env.CTRADER_CLIENT_SECRET;
        const redirectUri = process.env.CTRADER_REDIRECT_URI;

        if (!clientId || !clientSecret || !redirectUri) {
            throw new Error('Missing cTrader OAuth environment variables');
        }

        try {
            const response = await axios.post(`${CONNECT_BASE}/apps/token`, {
                grant_type: 'authorization_code',
                code,
                client_id: clientId,
                client_secret: clientSecret,
                redirect_uri: redirectUri,
            });

            const now = Date.now();
            const expiresAt = now + (response.data.expires_in ?? 3600) * 1000 - 30_000; // 30s buffer

            return {
                accessToken: response.data.access_token,
                refreshToken: response.data.refresh_token,
                expiresAt,
            };
        } catch (error: any) {
            console.error('Token exchange error:', error.response?.data || error.message);
            throw new Error('Failed to exchange authorization code for tokens');
        }
    }

    /**
     * Refresh access token using refresh token
     */
    async refreshAccessToken(userId: string): Promise<StoredTokens> {
        const clientId = process.env.CTRADER_CLIENT_ID;
        const clientSecret = process.env.CTRADER_CLIENT_SECRET;
        const current = tokenStore.get(userId);

        if (!clientId || !clientSecret) {
            throw new Error('Missing OAuth credentials');
        }

        if (!current) {
            throw new Error('No tokens found for user');
        }

        try {
            const response = await axios.post(`${CONNECT_BASE}/apps/token`, {
                grant_type: 'refresh_token',
                refresh_token: current.refreshToken,
                client_id: clientId,
                client_secret: clientSecret,
            });

            const now = Date.now();
            const updated: StoredTokens = {
                accessToken: response.data.access_token,
                refreshToken: response.data.refresh_token ?? current.refreshToken,
                expiresAt: now + (response.data.expires_in ?? 3600) * 1000 - 30_000,
            };

            tokenStore.set(userId, updated);
            return updated;
        } catch (error: any) {
            console.error('Token refresh error:', error.response?.data || error.message);
            throw new Error('Failed to refresh access token');
        }
    }

    /**
     * Refresh token if needed (before expiry)
     */
    async refreshTokenIfNeeded(userId: string): Promise<void> {
        const tokens = tokenStore.get(userId);
        if (!tokens) return;

        if (Date.now() >= tokens.expiresAt) {
            await this.refreshAccessToken(userId);
        }
    }

    /**
     * Make authenticated API request
     */
    async apiGet<T>(userId: string, path: string): Promise<T> {
        await this.refreshTokenIfNeeded(userId);
        const tokens = tokenStore.get(userId);

        if (!tokens) {
            throw new Error('User not authenticated');
        }

        try {
            const url = new URL(path, OPENAPI_BASE).toString();
            const response = await axios.get<T>(url, {
                headers: { Authorization: `Bearer ${tokens.accessToken}` },
            });

            return response.data;
        } catch (error: any) {
            console.error('API request error:', error.response?.data || error.message);
            throw new Error(`Failed to fetch data from ${path}`);
        }
    }
}

export const ctraderOAuthService = new CTraderOAuthService();
