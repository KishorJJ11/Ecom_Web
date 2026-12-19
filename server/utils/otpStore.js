const OTP_TTL_MS = 10 * 60 * 1000; // 10 minutes
const store = new Map();

const generateOtp = (email) => {
  const key = email.trim().toLowerCase();
  const otp = Math.floor(100000 + Math.random() * 900000).toString();
  store.set(key, { otp, expiresAt: Date.now() + OTP_TTL_MS });
  return otp;
};

const verifyOtp = (email, otp) => {
  const key = email.trim().toLowerCase();
  const record = store.get(key);
  if (!record) return false;
  if (Date.now() > record.expiresAt) {
    store.delete(key);
    return false;
  }
  return record.otp === String(otp).trim();
};

const clearOtp = (email) => {
  store.delete(email.trim().toLowerCase());
};

module.exports = {
  generateOtp,
  verifyOtp,
  clearOtp,
  OTP_TTL_MS,
};
