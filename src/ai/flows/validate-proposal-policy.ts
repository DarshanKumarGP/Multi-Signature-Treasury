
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
  prompt: `You are an AI assistant that validates treasury proposals against a set of predefined policies to determine the required number of approvals.

Context:
- Proposal Description: {{proposalDescription}}
- Current Approvals: {{currentApprovals}}
- Total Treasury Asset Value: {{assetValue}}

Policy Rules:
{{policyRules}}

Your task is to analyze the proposal based on the provided policy rules. Determine the exact number of approvals required for this specific proposal.

Provide a clear, concise explanation for your decision, referencing the specific rule(s) that apply. For example, if a high-value rule is triggered, mention it.

Ensure your output is a valid JSON object matching the required schema.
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
