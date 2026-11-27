
const STORAGE_KEY = "cacao-sambirano-profile-photos";

type ProfilePhotos = Record<string, string>;

function getAllPhotos(): ProfilePhotos {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    if (!stored) return {};

    const parsed: unknown = JSON.parse(stored);

    if (
      typeof parsed !== "object" ||
      parsed === null ||
      Array.isArray(parsed)
    ) {
      return {};
    }

    return parsed as ProfilePhotos;
  } catch {
    return {};
  }
}

export function getProfilePhoto(userId: string): string | null {
  if (!userId) return null;

  const photos = getAllPhotos();

  return photos[userId] ?? null;
}

export function saveProfilePhoto(
  userId: string,
  photo: string,
): void {
  if (!userId || !photo) {
    throw new Error("Utilisateur ou photo invalide.");
  }

  const photos = getAllPhotos();

  photos[userId] = photo;

  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
  } catch {
    throw new Error(
      "Impossible d'enregistrer la photo. L'espace de stockage du navigateur est peut-être insuffisant.",
    );
  }
}

export function deleteProfilePhoto(userId: string): void {
  if (!userId) return;

  const photos = getAllPhotos();

  delete photos[userId];

  localStorage.setItem(STORAGE_KEY, JSON.stringify(photos));
}
