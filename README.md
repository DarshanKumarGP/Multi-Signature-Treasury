# MultiTreasury

This is a Next.js application for a multi-signature treasury management dashboard, built with Firebase Studio.

## App Overview

This application provides a web interface to manage a multi-signature treasury. Key features include:

- **Treasury Dashboard**: View treasury stats like total assets, owners, and approval rules.
- **Proposal Management**: Create, view, approve, and execute spending proposals.
- **AI-Powered Policy Analysis**: Use GenAI to analyze proposals against treasury policies to determine required approval counts.
- **Policy & Owner Management**: View treasury owners and edit policy rules.
- **Simulated Actions**: Includes functionality for depositing assets and triggering an emergency shutdown.

## Getting Started

### Prerequisites

- Node.js (v18 or later)
- npm or yarn

### 1. Install Dependencies

First, navigate to the project directory and install the necessary dependencies:

```bash
npm install
```

### 2. Set up Environment Variables

This project uses Google's Genkit for the AI features. You need to configure your Google Cloud credentials.

Create a `.env.local` file in the root of your project and add your Google Cloud project ID and credentials:

```
# .env.local
GOOGLE_CLOUD_PROJECT=<your-google-cloud-project-id>
# You may need to provide the full path to your service account key file
# GOOGLE_APPLICATION_CREDENTIALS=./<your-service-account-key-file>.json
```

Make sure you have a service account key file for a project with the "Vertex AI User" role and have authenticated via the gcloud CLI (`gcloud auth application-default login`).

### 3. Run the Development Server

Once the dependencies are installed and environment is configured, you can run the development server:

```bash
npm run dev
```

This will start the Next.js application on `http://localhost:9002`.

### 4. Run the Genkit AI Flow (Optional)

The AI flow for proposal analysis is defined in `src/ai/flows/validate-proposal-policy.ts`. To run and test this flow locally using the Genkit developer UI, use the following command in a separate terminal:

```bash
npm run genkit:dev
```

This will start the Genkit development server, typically on `http://localhost:4000`, where you can inspect and run your AI flows.

## Project Structure

- `src/app/`: Contains the pages and layout of the application. The main page is `src/app/page.tsx`.
- `src/components/`: Reusable React components used throughout the app.
  - `src/components/ui/`: Auto-generated components from shadcn/ui.
  - `src/components/layout/`: Components for the main application layout (Header, Dashboard).
  - `src/components/treasury/`: Components specific to the treasury functionality.
- `src/lib/`: Utility functions, type definitions, and mock data.
- `src/ai/`: Contains the Genkit AI flow definitions.
  - `src/ai/flows/validate-proposal-policy.ts`: The core AI logic for analyzing proposals.
- `public/`: Static assets.
- `tailwind.config.ts`: Tailwind CSS configuration.
- `src/app/globals.css`: Global styles and CSS variables for theming.
