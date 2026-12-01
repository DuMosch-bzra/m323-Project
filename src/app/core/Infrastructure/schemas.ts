export interface NameInfo {
    firstname: string,
    lastname: string;
}

export interface Account {
    login: string,
    firstname: string,
    lastname: string,
    bban: string;
}

export interface AccountBalance {
    balance: number,
    account: Account;
}

export interface RegistrationInfo {
    login: string,
    firstname: string,
    lastname: string,
    password: string;
}

export interface LoginInfo {
    login: string,
    password: string;
}

export interface Credential {
    token: string,
    account: Account;
}

export interface Transaction {
    target: string,
    amount: number,
    category?: string;
}

export interface TransactionConfirmation {
    source: string,
    target: string,
    amount: number,
    category?: string,
    newBalance: number,
    date: string;
}

export interface TransactionQuery {
    query: {
        resultCount: number,
        count?: number,
        skip?: number,
        startDate?: string,
        endDate?: string;
    },
    transactions: TransactionConfirmation[];
}

export interface PushSubscription {
    endpoint: string,
    expirationTime?: string,
    keys?: {
        p256dh: string,
        auth: string;
    }
}

export interface PushActionMessage {
    data: { succeeded: boolean }
}

export interface ErrorMessage {
    message: string,
    data?: any;
}