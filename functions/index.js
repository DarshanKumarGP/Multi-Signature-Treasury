/**
 * @fileoverview Firebase Functions for the Multi-Signature Treasury MVP.
 *
 * This file contains two main HTTP-triggered functions:
 * 1. aggregateSignatures: To collect and store cryptographic signatures for a proposal.
 * 2. submitExecution: To validate approval thresholds and submit a transaction to the Sui network.
 */

const functions = require("firebase-functions");
const admin = require("firebase-admin");
const fetch = require("node-fetch");
const cors = require("cors")({ origin: true });

// Initialize Firebase Admin SDK
admin.initializeApp();
const db = admin.firestore();

// --- Helper Functions ---

/**
 * Validates that the request body contains all required fields.
 * @param {object} data The request body.
 * @param {string[]} requiredFields An array of required field names.
 * @throws {functions.https.HttpsError} If any field is missing.
 */
const validateRequest = (data, requiredFields) => {
  for (const field of requiredFields) {
    if (!data[field]) {
      throw new functions.https.HttpsError(
        "invalid-argument",
        `The function must be called with a "${field}" argument.`
      );
    }
  }
};

// --- HTTP Cloud Functions ---

/**
 * HTTP function to aggregate and store signatures for a given proposal.
 *
 * @param {object} data - The data passed to the function.
 * @param {string} data.proposalId - The ID of the proposal to add signatures to.
 * @param {Array<{signer: string, sig: string}>} data.signatures - An array of signature objects.
 *
 * @returns {Promise<{status: string, message: string}>} A status object.
 */
exports.aggregateSignatures = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    if (req.method !== 'POST') {
        res.status(405).send('Method Not Allowed');
        return;
    }

    try {
      const { proposalId, signatures } = req.body;
      validateRequest(req.body, ["proposalId", "signatures"]);

      const proposalRef = db.collection("proposals").doc(proposalId);
      const signatureCollectionRef = proposalRef.collection("signatures");

      // For MVP, we add signatures without complex validation.
      // In a real app, you would verify each signature against the proposal data.
      const batch = db.batch();
      signatures.forEach((sig) => {
        // Use the signer's address as the document ID to prevent duplicates.
        const docRef = signatureCollectionRef.doc(sig.signer);
        batch.set(docRef, {
          signer: sig.signer,
          signature: sig.sig,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
        });
      });
      await batch.commit();
      
      // Update the proposal with the new approval count
      const signaturesSnapshot = await signatureCollectionRef.get();
      const approvalCount = signaturesSnapshot.size;
      await proposalRef.update({ approvalCount });


      console.log(`Successfully stored ${signatures.length} signatures for proposal ${proposalId}.`);
      res.status(200).json({ status: "success", message: "Signatures stored." });
    } catch (error) {
      console.error("Error in aggregateSignatures:", error);
      if (error instanceof functions.https.HttpsError) {
          res.status(error.code).json({ status: "error", message: error.message });
      } else {
          res.status(500).json({ status: "error", message: "An internal error occurred." });
      }
    }
  });
});


/**
 * HTTP function to validate proposal approvals and submit a transaction to the Sui network.
 *
 * @param {object} data - The data passed to the function.
 * @param {string} data.proposalId - The ID of the proposal to execute.
 * @param {string} data.packageId - The Sui package ID for the treasury.
 * @param {string} data.treasuryObjectId - The Sui object ID of the treasury.
 *
 * @returns {Promise<{status: string, transactionHash?: string, message: string}>} A status object.
 */
exports.submitExecution = functions.https.onRequest(async (req, res) => {
  cors(req, res, async () => {
    if (req.method !== 'POST') {
        res.status(405).send('Method Not Allowed');
        return;
    }
    try {
      const { proposalId, packageId, treasuryObjectId } = req.body;
      validateRequest(req.body, ["proposalId", "packageId", "treasuryObjectId"]);

      // 1. Get proposal and its required approval threshold
      const proposalRef = db.collection("proposals").doc(proposalId);
      const proposalDoc = await proposalRef.get();
      if (!proposalDoc.exists) {
        throw new functions.https.HttpsError("not-found", "Proposal not found.");
      }
      const treasuryId = proposalDoc.data().treasuryId;
      const treasuryRef = db.collection("treasuries").doc(treasuryId);
      const treasuryDoc = await treasuryRef.get();
      if (!treasuryDoc.exists) {
        throw new functions.https.HttpsError("not-found", "Treasury not found.");
      }
      const requiredThreshold = treasuryDoc.data().threshold;

      // 2. Count stored signatures
      const signaturesSnapshot = await proposalRef.collection("signatures").get();
      const approvalCount = signaturesSnapshot.size;

      // 3. Validate if threshold is met
      if (approvalCount < requiredThreshold) {
        throw new functions.https.HttpsError(
          "failed-precondition",
          `Execution failed: Threshold not met. Required: ${requiredThreshold}, Actual: ${approvalCount}.`
        );
      }

      // 4. TODO: Placeholder for Sui JSON-RPC call
      // Replace with your actual Sui network RPC endpoint.
      const SUI_RPC_URL = process.env.SUI_RPC_URL || "https://fullnode.devnet.sui.io:443";
      // This is a simplified example payload. Adapt it to your Move contract's function.
      const rpcPayload = {
        jsonrpc: "2.0",
        id: 1,
        method: "sui_moveCall",
        params: [
          // TODO: This private key should be from a secure, funded wallet.
          // DO NOT hardcode private keys in production. Use a secure secret manager.
          process.env.EXECUTER_PRIVATE_KEY,
          packageId,
          "treasury_module", // The name of your Move module
          "execute_proposal", // The function to call
          [], // type arguments
          [treasuryObjectId, proposalId], // function arguments
          null, // gas object
          "10000000", // gas budget
        ],
      };

      console.log("Submitting transaction to Sui RPC:", JSON.stringify(rpcPayload, null, 2));

      /*
      // UNCOMMENT THIS BLOCK WHEN YOU HAVE A VALID RPC AND PRIVATE KEY
      const response = await fetch(SUI_RPC_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(rpcPayload),
      });

      const responseData = await response.json();
      if (responseData.error) {
        throw new Error(`Sui RPC Error: ${responseData.error.message}`);
      }
      const transactionHash = responseData.result.digest;
      */
      
      // For MVP, we'll use a placeholder hash.
      const transactionHash = `placeholder_tx_${Date.now()}`;
      console.log("Placeholder transaction hash:", transactionHash);


      // 5. Log the transaction hash in Firestore
      await db.collection("tx_logs").add({
        proposalId,
        treasuryId,
        transactionHash,
        status: "success",
        timestamp: admin.firestore.FieldValue.serverTimestamp(),
      });

      // 6. Update proposal status
      await proposalRef.update({ status: "executed" });

      res.status(200).json({ status: "success", transactionHash });
    } catch (error) {
      console.error("Error in submitExecution:", error);
      if (error instanceof functions.https.HttpsError) {
          res.status(400).json({ status: "error", message: error.message });
      } else {
          res.status(500).json({ status: "error", message: "An internal error occurred." });
      }
    }
  });
});

// Expose an "api" that groups all the other functions
exports.api = functions.https.onRequest(async (req, res) => {
  const path = req.path.split('/').slice(2).join('/'); // remove /api/
  
  if (path === 'aggregate-signatures') {
    return exports.aggregateSignatures(req, res);
  } else if (path === 'submit-execution') {
    return exports.submitExecution(req, res);
  } else {
    res.status(404).send('Not Found');
  }
});
