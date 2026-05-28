const encoder = new TextEncoder();
const password = process.argv.slice(2).join(" ");

if (!password) {
  console.error("Usage: npm run auth:hash -- <password>");
  process.exit(1);
}

function bytesToBase64(bytes) {
  let binary = "";
  for (const byte of bytes) {
    binary += String.fromCharCode(byte);
  }
  return btoa(binary);
}

async function sha256Password(value, salt) {
  const passwordBytes = encoder.encode(value);
  const input = new Uint8Array(salt.length + passwordBytes.length);
  input.set(salt, 0);
  input.set(passwordBytes, salt.length);
  const digest = await crypto.subtle.digest("SHA-256", input.buffer);
  return new Uint8Array(digest);
}

const salt = crypto.getRandomValues(new Uint8Array(16));
const hash = await sha256Password(password, salt);
console.log(`sha256$${bytesToBase64(salt)}$${bytesToBase64(hash)}`);
