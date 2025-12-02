import { z } from 'zod';

export const createProposalSchema = z.object({
  title: z.string().min(5, { message: "Title must be at least 5 characters." }),
  description: z.string().min(20, { message: "Description must be at least 20 characters." }),
  targetAddress: z.string().regex(/^0x[a-fA-F0-9]{3,}$/, { message: "Must be a valid address (e.g., 0x...)." }),
  value: z.coerce.number().positive({ message: "Value must be a positive number." }),
});

export const depositSchema = z.object({
  amount: z.coerce.number().positive({ message: "Amount must be a positive number." }),
});
