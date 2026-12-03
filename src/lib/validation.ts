export interface PasswordChecks {
  startsWithCapital: boolean;
  minLength8: boolean;
  hasAlphabet: boolean;
  hasNumber: boolean;
  hasSpecial: boolean;
}

export function checkStrongPassword(password: string): {
  isValid: boolean;
  checks: PasswordChecks;
  error: string;
} {
  const checks: PasswordChecks = {
    startsWithCapital: /^[A-Z]/.test(password),
    minLength8: password.length >= 8,
    hasAlphabet: /[a-z]/.test(password) && /[a-zA-Z]/.test(password),
    hasNumber: /[0-9]/.test(password),
    hasSpecial: /[^A-Za-z0-9]/.test(password),
  };

  let error = "";
  if (!checks.startsWithCapital) {
    error = "Password ka pehla letter Capital (A-Z) hona chahiye.";
  } else if (!checks.minLength8) {
    error = "Password kam se kam 8 characters ka hona chahiye.";
  } else if (!checks.hasAlphabet) {
    error = "Password mein lowercase letters (a-z) bhi hone chahiye.";
  } else if (!checks.hasNumber) {
    error = "Password mein kam se kam ek number (0-9) hona chahiye.";
  } else if (!checks.hasSpecial) {
    error =
      "Password mein kam se kam ek special character (@, #, $, %, !, &) hona chahiye.";
  }

  return {
    isValid: Object.values(checks).every(Boolean),
    checks,
    error,
  };
}

export function isValidEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim());
}
