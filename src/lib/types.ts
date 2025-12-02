import type { ValidateProposalPolicyOutput } from "@/ai/flows/validate-proposal-policy";

export type Owner = {
  id: string;
  address: string;
  name: string;
  avatarUrl: string;
};

export type AIAnalysisState = (ValidateProposalPolicyOutput & { status: 'done' }) |
  { status: 'loading' } |
  { status: 'error'; error: string } |
  { status: 'idle' };


export type Proposal = {
  id: string;
  title: string;
  description: string;
  targetAddress: string;
  value: number;
  status: 'pending' | 'approved' | 'executed' | 'rejected';
  approvals: string[]; // List of owner addresses who approved
  createdAt: string;
  aiAnalysis: AIAnalysisState;
};

export type Treasury = {
  totalAssets: number;
  assetSymbol: string;
  ownersCount: number;
  approvalThreshold: number; // This is the emergency/default threshold
  policy: string;
};
