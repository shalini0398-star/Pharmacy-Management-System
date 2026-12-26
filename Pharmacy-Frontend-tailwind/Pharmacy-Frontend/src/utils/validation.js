// Same rules as the backend (AuthService.java), so mistakes are caught before sending.

const USERNAME = /^[A-Za-z0-9_.]{3,30}$/;
const EMAIL = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
const MOBILE = /^[6-9][0-9]{9}$/;

// "+91 98765-43210" -> "9876543210"
export function normalizeMobile(value = "") {
  const digits = value.replace(/\D/g, "");

  if (digits.length === 12 && digits.startsWith("91")) {
    return digits.slice(2);
  }

  if (digits.length === 11 && digits.startsWith("0")) {
    return digits.slice(1);
  }

  return digits;
}

// What the mobile box accepts while typing: digits only, at most 10.
// A pasted "+91 98765 43210" or "098765 43210" is cleaned to the 10 digit number.
export function sanitizeMobileInput(value = "") {
  const digits = value.replace(/\D/g, "");

  return (digits.length > 10 ? normalizeMobile(digits) : digits).slice(0, 10);
}

export function validateUsername(value = "") {
  const username = value.trim();

  if (!username) return "Username is required";

  if (!USERNAME.test(username)) {
    return "3-30 characters: letters, numbers, dot or underscore";
  }

  return "";
}

export function validateFullName(value = "") {
  const name = value.trim();

  if (name.length < 2) return "Please enter your full name";
  if (name.length > 100) return "Full name is too long";

  return "";
}

export function validateEmail(value = "") {
  const email = value.trim();

  if (!email) return "Email is required";
  if (email.length > 150 || !EMAIL.test(email)) {
    return "Please enter a valid email address";
  }

  return "";
}

export function validateMobile(value = "") {
  const mobile = normalizeMobile(value);

  if (!mobile) return "Mobile number is required";
  if (!MOBILE.test(mobile)) return "Enter a valid 10 digit mobile number";

  return "";
}

export function validateAddress(value = "") {
  const address = value.trim();

  if (address.length < 10) {
    return "Please enter your full delivery address (at least 10 characters)";
  }

  if (address.length > 255) return "Address must be 255 characters or less";

  return "";
}

export function validatePassword(value = "") {
  if (value.length < 8) return "Password must be at least 8 characters";
  if (value.length > 72) return "Password must be 72 characters or less";

  if (!/[A-Za-z]/.test(value) || !/[0-9]/.test(value)) {
    return "Password must contain at least one letter and one number";
  }

  return "";
}

// 0 (empty) ... 4 (strong) - only a visual hint under the password box
export function passwordStrength(value = "") {
  let score = 0;

  if (value.length >= 8) score += 1;
  if (/[A-Za-z]/.test(value) && /[0-9]/.test(value)) score += 1;
  if (/[A-Z]/.test(value) && /[a-z]/.test(value)) score += 1;
  if (/[^A-Za-z0-9]/.test(value) || value.length >= 12) score += 1;

  return value ? score : 0;
}
