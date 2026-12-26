import { createCipheriv, createDecipheriv, createHash, randomBytes } from "node:crypto";
import { ENV } from "./env";

const PREFIX = "enc:v1:";

/**
 * Clave de cifrado para secretos guardados en la base (por ejemplo, las claves de una pasarela de pago).
 * Se recomienda definir PAYMENT_ENCRYPTION_KEY; si no existe se deriva de JWT_SECRET.
 * Si cambias esa clave, los secretos ya guardados dejan de poder leerse y hay que volver a cargarlos.
 */
function key() {
  const source = process.env.PAYMENT_ENCRYPTION_KEY || ENV.cookieSecret;
  if (!source) throw new Error("No hay clave para cifrar secretos (define PAYMENT_ENCRYPTION_KEY o JWT_SECRET)");
  return createHash("sha256").update(`mipymes-secrets-v1:${source}`).digest();
}

export const isEncryptedSecret = (value: string | null | undefined) => Boolean(value?.startsWith(PREFIX));

/** AES-256-GCM: cada valor lleva su propio vector y una etiqueta que detecta cualquier alteración. */
export function encryptSecret(plain: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", key(), iv);
  const body = Buffer.concat([cipher.update(plain, "utf8"), cipher.final()]);
  return PREFIX + Buffer.concat([iv, cipher.getAuthTag(), body]).toString("base64");
}

export function decryptSecret(stored: string) {
  if (!isEncryptedSecret(stored)) return stored; // valor antiguo, aún sin cifrar
  const raw = Buffer.from(stored.slice(PREFIX.length), "base64");
  const decipher = createDecipheriv("aes-256-gcm", key(), raw.subarray(0, 12));
  decipher.setAuthTag(raw.subarray(12, 28));
  return Buffer.concat([decipher.update(raw.subarray(28)), decipher.final()]).toString("utf8");
}
