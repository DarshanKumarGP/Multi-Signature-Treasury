import { config } from 'dotenv';
config();

import '@/ai/flows/validate-proposal-policy.ts';
import '@/ai/flows/approve-proposal.ts';
import '@/ai/flows/execute-proposal.ts';
