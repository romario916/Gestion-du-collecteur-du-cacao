
import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";

import type {
  AuthUser,
  LoginCredentials,
} from "../features/auth/auth.types";

import {
  authenticate,
} from "../features/auth/auth.service";

import {
  getProfilePhoto,
  saveProfilePhoto,
  deleteProfilePhoto,
} from "../features/auth/profilePhoto.service";

const STORAGE_KEY = "cacao-sambirano-session";

interface AuthContextValue {
  user: AuthUser | null;
  isAuthenticated: boolean;
  profilePhoto: string | null;
  login: (credentials: LoginCredentials) => Promise<boolean>;
  logout: () => void;
  updateProfilePhoto: (photo: string) => void;
  removeProfilePhoto: () => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

function getStoredUser(): AuthUser | null {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);

    return stored ? (JSON.parse(stored) as AuthUser) : null;
  } catch {
    localStorage.removeItem(STORAGE_KEY);
    return null;
  }
}

export function AuthProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [user, setUser] = useState<AuthUser | null>(getStoredUser);

  const [profilePhoto, setProfilePhoto] = useState<string | null>(
    () => (user ? getProfilePhoto(user.id) : null),
  );

  async function login(
    credentials: LoginCredentials,
  ): Promise<boolean> {
    const authenticatedUser = await authenticate(credentials);

    if (!authenticatedUser) {
      return false;
    }

    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify(authenticatedUser),
    );

    setUser(authenticatedUser);
    setProfilePhoto(getProfilePhoto(authenticatedUser.id));

    return true;
  }

  function logout(): void {
    localStorage.removeItem(STORAGE_KEY);
    setUser(null);
    setProfilePhoto(null);
  }

  function updateProfilePhoto(photo: string): void {
    if (!user) {
      throw new Error("Utilisateur non connecté.");
    }

    saveProfilePhoto(user.id, photo);
    setProfilePhoto(photo);
  }

  function removeUserProfilePhoto(): void {
    if (!user) return;

    deleteProfilePhoto(user.id);
    setProfilePhoto(null);
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated: user !== null,
        profilePhoto,
        login,
        logout,
        updateProfilePhoto,
        removeProfilePhoto: removeUserProfilePhoto,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth doit être utilisé à l'intérieur de AuthProvider.",
    );
  }

  return context;
}
