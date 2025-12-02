'use server';

/**
 * @fileOverview A Genkit flow to approve a treasury proposal.
 *
 * - approveProposal - A function that marks a proposal as approved by a signer.
 * - ApproveProposalInput - The input type for the approveProposal function.
 * - ApproveProposalOutput - The return type for the approveProposal function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';
import {getFirestore} from 'firebase-admin/firestore';
import {initializeApp, getApps} from 'firebase-admin/app';

if (!getApps().length) {
  initializeApp();
}

const db = getFirestore();

const ApproveProposalInputSchema = z.object({
  proposalId: z.string().describe('The ID of the proposal to approve.'),
  treasuryId: z.string().describe('The ID of the treasury the proposal belongs to.'),
  signerId: z.string().describe('The ID of the user approving the proposal.'),
});

export type ApproveProposalInput = z.infer<typeof ApproveProposalInputSchema>;

const ApproveProposalOutputSchema = z.object({
  success: z.boolean().describe('Whether the approval was successful.'),
  message: z.string().describe('A message indicating the result of the approval.'),
});

export type ApproveProposalOutput = z.infer<typeof ApproveProposalOutputSchema>;


export async function approveProposal(input: ApproveProposalInput): Promise<ApproveProposalOutput> {
    return approveProposalFlow(input);
}


const approveProposalFlow = ai.defineFlow(
  {
    name: 'approveProposalFlow',
    inputSchema: ApproveProposalInputSchema,
    outputSchema: ApproveProposalOutputSchema,
  },
  async ({ proposalId, treasuryId, signerId }) => {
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
            approvals: [...(proposalData?.approvals || []), signerId],
        });

        return { success: true, message: 'Proposal approved successfully.' };
    } catch (error) {
      const message = error instanceof Error ? error.message : 'An unknown error occurred during approval.';
      return { success: false, message };
    }
  }
);
