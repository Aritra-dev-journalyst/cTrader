export interface StoredTokens {
    accessToken: string;
    refreshToken: string;
    expiresAt: number; // epoch ms
}

class InMemoryTokenStore {
    private store = new Map<string, StoredTokens>();

    get(userId: string): StoredTokens | undefined {
        return this.store.get(userId);
    }

    set(userId: string, tokens: StoredTokens): void {
        this.store.set(userId, tokens);
    }

    delete(userId: string): void {
        this.store.delete(userId);
    }
}

export const tokenStore = new InMemoryTokenStore();
