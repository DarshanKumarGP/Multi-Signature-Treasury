# **App Name**: MultiTreasury

## Core Features:

- Treasury Creation: Allows the creation of a multi-signature treasury controlled by a set of owners.
- Proposal Submission: Enables owners to submit proposals for actions to be executed by the treasury.
- Proposal Approval: Allows owners to approve pending proposals; an LLM tool reasons about policy to determine the required number of approvers based on asset value or action type.
- Proposal Execution: Executes a proposal once the required threshold of approvals has been reached.
- Emergency Shutdown: Implements an emergency shutdown mechanism to freeze treasury assets in case of a security breach.
- Policy Management: Provides a way to manage policies around proposals, like restricting allowable operations.
- Asset Deposit: Enables deposit of assets into the multi-signature treasury.

## Style Guidelines:

- Primary color: Dark blue (#2E3192) to convey trust and security.
- Background color: Very light blue (#F0F2FA) to provide a clean, professional backdrop.
- Accent color: Orange (#E07A5F) for calls to action and important notifications.
- Body and headline font: 'Inter' (sans-serif) for a modern and easily readable interface.
- Use clear, simple icons from a set like Phosphor icons, emphasizing filled versions for clarity.
- Use a card-based layout to organize information about proposals and treasury status.
- Subtle transitions and animations to indicate loading and successful actions, providing a smooth user experience.