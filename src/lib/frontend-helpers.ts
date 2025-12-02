// This file is new
'use client';
import {
  getAuth,
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  Auth
} from 'firebase/auth';
import { getFirestore, collection, addDoc, serverTimestamp } from 'firebase/firestore';

// --- Authentication Helpers ---

/**
 * Creates a new user with email and password.
 * @param auth - The Firebase Auth instance.
 * @param email - The user's email.
 * @param password - The user's password.
 * @returns The created user's credentials.
 */
export async function signUp(auth: Auth, email, password) {
  return await createUserWithEmailAndPassword(auth, email, password);
}

/**
 * Signs in a user with email and password.
 * @param auth - The Firebase Auth instance.
 * @param email - The user's email.
 * @param password - The user's password.
 * @returns The signed-in user's credentials.
 */
export async function signIn(auth: Auth, email, password) {
  return await signInWithEmailAndPassword(auth, email, password);
}


// --- Firestore and Backend Helpers ---

/**
 * Creates a new proposal document in Firestore.
 * @param firestore - The Firestore instance.
 * @param proposalData - The data for the new proposal.
 * @returns The reference to the newly created document.
 */
export async function createProposal(firestore, proposalData) {
  if (!proposalData.treasuryId || !proposalData.proposerId) {
    throw new Error("treasuryId and proposerId are required.");
  }
  const proposalsCol = collection(firestore, 'proposals');
  return await addDoc(proposalsCol, {
    ...proposalData,
    status: 'pending',
    approvalCount: 0,
    createdAt: serverTimestamp(),
  });
}

/**
 * Calls the /aggregate-signatures Cloud Function to submit a signature.
 * @param functionUrl - The base URL of the Cloud Functions.
 * @param approvalData - The data for the approval.
 * @returns The response from the function.
 */
export async function submitApproval(functionUrl, approvalData) {
  const { proposalId, signer, sig } = approvalData;
  if (!proposalId || !signer || !sig) {
    throw new Error("proposalId, signer, and sig are required.");
  }

  const response = await fetch(`${functionUrl}/aggregate-signatures`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      proposalId,
      signatures: [{ signer, sig }],
    }),
  });

  if (!response.ok) {
    const errorBody = await response.json();
    throw new Error(errorBody.message || 'Failed to submit approval.');
  }

  return await response.json();
}

/**
 * Calls the /submit-execution Cloud Function to execute a proposal.
 * @param functionUrl - The base URL of the Cloud Functions.
 * @param executionData - The data required for execution.
 * @returns The response from the function.
 */
export async function executeProposal(functionUrl, executionData) {
  const { proposalId, packageId, treasuryObjectId } = executionData;
  if (!proposalId || !packageId || !treasuryObjectId) {
    throw new Error("proposalId, packageId, and treasuryObjectId are required.");
  }

  const response = await fetch(`${functionUrl}/submit-execution`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      proposalId,
      packageId,
      treasuryObjectId,
    }),
  });

  if (!response.ok) {
    const errorBody = await response.json();
    throw new Error(errorBody.message || 'Failed to execute proposal.');
  }

  return await response.json();
}
