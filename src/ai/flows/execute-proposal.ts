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
import {doc, getDoc, updateDoc, collection, addDoc, serverTimestamp} from 'firebase/firestore';
import {getSdks} from '@/firebase';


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
    const { firestore } = getSdks();
    const treasuryRef = doc(firestore, 'treasuries', treasuryId);
    const proposalRef = doc(firestore, 'treasuries', treasuryId, 'proposals', proposalId);

    try {
        const treasurySnap = await getDoc(treasuryRef);
        const proposalSnap = await getDoc(proposalRef);

        if (!treasurySnap.exists() || !proposalSnap.exists()) {
            return { success: false, txHash: '', message: 'Treasury or Proposal not found.' };
        }

        const treasuryData = treasurySnap.data();
        const proposalData = proposalSnap.data();
        const requiredApprovals = treasuryData.approvalThreshold || 0;
        const currentApprovals = proposalData.approvals?.length || 0;

        if (currentApprovals < requiredApprovals) {
            return { success: false, txHash: '', message: `Threshold not met. Required: ${requiredApprovals}, Actual: ${currentApprovals}.` };
        }
        
        // Placeholder for Sui transaction
        const txHash = `placeholder_tx_${Date.now()}`;

        // Log the transaction
        const txLogRef = collection(firestore, 'treasuries', treasuryId, 'tx_logs');
        await addDoc(txLogRef, {
            proposalId,
            treasuryId,
            transactionHash: txHash,
            status: 'success',
            timestamp: serverTimestamp(),
        });
        
        // Update proposal status
        await updateDoc(proposalRef, { status: 'executed' });

        return { success: true, txHash, message: 'Proposal executed successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred during execution.';
      return { success: false, txHash: '', message };
    }
  }
);
