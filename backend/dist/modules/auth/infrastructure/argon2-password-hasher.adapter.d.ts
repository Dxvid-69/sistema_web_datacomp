import { PasswordHasherPort } from '../application/ports/outbound/password-hasher.port';
export declare class Argon2PasswordHasherAdapter implements PasswordHasherPort {
    hash(plain: string): Promise<string>;
    compare(plain: string, hash: string): Promise<boolean>;
}
