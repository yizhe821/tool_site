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

async function pbkdf2(value, salt, iterations) {
  const key = await crypto.subtle.importKey("raw", encoder.encode(value), "PBKDF2", false, [
    "deriveBits"
  ]);
  const bits = await crypto.subtle.deriveBits(
    {
      name: "PBKDF2",
      hash: "SHA-256",
      salt,
      iterations
    },
    key,
    256
  );
  return new Uint8Array(bits);
}

const iterations = 210_000;
const salt = crypto.getRandomValues(new Uint8Array(16));
const hash = await pbkdf2(password, salt, iterations);
console.log(`pbkdf2$${iterations}$${bytesToBase64(salt)}$${bytesToBase64(hash)}`);
