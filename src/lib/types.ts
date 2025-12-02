export type Treasury = {
  id: string;
  name: string;
  description: string;
  ownerIds: string[];
  threshold: number;
  createdAt: string;
};

export type Proposal = {
  id: string;
  treasuryId: string;
  proposerId: string;
  title: string;
  description: string;
  category: string;
  payload: {
    type: 'transfer';
    recipient: string;
    amount: number;
    token: string;
  };
  status: 'pending' | 'executed' | 'rejected';
  approvalCount: number;
  createdAt: string;
};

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
