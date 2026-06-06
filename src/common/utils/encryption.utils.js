import crypto from "node:crypto";
const { publicKey, privateKey } = crypto.generateKeyPairSync("rsa", {
  modulusLength: 2048,
});

export function encyption(plaintext) {
  const iv = crypto.randomBytes(16);
  return crypto
    .publicEncrypt(publicKey, Buffer.from(plaintext))
    .toString("hex");
}
export function decyption(encryptData) {
  return crypto.privateDecrypt(privateKey,Buffer.from(encryptData,"hex")).toString("utf-8")
}
