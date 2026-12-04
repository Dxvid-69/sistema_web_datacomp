export class Email {
  private readonly value: string;

  constructor(email: string) {
    const trimmed = (email || '').trim().toLowerCase();
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!trimmed || !emailRegex.test(trimmed) || trimmed.length > 254) {
      throw new Error(`Invalid email address: ${email}`);
    }
    this.value = trimmed;
  }

  getValue(): string {
    return this.value;
  }

  equals(other: Email): boolean {
    return this.value === other.value;
  }

  toString(): string {
    return this.value;
  }
}
