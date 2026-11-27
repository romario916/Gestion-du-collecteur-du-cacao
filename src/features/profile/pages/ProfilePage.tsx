
import {
  useState,
  type FormEvent,
  type ChangeEvent,
} from "react";

import {
  UserRound,
  Mail,
  ShieldCheck,
  LockKeyhole,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  Camera,
  Trash2,
  ImagePlus,
} from "lucide-react";

import { useAuth } from "../../../context/AuthContext";
import { changeOwnPassword } from "../../users/users.service";

const ROLE_LABELS: Record<string, string> = {
  ADMIN: "Administrateur",
  RESPONSABLE_PRODUCTION: "Responsable de production",
  MAGASINIER: "Magasinier",
  COMMERCIAL: "Commercial",
  COMPTABLE: "Comptable",
};

function readFileAsDataURL(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = () => {
      if (typeof reader.result === "string") {
        resolve(reader.result);
      } else {
        reject(new Error("Impossible de lire cette image."));
      }
    };

    reader.onerror = () => {
      reject(new Error("Erreur pendant la lecture de l'image."));
    };

    reader.readAsDataURL(file);
  });
}

async function compressProfilePhoto(file: File): Promise<string> {
  const imageData = await readFileAsDataURL(file);

  return new Promise((resolve, reject) => {
    const image = new Image();

    image.onload = () => {
      const canvas = document.createElement("canvas");
      const context = canvas.getContext("2d");

      if (!context) {
        reject(new Error("Impossible de préparer cette image."));
        return;
      }

      const size = 512;

      canvas.width = size;
      canvas.height = size;

      const scale = Math.max(
        size / image.naturalWidth,
        size / image.naturalHeight,
      );

      const width = image.naturalWidth * scale;
      const height = image.naturalHeight * scale;

      const x = (size - width) / 2;
      const y = (size - height) / 2;

      context.fillStyle = "#ffffff";
      context.fillRect(0, 0, size, size);

      context.drawImage(image, x, y, width, height);

      resolve(canvas.toDataURL("image/jpeg", 0.78));
    };

    image.onerror = () => {
      reject(new Error("Ce fichier image ne peut pas être utilisé."));
    };

    image.src = imageData;
  });
}

export default function ProfilePage() {
  const {
    user,
    profilePhoto,
    updateProfilePhoto,
    removeProfilePhoto,
  } = useAuth();

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [selectedPhoto, setSelectedPhoto] = useState<string | null>(null);
  const [isProcessingPhoto, setIsProcessingPhoto] = useState(false);
  const [photoSuccess, setPhotoSuccess] = useState("");
  const [photoError, setPhotoError] = useState("");

  const displayedPhoto = selectedPhoto ?? profilePhoto;

  async function handlePhotoSelection(
    event: ChangeEvent<HTMLInputElement>,
  ) {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoError("");
    setPhotoSuccess("");

    if (!file.type.startsWith("image/")) {
      setPhotoError("Veuillez sélectionner un fichier image.");
      event.target.value = "";
      return;
    }

    if (file.size > 8 * 1024 * 1024) {
      setPhotoError("La taille de l'image ne doit pas dépasser 8 Mo.");
      event.target.value = "";
      return;
    }

    try {
      setIsProcessingPhoto(true);

      const compressedPhoto = await compressProfilePhoto(file);

      setSelectedPhoto(compressedPhoto);
    } catch (error) {
      setPhotoError(
        error instanceof Error
          ? error.message
          : "Impossible de traiter cette image.",
      );
    } finally {
      setIsProcessingPhoto(false);
      event.target.value = "";
    }
  }

  function handleSavePhoto() {
    if (!selectedPhoto) return;

    try {
      updateProfilePhoto(selectedPhoto);
      setSelectedPhoto(null);
      setPhotoError("");
      setPhotoSuccess("Votre photo de profil a été enregistrée.");
    } catch (error) {
      setPhotoError(
        error instanceof Error
          ? error.message
          : "Impossible d'enregistrer votre photo.",
      );
    }
  }

  function handleRemovePhoto() {
    try {
      removeProfilePhoto();
      setSelectedPhoto(null);
      setPhotoError("");
      setPhotoSuccess("Votre photo de profil a été supprimée.");
    } catch {
      setPhotoError("Impossible de supprimer votre photo.");
    }
  }

  async function handleChangePassword(
    event: FormEvent<HTMLFormElement>,
  ) {
    event.preventDefault();

    setSuccessMessage("");
    setErrorMessage("");

    if (!user) {
      setErrorMessage("Utilisateur non connecté.");
      return;
    }

    if (newPassword.length < 10) {
      setErrorMessage(
        "Le nouveau mot de passe doit contenir au moins 10 caractères.",
      );
      return;
    }

    if (newPassword !== confirmPassword) {
      setErrorMessage(
        "La confirmation du nouveau mot de passe ne correspond pas.",
      );
      return;
    }

    try {
      setIsSubmitting(true);

      await changeOwnPassword(
        user.id,
        currentPassword,
        newPassword,
      );

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setSuccessMessage(
        "Votre mot de passe a été modifié avec succès.",
      );
    } catch (error) {
      setErrorMessage(
        error instanceof Error
          ? error.message
          : "Une erreur est survenue.",
      );
    } finally {
      setIsSubmitting(false);
    }
  }

  const inputClassName =
    "w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-12 text-sm text-gray-800 outline-none transition focus:border-green-600 focus:ring-2 focus:ring-green-100";

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Mon profil
        </h1>

        <p className="mt-1 text-sm text-gray-500">
          Consultez vos informations personnelles et gérez votre compte.
        </p>
      </div>

      {/* Photo de profil */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <Camera size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Photo de profil
            </h2>

            <p className="text-sm text-gray-500">
              Personnalisez votre compte avec une photo.
            </p>
          </div>
        </div>

        <div className="mt-6 flex flex-col gap-6 sm:flex-row sm:items-center">
          <div className="flex h-28 w-28 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-gray-200 bg-green-50 text-green-800">
            {displayedPhoto ? (
              <img
                src={displayedPhoto}
                alt="Photo de profil"
                className="h-full w-full object-cover"
              />
            ) : (
              <span className="text-3xl font-bold">
                {user?.nom
                  ?.trim()
                  .split(/\s+/)
                  .map((part) => part[0])
                  .join("")
                  .slice(0, 2)
                  .toUpperCase() || (
                  <UserRound size={38} />
                )}
              </span>
            )}
          </div>

          <div className="min-w-0 flex-1">
            <p className="font-semibold text-gray-900">
              {user?.nom ?? "Utilisateur"}
            </p>

            <p className="mt-1 text-sm text-gray-500">
              Choisissez une image depuis votre appareil.
            </p>

            <p className="mt-1 text-xs text-gray-400">
              Formats image acceptés, maximum 8 Mo. L'image sera
              redimensionnée automatiquement.
            </p>

            <div className="mt-4 flex flex-wrap gap-3">
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800">
                <ImagePlus size={17} />

                {profilePhoto || selectedPhoto
                  ? "Choisir une autre photo"
                  : "Ajouter une photo"}

                <input
                  type="file"
                  accept="image/*"
                  onChange={handlePhotoSelection}
                  disabled={isProcessingPhoto}
                  className="hidden"
                />
              </label>

              {profilePhoto && !selectedPhoto && (
                <button
                  type="button"
                  onClick={handleRemovePhoto}
                  className="inline-flex items-center gap-2 rounded-xl border border-red-200 px-4 py-2.5 text-sm font-semibold text-red-600 transition hover:bg-red-50"
                >
                  <Trash2 size={16} />
                  Supprimer
                </button>
              )}
            </div>

            {isProcessingPhoto && (
              <p className="mt-3 text-sm text-gray-500">
                Préparation de votre photo...
              </p>
            )}

            {selectedPhoto && !isProcessingPhoto && (
              <div className="mt-4 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={handleSavePhoto}
                  className="rounded-xl bg-green-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-green-800"
                >
                  Enregistrer la photo
                </button>

                <button
                  type="button"
                  onClick={() => setSelectedPhoto(null)}
                  className="rounded-xl border border-gray-200 px-4 py-2.5 text-sm font-semibold text-gray-600 transition hover:bg-gray-50"
                >
                  Annuler
                </button>
              </div>
            )}

            {photoSuccess && (
              <p className="mt-3 flex items-center gap-2 text-sm text-green-700">
                <CheckCircle2 size={16} />
                {photoSuccess}
              </p>
            )}

            {photoError && (
              <p className="mt-3 flex items-center gap-2 text-sm text-red-600">
                <AlertCircle size={16} />
                {photoError}
              </p>
            )}
          </div>
        </div>

        <p className="mt-6 rounded-xl bg-blue-50 p-4 text-xs leading-5 text-blue-800">
          Votre photo est enregistrée uniquement dans le navigateur
          utilisé sur cet appareil. Elle n'est pas automatiquement
          transférée vers les autres appareils.
        </p>
      </section>

      {/* Informations du compte */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-green-50 text-green-700">
            <UserRound size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Informations du compte
            </h2>

            <p className="text-sm text-gray-500">
              Vos informations de connexion
            </p>
          </div>
        </div>

        <div className="mt-6 grid gap-5 md:grid-cols-2">
          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Nom complet
            </p>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <UserRound size={18} className="text-gray-400" />

              <span className="text-sm font-medium text-gray-800">
                {user?.nom ?? "Non disponible"}
              </span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Adresse e-mail
            </p>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <Mail size={18} className="text-gray-400" />

              <span className="break-all text-sm font-medium text-gray-800">
                {user?.email ?? "Non disponible"}
              </span>
            </div>
          </div>

          <div>
            <p className="mb-2 text-xs font-medium uppercase tracking-wide text-gray-400">
              Rôle
            </p>

            <div className="flex items-center gap-3 rounded-xl bg-gray-50 p-4">
              <ShieldCheck size={18} className="text-green-700" />

              <span className="text-sm font-medium text-gray-800">
                {user
                  ? ROLE_LABELS[user.role] ?? user.role
                  : "Non disponible"}
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Changement du mot de passe */}
      <section className="rounded-2xl border border-gray-100 bg-white p-6 shadow-sm">
        <div className="flex items-center gap-3 border-b border-gray-100 pb-5">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-amber-50 text-amber-700">
            <LockKeyhole size={24} />
          </div>

          <div>
            <h2 className="font-semibold text-gray-900">
              Changer mon mot de passe
            </h2>

            <p className="text-sm text-gray-500">
              Vérifiez votre mot de passe actuel avant de le remplacer.
            </p>
          </div>
        </div>

        {successMessage && (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-green-50 p-4 text-sm text-green-800">
            <CheckCircle2 size={19} className="mt-0.5 shrink-0" />
            <p>{successMessage}</p>
          </div>
        )}

        {errorMessage && (
          <div className="mt-5 flex items-start gap-3 rounded-xl bg-red-50 p-4 text-sm text-red-700">
            <AlertCircle size={19} className="mt-0.5 shrink-0" />
            <p>{errorMessage}</p>
          </div>
        )}

        <form
          onSubmit={handleChangePassword}
          className="mt-6 max-w-xl space-y-5"
        >
          <div>
            <label
              htmlFor="currentPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Mot de passe actuel
            </label>

            <div className="relative">
              <input
                id="currentPassword"
                type={showCurrentPassword ? "text" : "password"}
                value={currentPassword}
                onChange={(event) =>
                  setCurrentPassword(event.target.value)
                }
                required
                autoComplete="current-password"
                className={inputClassName}
                placeholder="Saisissez votre mot de passe actuel"
              />

              <button
                type="button"
                onClick={() =>
                  setShowCurrentPassword(!showCurrentPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label="Afficher ou masquer le mot de passe actuel"
              >
                {showCurrentPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="newPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Nouveau mot de passe
            </label>

            <div className="relative">
              <input
                id="newPassword"
                type={showNewPassword ? "text" : "password"}
                value={newPassword}
                onChange={(event) =>
                  setNewPassword(event.target.value)
                }
                required
                minLength={10}
                autoComplete="new-password"
                className={inputClassName}
                placeholder="Minimum 10 caractères"
              />

              <button
                type="button"
                onClick={() => setShowNewPassword(!showNewPassword)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label="Afficher ou masquer le nouveau mot de passe"
              >
                {showNewPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div>
            <label
              htmlFor="confirmPassword"
              className="mb-2 block text-sm font-medium text-gray-700"
            >
              Confirmer le nouveau mot de passe
            </label>

            <div className="relative">
              <input
                id="confirmPassword"
                type={showConfirmPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                required
                autoComplete="new-password"
                className={inputClassName}
                placeholder="Répétez le nouveau mot de passe"
              />

              <button
                type="button"
                onClick={() =>
                  setShowConfirmPassword(!showConfirmPassword)
                }
                className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-700"
                aria-label="Afficher ou masquer la confirmation"
              >
                {showConfirmPassword ? (
                  <EyeOff size={18} />
                ) : (
                  <Eye size={18} />
                )}
              </button>
            </div>
          </div>

          <div className="rounded-xl bg-amber-50 p-4 text-xs leading-5 text-amber-800">
            Votre nouveau mot de passe doit contenir au moins 10 caractères.
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center justify-center rounded-xl bg-green-700 px-6 py-3 text-sm font-semibold text-white transition hover:bg-green-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting
              ? "Modification en cours..."
              : "Modifier mon mot de passe"}
          </button>
        </form>
      </section>
    </div>
  );
}
