export interface PasswordHasherPort {
    hash(plain: string): Promise<string>;
    compare(plain: string, hash: string): Promise<boolean>;
}
export declare const PASSWORD_HASHER: unique symbol;
