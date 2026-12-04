export interface GoogleVerifiedProfile {
  sub: string;
  email: string;
  emailVerified: boolean;
  name: string;
  picture?: string;
}

export interface GoogleTokenVerifyInput {
  credential?: string;
  accessToken?: string;
}

export interface GoogleTokenVerifierPort {
  getClientId(): string | null;
  verify(input: GoogleTokenVerifyInput): Promise<GoogleVerifiedProfile>;
}

export const GOOGLE_TOKEN_VERIFIER = Symbol('GOOGLE_TOKEN_VERIFIER');
