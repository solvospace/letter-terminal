type SignUpProperties = {
    name: string;
    email: string;
    password: string;
};

type SignInProperties = {
    email: string;
    password: string;
};

export type { SignUpProperties, SignInProperties };
