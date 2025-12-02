# Firestore Data Schema for Multi-Signature Treasury

This document outlines the data structures for the Firestore database backing the multi-signature treasury MVP.

## Collections

### `treasuries`

Stores the core configuration for each treasury.

- **Path**: `/treasuries/{treasuryId}`
- **Sample Document**:
  ```json
  {
    "name": "Dev Grants Treasury",
    "description": "Treasury for funding developer projects.",
    "ownerIds": ["uid-user-1", "uid-user-2", "uid-user-3"],
    "threshold": 2,
    "created_at": "2023-10-27T10:00:00Z"
  }
  ```

### `proposals`

Stores all spending proposals related to a treasury.

- **Path**: `/proposals/{proposalId}`
- **Sample Document**:
  ```json
  {
    "treasuryId": "treasury-001",
    "proposerId": "uid-user-1",
    "title": "Grant for Project Phoenix",
    "description": "This grant will fund the development of a new analytics dashboard.",
    "category": "development",
    "payload": {
      "type": "transfer",
      "recipient": "0xABC...",
      "amount": 50000,
      "token": "SUI"
    },
    "status": "pending",
    "approvalCount": 1,
    "created_at": "2023-10-27T11:00:00Z"
  }
  ```

### `proposals/{proposalId}/signatures`

A sub-collection storing the individual signatures for a proposal.

- **Path**: `proposals/{proposalId}/signatures/{signerId}`
- **Sample Document**:
  ```json
  {
    "signer": "uid-user-2",
    "signature": "0xSIG...",
    "createdAt": "2023-10-27T12:00:00Z"
  }
  ```

### `policies`

Stores programmable spending policies for each treasury. (For future use)

- **Path**: `/policies/{policyId}`
- **Sample Document**:
  ```json
  {
    "treasuryId": "treasury-001",
    "type": "spending_limit",
    "configuration": {
      "limit": 100000,
      "period": "monthly",
      "category": "marketing"
    },
    "enabled": true
  }
  ```

### `tx_logs`

An immutable log of all transactions executed by the treasuries.

- **Path**: `/tx_logs/{txLogId}`
- **Sample Document**:
  ```json
  {
    "treasuryId": "treasury-001",
    "proposalId": "proposal-abc",
    "transactionHash": "0xTXHASH...",
    "status": "success",
    "timestamp": "2023-10-27T14:00:00Z"
  }
  ```
