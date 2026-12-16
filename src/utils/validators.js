export function isValidIndianPhone(phone) {
  const cleaned = String(phone || '').replace(/[\s\-+]/g, '');
  return /^(91)?[6-9]\d{9}$/.test(cleaned);
}

export function isValidPinCode(pin) {
  return /^[1-9]\d{5}$/.test(String(pin || '').trim());
}

export function isValidEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email || '').trim());
}
