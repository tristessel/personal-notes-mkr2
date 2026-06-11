const crypto = require("crypto");

function createPasswordHash(password) {
  const salt = crypto.randomBytes(8).toString("hex");
  const hash = crypto
    .createHash("sha256")
    .update(`${salt}:${password}`)
    .digest("hex");

  return `1000:${salt}:${hash}`;
}

function verifyPassword(password, storedHash) {
  if (!storedHash) {
    return false;
  }

  const parts = storedHash.split(":");

  if (parts.length !== 3) {
    return false;
  }

  const [, salt, hash] = parts;

  const newHash = crypto
    .createHash("sha256")
    .update(`${salt}:${password}`)
    .digest("hex");

  return hash === newHash;
}

function createToken() {
  return crypto.randomBytes(24).toString("hex");
}

function validateRegistrationData(name, email, password) {
  if (!name || !email || !password) {
    return {
      valid: false,
      message: "Усі поля є обов'язковими",
    };
  }

  if (!email.includes("@")) {
    return {
      valid: false,
      message: "Некоректний email",
    };
  }

  if (password.length < 6) {
    return {
      valid: false,
      message: "Пароль має містити мінімум 6 символів",
    };
  }

  return {
    valid: true,
    message: "Дані коректні",
  };
}

module.exports = {
  createPasswordHash,
  verifyPassword,
  createToken,
  validateRegistrationData,
};