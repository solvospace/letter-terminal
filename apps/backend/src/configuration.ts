export default () => ({
    server: {
        port: parseInt(process.env.PORT ?? "", 10) || 8081,
        nodeEnv: process.env.NODE_ENV,
        localhostUrl: process.env.LOCALHOST_URL,
        bodyLimit: process.env.BODY_LIMIT,
    },

    cors: {
        companyRegexOne: process.env.CORS_COMPANY_REGEX_ONE,
        companyRegexTwo: process.env.CORS_COMPANY_REGEX_TWO,
        localRegex: process.env.CORS_LOCAL_REGEX,
        origins: process.env.ORIGINS,
    },

    auth: {
        cookieAtAge: process.env.COOKIE_AT_AGE,
        cookieRtAge: process.env.COOKIE_RT_AGE,
        accessTokenExpiresIn: process.env.ACCESS_TOKEN_EXPIRES_IN,
        refreshTokenExpiresIn: process.env.REFRESH_TOKEN_EXPIRES_IN,
    },

    verification: {
        verificationCodeAge: process.env.VERIFICATION_CODE_AGE,
        resetCodeAge: process.env.RESET_CODE_AGE,
    },

    email: {
        fromMailId: process.env.FROM_MAIL_ID,
        resendApiKey: process.env.RESEND_API_KEY,
    },

    throttle: {
        disableThrottle: process.env.DISABLE_THROTTLE,
    },

    integrations: {
        githubToken: process.env.GITHUB_TOKEN,
    },

    database: {
        url: process.env.DATABASE_URL,
    },

    security: {
        captchaSecretKey: process.env.CAPTCHA_SECRET_KEY,
    },
});
