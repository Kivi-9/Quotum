import { z } from 'zod';
export declare const createQuoteSchema: z.ZodObject<{
    text: z.ZodString;
    author: z.ZodOptional<z.ZodString>;
    source: z.ZodOptional<z.ZodString>;
    mood: z.ZodOptional<z.ZodNativeEnum<{
        INSPIRING: "INSPIRING";
        PHILOSOPHICAL: "PHILOSOPHICAL";
        SAD: "SAD";
        MOTIVATING: "MOTIVATING";
        HUMOROUS: "HUMOROUS";
        ROMANTIC: "ROMANTIC";
        WISE: "WISE";
    }>>;
    isPublic: z.ZodDefault<z.ZodBoolean>;
    tags: z.ZodDefault<z.ZodArray<z.ZodString, "many">>;
}, "strip", z.ZodTypeAny, {
    text: string;
    isPublic: boolean;
    tags: string[];
    author?: string | undefined;
    source?: string | undefined;
    mood?: "INSPIRING" | "PHILOSOPHICAL" | "SAD" | "MOTIVATING" | "HUMOROUS" | "ROMANTIC" | "WISE" | undefined;
}, {
    text: string;
    author?: string | undefined;
    source?: string | undefined;
    mood?: "INSPIRING" | "PHILOSOPHICAL" | "SAD" | "MOTIVATING" | "HUMOROUS" | "ROMANTIC" | "WISE" | undefined;
    isPublic?: boolean | undefined;
    tags?: string[] | undefined;
}>;
export declare const updateQuoteSchema: z.ZodObject<{
    text: z.ZodOptional<z.ZodString>;
    author: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    source: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    mood: z.ZodOptional<z.ZodOptional<z.ZodNativeEnum<{
        INSPIRING: "INSPIRING";
        PHILOSOPHICAL: "PHILOSOPHICAL";
        SAD: "SAD";
        MOTIVATING: "MOTIVATING";
        HUMOROUS: "HUMOROUS";
        ROMANTIC: "ROMANTIC";
        WISE: "WISE";
    }>>>;
    isPublic: z.ZodOptional<z.ZodDefault<z.ZodBoolean>>;
    tags: z.ZodOptional<z.ZodDefault<z.ZodArray<z.ZodString, "many">>>;
}, "strip", z.ZodTypeAny, {
    text?: string | undefined;
    author?: string | undefined;
    source?: string | undefined;
    mood?: "INSPIRING" | "PHILOSOPHICAL" | "SAD" | "MOTIVATING" | "HUMOROUS" | "ROMANTIC" | "WISE" | undefined;
    isPublic?: boolean | undefined;
    tags?: string[] | undefined;
}, {
    text?: string | undefined;
    author?: string | undefined;
    source?: string | undefined;
    mood?: "INSPIRING" | "PHILOSOPHICAL" | "SAD" | "MOTIVATING" | "HUMOROUS" | "ROMANTIC" | "WISE" | undefined;
    isPublic?: boolean | undefined;
    tags?: string[] | undefined;
}>;
export declare const quoteQuerySchema: z.ZodObject<{
    author: z.ZodOptional<z.ZodString>;
    mood: z.ZodOptional<z.ZodNativeEnum<{
        INSPIRING: "INSPIRING";
        PHILOSOPHICAL: "PHILOSOPHICAL";
        SAD: "SAD";
        MOTIVATING: "MOTIVATING";
        HUMOROUS: "HUMOROUS";
        ROMANTIC: "ROMANTIC";
        WISE: "WISE";
    }>>;
    tags: z.ZodOptional<z.ZodString>;
    search: z.ZodOptional<z.ZodString>;
    isPublic: z.ZodOptional<z.ZodEffects<z.ZodString, boolean, string>>;
    page: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    limit: z.ZodDefault<z.ZodEffects<z.ZodString, number, string>>;
    sort: z.ZodDefault<z.ZodEnum<["createdAt", "author"]>>;
}, "strip", z.ZodTypeAny, {
    sort: "createdAt" | "author";
    page: number;
    limit: number;
    search?: string | undefined;
    author?: string | undefined;
    mood?: "INSPIRING" | "PHILOSOPHICAL" | "SAD" | "MOTIVATING" | "HUMOROUS" | "ROMANTIC" | "WISE" | undefined;
    isPublic?: boolean | undefined;
    tags?: string | undefined;
}, {
    sort?: "createdAt" | "author" | undefined;
    search?: string | undefined;
    author?: string | undefined;
    mood?: "INSPIRING" | "PHILOSOPHICAL" | "SAD" | "MOTIVATING" | "HUMOROUS" | "ROMANTIC" | "WISE" | undefined;
    isPublic?: string | undefined;
    tags?: string | undefined;
    page?: string | undefined;
    limit?: string | undefined;
}>;
export type CreateQuoteInput = z.infer<typeof createQuoteSchema>;
export type UpdateQuoteInput = z.infer<typeof updateQuoteSchema>;
export type QuoteQuery = z.infer<typeof quoteQuerySchema>;
//# sourceMappingURL=quotes.schema.d.ts.map