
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

// This flow now only contains logic and does not directly interact with Firestore.
// The data will be passed in from the action.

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
  async (input) => {
    // Logic is now simplified as the data validation happens in the component/action
    // This flow can be extended with more complex AI-driven approval logic in the future.
    return { success: true, message: 'Proposal approval processed by the flow.' };
  }
);
