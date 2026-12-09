import { CreateQuoteInput, UpdateQuoteInput, QuoteQuery } from './quotes.schema';
export declare function getMyQuotes(userId: string, query: QuoteQuery): Promise<{
    quotes: {
        user: {
            username: string;
            id: string;
            avatarUrl: string | null;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            savedBy: number;
        };
        text: string;
        author: string | null;
        source: string | null;
        mood: import(".prisma/client").$Enums.Mood | null;
        isPublic: boolean;
        tags: ({
            tag: {
                id: string;
                name: string;
            };
        } & {
            quoteId: string;
            tagId: string;
        })[];
        userId: string;
    }[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}>;
export declare function getDeckQuotes(userId: string, cursor?: string): Promise<{
    quotes: {
        user: {
            username: string;
            id: string;
            avatarUrl: string | null;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            savedBy: number;
        };
        text: string;
        author: string | null;
        source: string | null;
        mood: import(".prisma/client").$Enums.Mood | null;
        isPublic: boolean;
        tags: ({
            tag: {
                id: string;
                name: string;
            };
        } & {
            quoteId: string;
            tagId: string;
        })[];
        userId: string;
    }[];
    nextCursor: string | null;
}>;
export declare function getQuoteById(id: string, userId: string): Promise<{
    user: {
        username: string;
        id: string;
        avatarUrl: string | null;
    };
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        savedBy: number;
    };
    text: string;
    author: string | null;
    source: string | null;
    mood: import(".prisma/client").$Enums.Mood | null;
    isPublic: boolean;
    tags: ({
        tag: {
            id: string;
            name: string;
        };
    } & {
        quoteId: string;
        tagId: string;
    })[];
    userId: string;
}>;
export declare function createQuote(userId: string, input: CreateQuoteInput): Promise<{
    user: {
        username: string;
        id: string;
        avatarUrl: string | null;
    };
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        savedBy: number;
    };
    text: string;
    author: string | null;
    source: string | null;
    mood: import(".prisma/client").$Enums.Mood | null;
    isPublic: boolean;
    tags: ({
        tag: {
            id: string;
            name: string;
        };
    } & {
        quoteId: string;
        tagId: string;
    })[];
    userId: string;
}>;
export declare function updateQuote(id: string, userId: string, input: UpdateQuoteInput): Promise<{
    user: {
        username: string;
        id: string;
        avatarUrl: string | null;
    };
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        savedBy: number;
    };
    text: string;
    author: string | null;
    source: string | null;
    mood: import(".prisma/client").$Enums.Mood | null;
    isPublic: boolean;
    tags: ({
        tag: {
            id: string;
            name: string;
        };
    } & {
        quoteId: string;
        tagId: string;
    })[];
    userId: string;
}>;
export declare function deleteQuote(id: string, userId: string): Promise<void>;
export declare function saveQuote(userId: string, quoteId: string): Promise<void>;
export declare function unsaveQuote(userId: string, quoteId: string): Promise<void>;
export declare function getSavedQuotes(userId: string): Promise<{
    savedAt: Date;
    user: {
        username: string;
        id: string;
        avatarUrl: string | null;
    };
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        savedBy: number;
    };
    text: string;
    author: string | null;
    source: string | null;
    mood: import(".prisma/client").$Enums.Mood | null;
    isPublic: boolean;
    tags: ({
        tag: {
            id: string;
            name: string;
        };
    } & {
        quoteId: string;
        tagId: string;
    })[];
    userId: string;
}[]>;
export declare function getPublicQuotes(query: QuoteQuery): Promise<{
    quotes: {
        user: {
            username: string;
            id: string;
            avatarUrl: string | null;
        };
        id: string;
        createdAt: Date;
        updatedAt: Date;
        _count: {
            savedBy: number;
        };
        text: string;
        author: string | null;
        source: string | null;
        mood: import(".prisma/client").$Enums.Mood | null;
        isPublic: boolean;
        tags: ({
            tag: {
                id: string;
                name: string;
            };
        } & {
            quoteId: string;
            tagId: string;
        })[];
        userId: string;
    }[];
    total: number;
    page: number;
    limit: number;
    totalPages: number;
}>;
export declare function getRandomPublicQuote(): Promise<{
    user: {
        username: string;
        id: string;
        avatarUrl: string | null;
    };
    id: string;
    createdAt: Date;
    updatedAt: Date;
    _count: {
        savedBy: number;
    };
    text: string;
    author: string | null;
    source: string | null;
    mood: import(".prisma/client").$Enums.Mood | null;
    isPublic: boolean;
    tags: ({
        tag: {
            id: string;
            name: string;
        };
    } & {
        quoteId: string;
        tagId: string;
    })[];
    userId: string;
}>;
export declare function getMyAuthors(userId: string): Promise<(string | null)[]>;
//# sourceMappingURL=quotes.service.d.ts.map