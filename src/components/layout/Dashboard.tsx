
"use client";

import { useState, useCallback, useEffect } from 'react';
import type { Treasury, Proposal, Owner, AIAnalysisState } from '@/lib/types';
import { TreasuryStats } from '@/components/treasury/TreasuryStats';
import { ProposalList } from '@/components/treasury/ProposalList';
import { OwnerList } from '@/components/treasury/OwnerList';
import { PolicyEditor } from '@/components/treasury/PolicyEditor';
import { EmergencyShutdown } from '@/components/treasury/EmergencyShutdown';
import { CreateProposalDialog } from '@/components/treasury/CreateProposalDialog';
import { DepositDialog } from '@/components/treasury/DepositDialog';
import { useToast } from '@/hooks/use-toast';
import { useCollection, useDoc, useFirestore, useUser, useMemoFirebase } from '@/firebase';
import { collection, doc, serverTimestamp, setDoc } from 'firebase/firestore';
import { addDocumentNonBlocking, updateDocumentNonBlocking } from '@/firebase/non-blocking-updates';
import { approveProposal, executeProposal } from '@/app/actions';

const defaultPolicy = `
# Default Treasury Policy
# Defines rules for proposal approvals based on value.

# Default threshold for any proposal not matching other rules.
# This requires 2 approvals.
[default]
threshold = 2

# Proposals with a value between 10,000 and 50,000 require more approvals.
[medium_value]
condition = "proposal.value >= 10000 && proposal.value < 50000"
threshold = 3

# High-value proposals require a supermajority.
[high_value]
condition = "proposal.value >= 50000"
threshold = 4

# Whitelist of addresses that require fewer approvals.
[whitelisted_recipient]
condition = "proposal.targetAddress in ['0xTRUSTED', '0xPARTNER']"
threshold = 1
`.trim();


export function Dashboard() {
  const { toast } = useToast();
  const firestore = useFirestore();
  const { user } = useUser();
  const [isSeeding, setIsSeeding] = useState(false);

  // For this MVP, we'll assume there's only one treasury.
  // In a real app, you'd have a way to select or create treasuries.
  const TREASURY_ID = "main_treasury"; 

  const treasuryRef = useMemoFirebase(() => 
    firestore ? doc(firestore, 'treasuries', TREASURY_ID) : null
  , [firestore]);
  const { data: treasury, isLoading: isLoadingTreasury, error: treasuryError } = useDoc<Treasury>(treasuryRef);

  const proposalsQuery = useMemoFirebase(() => 
    firestore ? collection(firestore, 'treasuries', TREASURY_ID, 'proposals') : null
  , [firestore, treasury]);
  const { data: proposals, isLoading: isLoadingProposals } = useCollection<Proposal>(proposalsQuery);
  
  const ownersQuery = useMemoFirebase(() =>
    firestore ? collection(firestore, 'users') : null
  , [firestore]);
  const {data: ownersData, isLoading: isLoadingOwners} = useCollection<Owner>(ownersQuery);

  const owners = user ? (ownersData || []).concat([{id: user.uid, displayName: user.email, email: user.email, avatarUrl: ''}]) : ownersData;

  useEffect(() => {
    if (!isLoadingTreasury && !treasury && !treasuryError && firestore && user && !isSeeding) {
        console.log("No treasury found, seeding default data...");
        setIsSeeding(true);
        const seedData = async () => {
            try {
                const newTreasury: Treasury = {
                    id: TREASURY_ID,
                    name: 'Main Treasury',
                    totalAssets: 100000,
                    assetSymbol: 'SUI',
                    ownersCount: 1,
                    approvalThreshold: 2,
                    policy: defaultPolicy
                };
                
                const userDocRef = doc(firestore, "users", user.uid);
                await setDoc(userDocRef, { displayName: user.email, email: user.email }, { merge: true });

                const treasuryDocRef = doc(firestore, 'treasuries', TREASURY_ID);
                await setDoc(treasuryDocRef, newTreasury);
                
                toast({
                    title: "Welcome!",
                    description: "A default treasury has been created for you.",
                });
            } catch (error) {
                console.error("Error seeding data:", error);
                toast({
                    variant: "destructive",
                    title: "Setup Failed",
                    description: "Could not create the default treasury.",
                });
            } finally {
                setIsSeeding(false);
            }
        };
        seedData();
    }
}, [isLoadingTreasury, treasury, treasuryError, firestore, user, toast, isSeeding]);


  const handleCreateProposal = useCallback(async (newProposalData: Omit<Proposal, 'id' | 'status' | 'approvals' | 'createdAt' | 'aiAnalysis' | 'proposerId' | 'treasuryId'>) => {
    if (!firestore || !user || !treasury) return;

    const proposalRef = collection(firestore, 'treasuries', TREASURY_ID, 'proposals');
    const newProposal = {
      ...newProposalData,
      treasuryId: TREASURY_ID,
      proposerId: user.uid,
      status: 'pending',
      approvals: [],
      createdAt: serverTimestamp(),
      aiAnalysis: { status: 'idle' },
    };
    
    await addDocumentNonBlocking(proposalRef, newProposal);

    toast({
      title: "Proposal Created",
      description: `Your proposal "${newProposal.title}" has been submitted.`,
    });
  }, [firestore, user, toast, treasury]);

  const handleUpdatePolicy = useCallback(async (newPolicy: string) => {
    if (!firestore || !treasury) return;
    const treasuryRef = doc(firestore, 'treasuries', TREASURY_ID);
    await updateDocumentNonBlocking(treasuryRef, { policy: newPolicy });
    toast({
      title: "Policy Updated",
      description: "The treasury policy has been successfully updated.",
    });
  }, [firestore, toast, treasury]);

  const handleDeposit = useCallback(async (amount: number) => {
    if (!firestore || !treasury) return;
    const treasuryRef = doc(firestore, 'treasuries', TREASURY_ID);
    await updateDocumentNonBlocking(treasuryRef, { totalAssets: treasury.totalAssets + amount });
    toast({
      title: "Deposit Successful",
      description: `${amount.toLocaleString()} ${treasury.assetSymbol} has been deposited to the treasury.`,
    });
  }, [firestore, toast, treasury]);

  const handleAnalysisComplete = useCallback(async (proposalId: string, aiAnalysis: AIAnalysisState) => {
    if (!firestore || !treasury) return;
    const proposalRef = doc(firestore, 'treasuries', TREASURY_ID, 'proposals', proposalId);
    await updateDocumentNonBlocking(proposalRef, { aiAnalysis });
  }, [firestore, treasury]);
  
  const handleApprove = useCallback(async (proposalId: string) => {
    if(!user || !treasury) return;
    try {
      await approveProposal({
        proposalId,
        treasuryId: TREASURY_ID,
        signerId: user.uid,
      });
      toast({
        title: "Proposal Approved",
        description: "Your approval has been recorded.",
      });
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Approval Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    }
  }, [user, toast, treasury]);

  const handleExecute = useCallback(async (proposalId: string) => {
    if (!treasury) return;
    try {
      const result = await executeProposal({ proposalId, treasuryId: TREASURY_ID });
      toast({
        title: "Execution Submitted",
        description: `Transaction submitted with hash: ${result.txHash.slice(0,10)}...`,
      });
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Execution Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    }
  }, [toast, treasury]);
  
  if (isLoadingTreasury || isLoadingProposals || isLoadingOwners || !treasury || !proposals || !owners || isSeeding) {
    return <div className="text-center pt-10">Loading Treasury Data...</div>;
  }

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-bold tracking-tight">{treasury.name}</h1>
        <div className="ml-auto flex items-center gap-2">
          <DepositDialog onDeposit={handleDeposit} assetSymbol={treasury.assetSymbol} />
          <CreateProposalDialog onCreateProposal={handleCreateProposal} />
        </div>
      </div>
      <div className="grid grid-cols-1 gap-4 md:gap-8 lg:grid-cols-3 xl:grid-cols-4">
        <div className="grid auto-rows-max gap-4 md:gap-8 lg:col-span-2 xl:col-span-3">
          <TreasuryStats treasury={treasury} />
          <ProposalList 
            proposals={proposals} 
            treasury={treasury}
            onAnalysisComplete={handleAnalysisComplete}
            onApprove={handleApprove}
            onExecute={handleExecute}
            owners={owners}
          />
        </div>
        <div className="grid auto-rows-max gap-4 md:gap-8 lg:col-span-1 xl:col-span-1">
          <OwnerList owners={owners.filter((obj, index, self) => index === self.findIndex((t) => (t.id === obj.id)))} />
          <PolicyEditor policy={treasury.policy} onUpdatePolicy={handleUpdatePolicy} />
          <EmergencyShutdown />
        </div>
      </div>
    </>
  );
}

