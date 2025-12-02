'use client';
import {
  Auth,
  signInAnonymously,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
} from 'firebase/auth';

/** Initiate anonymous sign-in (non-blocking). */
export function initiateAnonymousSignIn(authInstance: Auth): void {
  signInAnonymously(authInstance).catch((error) => {
    // Although not used in the current Login component, it's good practice to handle errors.
    console.error("Anonymous sign-in failed:", error);
    // In a real app, you might want to show a generic error message to the user.
  });
}

/** Initiate email/password sign-up (non-blocking). */
export function initiateEmailSignUp(authInstance: Auth, email: string, password: string): Promise<void> {
    return new Promise((resolve, reject) => {
        createUserWithEmailAndPassword(authInstance, email, password)
            .then(userCredential => {
                // Sign-up successful, onAuthStateChanged will handle the rest.
                resolve();
            })
            .catch(error => {
                // Sign-up failed.
                reject(error);
            });
    });
}

/** Initiate email/password sign-in (non-blocking). */
export function initiateEmailSignIn(authInstance: Auth, email: string, password: string): Promise<void> {
    return new Promise((resolve, reject) => {
        signInWithEmailAndPassword(authInstance, email, password)
            .then(userCredential => {
                // Sign-in successful, onAuthStateChanged will handle the rest.
                resolve();
            })
            .catch(error => {
                // Sign-in failed.
                reject(error);
            });
    });
}
