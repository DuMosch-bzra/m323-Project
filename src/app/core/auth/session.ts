import { Credential } from '../resources/dto/credential';

/**
 * Client-side session: the JWT token plus the owner details that are
 * persisted in the Local Storage (R1.3).
 */
export interface Session {
  readonly token: string;
  readonly login: string;
  readonly firstname: string;
  readonly lastname: string;
  readonly bban: string;
}

export const SESSION_STORAGE_KEY = 'bwz.session';

/** Pure mapping from the backend credential to the session we keep on the client. */
export const toSession = ({ token, owner }: Credential): Session => ({
  token,
  login: owner.login,
  firstname: owner.firstname,
  lastname: owner.lastname,
  bban: owner.bban,
});

/** Type guard used when reading untrusted data back from the Local Storage. */
export const isSession = (value: unknown): value is Session =>
  typeof value === 'object' &&
  value !== null &&
  ['token', 'login', 'firstname', 'lastname', 'bban'].every(
    (key) => typeof (value as Record<string, unknown>)[key] === 'string',
  );

/** Parses the stored JSON, returning `null` for missing or malformed entries. */
export const parseSession = (raw: string | null): Session | null => {
  if (!raw) {
    return null;
  }
  try {
    const parsed: unknown = JSON.parse(raw);
    return isSession(parsed) ? parsed : null;
  } catch {
    return null;
  }
};
