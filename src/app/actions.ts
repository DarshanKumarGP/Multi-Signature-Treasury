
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

export { type ApproveProposalInput, type ApproveProposalOutput, type ExecuteProposalInput, type ExecuteProposalOutput };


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

        // Run the flow (even though it's simple now)
        await approveProposalFlow(input);

        return { success: true, message: 'Proposal approved successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred during approval.';
      console.error("Error in approveProposal action:", error);
      throw new Error(message);
    }
}

export async function executeProposal(input: ExecuteProposalInput): Promise<ExecuteProposalOutput> {
    const { proposalId, treasuryId } = input;
    const treasuryRef = db.collection('treasuries').doc(treasuryId);
    const proposalRef = treasuryRef.collection('proposals').doc(proposalId);

    try {
        const flowResult = await executeProposalFlow(input);
        
        if (!flowResult.success) {
            return flowResult; // Propagate the failure message from the flow
        }

        // Log the transaction
        const txLogRef = treasuryRef.collection('tx_logs');
        await txLogRef.add({
            proposalId,
            treasuryId,
            transactionHash: flowResult.txHash,
            status: 'success',
            timestamp: FieldValue.serverTimestamp(),
        });
        
        // Update proposal status
        await proposalRef.update({ status: 'executed' });

        return flowResult;
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred during execution.';
      console.error("Error in executeProposal action:", error);
      throw new Error(message);
    }
}
