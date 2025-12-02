'use server';

/**
 * @fileOverview A Genkit flow to execute a treasury proposal.
 *
 * - executeProposal - A function that executes a proposal if it has enough approvals.
 * - ExecuteProposalInput - The input type for the executeProposal function.
 * - ExecuteProposalOutput - The return type for the executeProposal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {getFirestore, FieldValue} from 'firebase-admin/firestore';
import {initializeApp, getApps} from 'firebase-admin/app';

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();

const ExecuteProposalInputSchema = z.object({
  proposalId: z.string().describe('The ID of the proposal to execute.'),
  treasuryId: z.string().describe('The ID of the treasury the proposal belongs to.'),
});

export type ExecuteProposalInput = z.infer<typeof ExecuteProposalInputSchema>;

const ExecuteProposalOutputSchema = z.object({
  success: z.boolean().describe('Whether the execution was successful.'),
  txHash: z.string().describe('The transaction hash of the execution.'),
  message: z.string().describe('A message indicating the result of the execution.'),
});

export type ExecuteProposalOutput = z.infer<typeof ExecuteProposalOutputSchema>;


export async function executeProposal(input: ExecuteProposalInput): Promise<ExecuteProposalOutput> {
    return executeProposalFlow(input);
}


const executeProposalFlow = ai.defineFlow(
  {
    name: 'executeProposalFlow',
    inputSchema: ExecuteProposalInputSchema,
    outputSchema: ExecuteProposalOutputSchema,
  },
  async ({ proposalId, treasuryId }) => {
    const treasuryRef = db.collection('treasuries').doc(treasuryId);
    const proposalRef = treasuryRef.collection('proposals').doc(proposalId);

    try {
        const treasurySnap = await treasuryRef.get();
        const proposalSnap = await proposalRef.get();

        if (!treasurySnap.exists() || !proposalSnap.exists()) {
            return { success: false, txHash: '', message: 'Treasury or Proposal not found.' };
        }

        const treasuryData = treasurySnap.data();
        const proposalData = proposalSnap.data();
        const requiredApprovals = treasuryData?.approvalThreshold || 0;
        const currentApprovals = proposalData?.approvals?.length || 0;

        if (currentApprovals < requiredApprovals) {
            return { success: false, txHash: '', message: `Threshold not met. Required: ${requiredApprovals}, Actual: ${currentApprovals}.` };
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
      return { success: false, txHash: '', message };
    }
  }
);
