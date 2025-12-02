
import { Timestamp } from "firebase/firestore";

export type Treasury = {
  id: string;
  name: string;
  totalAssets: number;
  assetSymbol: string;
  ownersCount: number;
  approvalThreshold: number;
  policy: string;
};

export type AIAnalysisState = {
    status: 'idle' | 'loading' | 'done' | 'error';
    requiredApprovals?: number;
    policyComplianceExplanation?: string;
    error?: string;
};

export type Proposal = {
  id: string;
  treasuryId: string;
  proposerId: string;
  title: string;
  description: string;
  targetAddress: string;
  value: number;
  status: 'pending' | 'executed' | 'rejected';
  approvals: string[];
  createdAt: Timestamp | string;
  aiAnalysis: AIAnalysisState;
};

export type Owner = {
    id: string;
    displayName: string | null;
    email: string | null;
    avatarUrl?: string;
}

export type Signature = {
  id: string;
  signer: string;
  signature: string;
  createdAt: string;
};

export type Policy = {
  id: string;
  treasuryId: string;
  type: 'spending_limit' | 'whitelist';
  configuration: Record<string, any>;
  enabled: boolean;
};

export type TransactionLog = {
  id: string;
  treasuryId: string;
  proposalId: string;
  transactionHash: string;
  status: 'success' | 'failed';
  timestamp: string;
};
