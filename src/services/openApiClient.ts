import { CTraderConnection } from '@reiryoku/ctrader-layer';

const DEMO_HOST = 'demo.ctraderapi.com';
const DEMO_PORT = 5035;

export class SimpleCTraderClient {
    private connection: CTraderConnection | null = null;

    /**
     * Connect and authenticate
     */
    async connect(accessToken: string): Promise<void> {
        const clientId = process.env.CTRADER_CLIENT_ID;
        const clientSecret = process.env.CTRADER_CLIENT_SECRET;

        if (!clientId || !clientSecret) {
            throw new Error('Missing client credentials');
        }

        // Create connection
        this.connection = new CTraderConnection({
            host: DEMO_HOST,
            port: DEMO_PORT,
        });

        // Connect
        await this.connection.open();

        // Authenticate application
        await this.connection.sendCommand('ProtoOAApplicationAuthReq', {
            clientId,
            clientSecret,
        });

        console.log('✅ Authenticated with cTrader Open API');
    }

    /**
     * Get accounts by access token
     */
    async getAccounts(accessToken: string): Promise<any> {
        if (!this.connection) {
            throw new Error('Not connected');
        }

        const response = await this.connection.sendCommand(
            'ProtoOAGetAccountListByAccessTokenReq',
            { accessToken }
        );

        return response;
    }

    /**
     * Authenticate trading account
     */
    async authorizeAccount(accountId: number, accessToken: string): Promise<void> {
        if (!this.connection) {
            throw new Error('Not connected');
        }

        await this.connection.sendCommand('ProtoOAAccountAuthReq', {
            ctidTraderAccountId: accountId,
            accessToken,
        });
    }

    /**
     * Get positions for account
     */
    async getPositions(accountId: number, accessToken: string): Promise<any> {
        if (!this.connection) {
            throw new Error('Not connected');
        }

        // Authorize account first
        await this.authorizeAccount(accountId, accessToken);

        const response = await this.connection.sendCommand('ProtoOAReconcileReq', {
            ctidTraderAccountId: accountId,
        });

        return response;
    }

    /**
     * Get deals for account
     */
    async getDeals(
        accountId: number,
        accessToken: string,
        fromTimestamp?: number,
        toTimestamp?: number
    ): Promise<any> {
        if (!this.connection) {
            throw new Error('Not connected');
        }

        // Authorize account first
        await this.authorizeAccount(accountId, accessToken);

        const response = await this.connection.sendCommand('ProtoOADealListReq', {
            ctidTraderAccountId: accountId,
            fromTimestamp: fromTimestamp || Date.now() - 30 * 24 * 60 * 60 * 1000,
            toTimestamp: toTimestamp || Date.now(),
        });

        return response;
    }

    /**
     * Get all symbols (tradable pairs)
     */
    async getSymbols(accountId: number, accessToken: string): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        return this.connection.sendCommand('ProtoOASymbolsListReq', { ctidTraderAccountId: accountId });
    }

    /**
     * Get all assets (currencies)
     */
    async getAssets(accountId: number, accessToken: string): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        return this.connection.sendCommand('ProtoOAAssetListReq', { ctidTraderAccountId: accountId });
    }

    /**
     * Get historical candles (OHLCV)
     */
    async getHistory(accountId: number, accessToken: string, symbolId: number, interval: number): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        return this.connection.sendCommand('ProtoOAGetTrendbarsReq', {
            ctidTraderAccountId: accountId,
            symbolId,
            period: interval,
            fromTimestamp: Date.now() - 30 * 24 * 60 * 60 * 1000, // Last 30 days
            toTimestamp: Date.now(),
        });
    }

    /**
     * Get pending orders
     */
    async getPendingOrders(accountId: number, accessToken: string): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        // ReconcileReq returns both positions and pending orders
        return this.connection.sendCommand('ProtoOAReconcileReq', { ctidTraderAccountId: accountId });
    }

    /**
     * Get trader profile (leverage, margin, etc.)
     */
    async getProfile(accountId: number, accessToken: string): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        return this.connection.sendCommand('ProtoOAGetAccountListByAccessTokenReq', { accessToken });
    }

    /**
     * Place a new order
     */
    async placeOrder(accountId: number, accessToken: string, order: any): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        return this.connection.sendCommand('ProtoOANewOrderReq', {
            ctidTraderAccountId: accountId,
            ...order
        });
    }

    /**
     * Close a position
     */
    async closePosition(accountId: number, accessToken: string, positionId: number, volume: number): Promise<any> {
        if (!this.connection) throw new Error('Not connected');
        await this.authorizeAccount(accountId, accessToken);
        return this.connection.sendCommand('ProtoOAClosePositionReq', {
            ctidTraderAccountId: accountId,
            positionId,
            volume
        });
    }

    /**
     * Disconnect
     */
    disconnect(): void {
        if (this.connection) {
            this.connection.close();
            this.connection = null;
        }
    }
}
