export enum EmailTokenReferer {
    REGISTER = 1,
    FIND_PASSWORD = 2,
    RESET_EMAIL = 3
}

export enum EmailTokenExpires {
    BASE = 1000 * 60 * 5
}
