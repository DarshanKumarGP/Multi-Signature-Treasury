"use server";

import { validateProposalPolicy, ValidateProposalPolicyInput, ValidateProposalPolicyOutput } from "@/ai/flows/validate-proposal-policy";
import { approveProposal as approveProposalFlow, ApproveProposalInput, ApproveProposalOutput } from "@/ai/flows/approve-proposal";
import { executeProposal as executeProposalFlow, ExecuteProposalInput, ExecuteProposalOutput } from "@/ai/flows/execute-proposal";


export async function analyzeProposalAction(
  input: Omit<ValidateProposalPolicyInput, 'assetValue'>,
  assetValue: number
): Promise<ValidateProposalPolicyOutput> {
  try {
    const fullInput: ValidateProposalPolicyInput = {
      ...input,
      assetValue,
    };
    const result = await validateProposalPolicy(fullInput);
    return result;
  } catch (error) {
    console.error("Error analyzing proposal policy:", error);
    // In a real app, you might want to log this error to a monitoring service
    throw new Error("Failed to analyze proposal policy. The AI service may be temporarily unavailable.");
  }
}

export async function approveProposal(input: ApproveProposalInput): Promise<ApproveProposalOutput> {
    return approveProposalFlow(input);
}

export async function executeProposal(input: ExecuteProposalInput): Promise<ExecuteProposalOutput> {
    return executeProposalFlow(input);
}
