import type { Treasury, Proposal, Owner } from './types';
import { PlaceHolderImages } from './placeholder-images';

const avatarUrls = PlaceHolderImages.reduce((acc, img) => {
  acc[img.id] = img.imageUrl;
  return acc;
}, {} as Record<string, string>);

export const ownersData: Owner[] = [
  { id: '1', address: '0x1234567890123456789012345678901234567890', name: 'Alice', avatarUrl: avatarUrls['avatar1'] || '' },
  { id: '2', address: '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', name: 'Bob', avatarUrl: avatarUrls['avatar2'] || '' },
  { id: '3', address: '0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef', name: 'Charlie', avatarUrl: avatarUrls['avatar3'] || '' },
  { id: '4', address: '0xbadc0feebadc0feebadc0feebadc0feebadc0fee', name: 'Diana', avatarUrl: avatarUrls['avatar4'] || '' },
];

export const treasuryData: Treasury = {
  totalAssets: 1000000,
  assetSymbol: 'SUI',
  ownersCount: 4,
  approvalThreshold: 3,
  policy: `Rule 1: Any transaction over 100,000 SUI requires 3 approvals.
Rule 2: Any transaction between 10,000 and 100,000 SUI requires 2 approvals.
Rule 3: Any transaction below 10,000 SUI requires 1 approval.
Rule 4: Transactions to known exchange addresses (e.g., 0xEXCHANGE...) are prohibited.
Rule 5: No more than 20% of total treasury value can be moved in a single transaction.`,
};

export const proposalsData: Proposal[] = [
  {
    id: 'prop-1',
    title: 'Grant for Awesome Project',
    description: 'Provide a 50,000 SUI grant to the "Awesome Project" for their work on core infrastructure.',
    targetAddress: '0xAWESOME...',
    value: 50000,
    status: 'pending',
    approvals: ['0x1234567890123456789012345678901234567890'],
    createdAt: new Date(Date.now() - 86400000).toISOString(), // 1 day ago
    aiAnalysis: { status: 'idle' },
  },
  {
    id: 'prop-2',
    title: 'Security Audit Payment',
    description: 'Pay 15,000 SUI to "SecureCode Inc." for the quarterly security audit.',
    targetAddress: '0xSECURE...',
    value: 15000,
    status: 'pending',
    approvals: ['0x1234567890123456789012345678901234567890', '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd'],
    createdAt: new Date(Date.now() - 2 * 86400000).toISOString(), // 2 days ago
    aiAnalysis: { status: 'idle' },
  },
  {
    id: 'prop-3',
    title: 'Execute Large Strategic Investment',
    description: 'Invest 250,000 SUI into a promising new DeFi protocol.',
    targetAddress: '0xINVEST...',
    value: 250000,
    status: 'pending',
    approvals: [],
    createdAt: new Date(Date.now() - 3 * 86400000).toISOString(), // 3 days ago
    aiAnalysis: { status: 'idle' },
  },
  {
    id: 'prop-4',
    title: 'Dev tooling subscription',
    description: 'Pay for developer tooling for the team.',
    targetAddress: '0xTOOLS...',
    value: 5000,
    status: 'executed',
    approvals: ['0x1234567890123456789012345678901234567890', '0xabcdefabcdefabcdefabcdefabcdefabcdefabcd', '0xdeadbeefdeadbeefdeadbeefdeadbeefdeadbeef'],
    createdAt: new Date(Date.now() - 10 * 86400000).toISOString(), // 10 days ago
    aiAnalysis: { status: 'done', requiredApprovals: 1, policyComplianceExplanation: 'This proposal is for a small amount and complies with all policies.' },
  },
];
