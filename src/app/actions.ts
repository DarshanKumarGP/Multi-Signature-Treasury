
"use server";

import { validateProposalPolicy, ValidateProposalPolicyInput, ValidateProposalPolicyOutput } from "@/ai/flows/validate-proposal-policy";
import { approveProposal as approveProposalFlow, ApproveProposalInput, ApproveProposalOutput } from "@/ai/flows/approve-proposal";
import { executeProposal as executeProposalFlow, ExecuteProposalInput, ExecuteProposalOutput } from "@/ai/flows/execute-proposal";
import { initializeApp, getApps } from 'firebase-admin/app';
import { getFirestore, FieldValue } from 'firebase-admin/firestore';

if (!getApps().length) {
  initializeApp();
}
const db = getFirestore();

export async function analyzeProposalAction(
  input: ValidateProposalPolicyInput,
): Promise<ValidateProposalPolicyOutput> {
  try {
    const result = await validateProposalPolicy(input);
    return result;
  } catch (error) {
    console.error("Error analyzing proposal policy:", error);
    // In a real app, you might want to log this error to a monitoring service
    throw new Error("Failed to analyze proposal policy. The AI service may be temporarily unavailable.");
  }
}

export async function approveProposal(input: ApproveProposalInput): Promise<ApproveProposalOutput> {
    const { proposalId, treasuryId, signerId } = input;
    const proposalRef = db.collection('treasuries').doc(treasuryId).collection('proposals').doc(proposalId);
    try {
        const proposalSnap = await proposalRef.get();
        if (!proposalSnap.exists) {
            return { success: false, message: 'Proposal not found.' };
        }

        const proposalData = proposalSnap.data();
        if (proposalData?.approvals?.includes(signerId)) {
            return { success: false, message: 'Signer has already approved this proposal.' };
        }

        await proposalRef.update({
            approvals: FieldValue.arrayUnion(signerId),
        });

        return { success: true, message: 'Proposal approved successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred during approval.';
      console.error("Error in approveProposal action:", error);
      throw new Error(message);
    }
}

export async function executeProposal(input: ExecuteProposalInput): Promise<ExecuteProposalOutput> {
    const { proposalId, treasuryId, requiredApprovals, currentApprovals } = input;
    const treasuryRef = db.collection('treasuries').doc(treasuryId);
    const proposalRef = treasuryRef.collection('proposals').doc(proposalId);

    try {
        // AI flow already validated the threshold, but we double-check here.
        if (currentApprovals < requiredApprovals) {
            return { success: false, txHash: '', message: `Execution check failed: Threshold not met. Required: ${requiredApprovals}, Actual: ${currentApprovals}.` };
        }
        
        // Placeholder for Sui transaction
        const txHash = `placeholder_tx_${Date.now()}`;

        // Log the transaction
        const txLogRef = treasuryRef.collection('tx_logs');
        await txLogRef.add({
            proposalId,
            treasuryId,
            transactionHash: txHash,
            status: 'success',
            timestamp: FieldValue.serverTimestamp(),
        });
        
        // Update proposal status
        await proposalRef.update({ status: 'executed' });

        return { success: true, txHash, message: 'Proposal executed successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred during execution.';
      console.error("Error in executeProposal action:", error);
      throw new Error(message);
    }
}
