# Multi-Signature Treasury MVP with Firebase

This project provides the Firebase backend and frontend helpers for a Sui Move "Multi-Signature Treasury" MVP.

## Overview

- **Firebase Auth**: Manages user authentication (Email/Password).
- **Firestore**: Stores data for treasuries, proposals, and signatures.
- **Firebase Functions**: Provides two HTTP endpoints to interact with the treasury logic and Sui network.
  - `api/aggregate-signatures`: Collects and stores signatures for proposals.
  - `api/submit-execution`: Validates approvals and triggers a (placeholder) Sui transaction.

## Setup and Deployment

### Prerequisites

- [Node.js](https://nodejs.org/) (v18 or later)
- [Firebase CLI](https://firebase.google.com/docs/cli)

### Steps

1.  **Login to Firebase:**
    Authenticate with your Google account.
    ```bash
    firebase login
    ```

2.  **Initialize Firebase in your project:**
    This command connects your local project to Firebase. Select an existing project or create a new one. When prompted, choose to use an existing `firebase.json` file.
    ```bash
    firebase init
    ```
    - Select **Hosting** and **Functions**.
    - Choose the Firebase project you want to use.
    - For Functions, select `JavaScript`.
    - Accept the defaults for the remaining prompts.

3.  **Install Dependencies:**
    Navigate to the `functions` directory and install the necessary npm packages.
    ```bash
    cd functions
    npm install
    cd ..
    ```

4.  **Set Environment Variables (IMPORTANT):**
    You must configure environment variables for the Firebase Functions to connect to the Sui network.
    
    **TODO:** Set these in the Firebase console or using the Firebase CLI:
    ```bash
    firebase functions:config:set sui.rpc_url="YOUR_SUI_RPC_URL"
    firebase functions:config:set sui.executer_key="YOUR_EXECUTER_PRIVATE_KEY"
    ```
    - `sui.rpc_url`: The JSON-RPC endpoint for the Sui network (e.g., `https://fullnode.devnet.sui.io:443`).
    - `sui.executer_key`: The private key of the account that will pay for and execute the transactions. **NEVER** commit this to your repository.

5.  **Deploy to Firebase:**
    This command deploys both your hosting configuration and your cloud functions.
    ```bash
    firebase deploy --only functions,hosting
    ```

After deployment, your HTTP functions will be available at a URL provided in the terminal output. You can use this URL in your frontend application.
