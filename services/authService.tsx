import { GoogleAuthProvider, signInWithPopup, signOut, type User } from "firebase/auth";
import { doc, getDoc, serverTimestamp, setDoc } from "firebase/firestore";
import { auth, db } from "@/lib/firebase";

export type AuthUser = Pick<User, "uid" | "displayName" | "email" | "photoURL">;

function requireFirebase() {
  if (!auth || !db) throw new Error("Authentication is not configured. Add the Firebase VITE_* values to your environment and restart the app.");
  return { auth, db };
}

export async function signInWithGoogle(): Promise<AuthUser> {
  const { auth: firebaseAuth, db: firestore } = requireFirebase();
  const provider = new GoogleAuthProvider();
  provider.setCustomParameters({ prompt: "select_account" });
  const result = await signInWithPopup(firebaseAuth, provider);
  const { user } = result;
  const userRef = doc(firestore, "users", user.uid);
  const existing = await getDoc(userRef);
  const profile = {
    uid: user.uid,
    email: user.email ?? "",
    displayName: user.displayName ?? "",
    photoURL: user.photoURL ?? "",
    provider: "google" as const,
    lastLoginAt: serverTimestamp(),
  };
  await setDoc(userRef, existing.exists()
    ? profile
    : { ...profile, createdAt: serverTimestamp() }, { merge: true });
  return user;
}

export async function logout(): Promise<void> {
  const { auth: firebaseAuth } = requireFirebase();
  await signOut(firebaseAuth);
}

export function getAuthErrorMessage(error: unknown): string {
  const code = typeof error === "object" && error && "code" in error ? String(error.code) : "";
  switch (code) {
    case "auth/popup-closed-by-user": return "The sign-in window was closed before you finished. Try again when you’re ready.";
    case "auth/popup-blocked": return "Your browser blocked the sign-in window. Allow pop-ups for this site and try again.";
    case "auth/network-request-failed": return "A network error interrupted sign-in. Check your connection and try again.";
    case "auth/unauthorized-domain": return "This domain is not authorized for Firebase sign-in. Add it in Firebase Authentication settings.";
    case "auth/cancelled-popup-request": return "A sign-in window is already open. Finish that sign-in or try again.";
    case "permission-denied": return "Your account was signed in, but Firestore denied the profile update. Check your Firebase security rules.";
    default:
      return error instanceof Error ? error.message : "Sign-in failed. Please try again.";
  }
}
