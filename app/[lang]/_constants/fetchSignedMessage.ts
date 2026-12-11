import { signedMessageUrl } from './pgpFingerprint';

export async function fetchSignedMessage(): Promise<string | null> {
  try {
    const response = await fetch(signedMessageUrl, {
      next: { revalidate: 3600 },
    });
    if (!response.ok) return null;
    const message = await response.text();
    return message.startsWith('-----BEGIN PGP SIGNED MESSAGE-----')
      ? message
      : null;
  } catch {
    return null;
  }
}
