'use server';

/**
 * @fileOverview A Genkit flow to validate a proposal against predefined policies using GenAI to determine the required number of approvals.
 *
 * - validateProposalPolicy - A function that validates the proposal against policies and returns the required number of approvals.
 * - ValidateProposalPolicyInput - The input type for the validateProposalPolicy function.
 * - ValidateProposalPolicyOutput - The return type for the validateProposalPolicy function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const ValidateProposalPolicyInputSchema = z.object({
  proposalDescription: z.string().describe('A detailed description of the proposal, including the action to be taken, the amount involved, and the recipient address.'),
  currentApprovals: z.number().describe('The current number of approvals the proposal has received.'),
  policyRules: z.string().describe('A string containing the predefined policy rules for the treasury, including limits on transaction amounts and restrictions on recipient addresses.'),
  assetValue: z.number().describe('The total value of assets within the treasury'),
});

export type ValidateProposalPolicyInput = z.infer<typeof ValidateProposalPolicyInputSchema>;

const ValidateProposalPolicyOutputSchema = z.object({
  requiredApprovals: z.number().describe('The number of approvals required for the proposal to be executed, based on policy evaluation.'),
  policyComplianceExplanation: z.string().describe('Explanation of how the proposal complies with or violates the defined policies.'),
});

export type ValidateProposalPolicyOutput = z.infer<typeof ValidateProposalPolicyOutputSchema>;

export async function validateProposalPolicy(input: ValidateProposalPolicyInput): Promise<ValidateProposalPolicyOutput> {
  return validateProposalPolicyFlow(input);
}

const validateProposalPolicyPrompt = ai.definePrompt({
  name: 'validateProposalPolicyPrompt',
  input: {schema: ValidateProposalPolicyInputSchema},
  output: {schema: ValidateProposalPolicyOutputSchema},
  prompt: `You are an AI assistant that validates treasury proposals against predefined policies to determine the required number of approvals.

  Here's the proposal description:
  {{proposalDescription}}

  Here are the current policy rules:
  {{policyRules}}

  The current number of approvals is: {{currentApprovals}}
  The total asset value in the treasury is: {{assetValue}}

  Based on these policies, determine the required number of approvals for this proposal.
  Also, provide a detailed explanation of how the proposal complies with or violates the defined policies.  Ensure that the output is valid JSON.
  `,
});

const validateProposalPolicyFlow = ai.defineFlow(
  {
    name: 'validateProposalPolicyFlow',
    inputSchema: ValidateProposalPolicyInputSchema,
    outputSchema: ValidateProposalPolicyOutputSchema,
  },
  async input => {
    const {output} = await validateProposalPolicyPrompt(input);
    return output!;
  }
);
