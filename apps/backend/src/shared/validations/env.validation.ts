import { z } from "zod";

export const envSchema = z.object({
    NODE_ENV: z.enum(["development", "production", "test"]).default("development"),
    PORT: z.coerce.number().int().positive().default(8081),
    LOCALHOST_URL: z.string().url(),

    BODY_LIMIT: z.string().min(1),
    DISABLE_THROTTLE: z.enum(["true", "false"]).default("false"),

    CORS_COMPANY_REGEX_ONE: z.string().min(1),
    CORS_COMPANY_REGEX_TWO: z.string().min(1),
    CORS_LOCAL_REGEX: z.string().min(1),
    ORIGINS: z.string().min(1),

    COOKIE_AT_AGE: z.coerce.number().int().positive(),
    COOKIE_RT_AGE: z.coerce.number().int().positive(),

    ACCESS_TOKEN_EXPIRES_IN: z.string().min(1),
    REFRESH_TOKEN_EXPIRES_IN: z.string().min(1),

    VERIFICATION_CODE_AGE: z.coerce.number().int().positive(),
    RESET_CODE_AGE: z.coerce.number().int().positive(),

    FROM_MAIL_ID: z.string(),
    RESEND_API_KEY: z.string().min(1),

    GITHUB_TOKEN: z.string(),

    DATABASE_URL: z.string(),
    CAPTCHA_SECRET_KEY: z.string(),
});

export type Environment = z.infer<typeof envSchema>;

export function validate(config: Record<string, unknown>) {
    const parsed = envSchema.safeParse(config);

    if (!parsed.success) {
        const errors = z.flattenError(parsed.error);
        throw new Error("\x1b[31m✖\x1b[0m Invalid environment variables:", { cause: errors.fieldErrors });
    }

    return parsed.data;
}
