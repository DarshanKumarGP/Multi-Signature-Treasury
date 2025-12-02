"use client";

import { useState, useCallback } from 'react';
import type { Treasury, Proposal, Owner, AIAnalysisState } from '@/lib/types';
import { TreasuryStats } from '@/components/treasury/TreasuryStats';
import { ProposalList } from '@/components/treasury/ProposalList';
import { OwnerList } from '@/components/treasury/OwnerList';
import { PolicyEditor } from '@/components/treasury/PolicyEditor';
import { EmergencyShutdown } from '@/components/treasury/EmergencyShutdown';
import { CreateProposalDialog } from '@/components/treasury/CreateProposalDialog';
import { DepositDialog } from '@/components/treasury/DepositDialog';
import { useToast } from '@/hooks/use-toast';

export function Dashboard({ 
  initialTreasury, 
  initialProposals, 
  initialOwners 
}: {
  initialTreasury: Treasury;
  initialProposals: Proposal[];
  initialOwners: Owner[];
}) {
  const [treasury, setTreasury] = useState<Treasury>(initialTreasury);
  const [proposals, setProposals] = useState<Proposal[]>(initialProposals);
  const { toast } = useToast();

  const handleCreateProposal = useCallback((newProposalData: Omit<Proposal, 'id' | 'status' | 'approvals' | 'createdAt' | 'aiAnalysis'>) => {
    const newProposal: Proposal = {
      ...newProposalData,
      id: `prop-${Date.now()}`,
      status: 'pending',
      approvals: [],
      createdAt: new Date().toISOString(),
      aiAnalysis: { status: 'idle' },
    };
    setProposals(prev => [newProposal, ...prev]);
    toast({
      title: "Proposal Created",
      description: `Your proposal "${newProposal.title}" has been submitted.`,
    });
  }, [toast]);

  const handleUpdatePolicy = useCallback((newPolicy: string) => {
    setTreasury(prev => ({ ...prev, policy: newPolicy }));
    toast({
      title: "Policy Updated",
      description: "The treasury policy has been successfully updated.",
    });
  }, [toast]);

  const handleDeposit = useCallback((amount: number) => {
    setTreasury(prev => ({ ...prev, totalAssets: prev.totalAssets + amount }));
    toast({
      title: "Deposit Successful",
      description: `${amount.toLocaleString()} ${treasury.assetSymbol} has been deposited to the treasury.`,
    });
  }, [toast, treasury.assetSymbol]);

  const handleAnalysisComplete = useCallback((proposalId: string, aiAnalysis: AIAnalysisState) => {
    setProposals(prev => prev.map(p => p.id === proposalId ? { ...p, aiAnalysis } : p));
  }, []);
  
  const handleApprove = useCallback((proposalId: string) => {
    // In a real app, this would be the connected user's address.
    const currentUserAddress = initialOwners[0].address; 
    setProposals(prev => prev.map(p => {
      if (p.id === proposalId && !p.approvals.includes(currentUserAddress)) {
        const updatedProposal = { ...p, approvals: [...p.approvals, currentUserAddress] };
        toast({
          title: "Proposal Approved",
          description: `You have approved "${updatedProposal.title}".`,
        });
        return updatedProposal;
      }
      return p;
    }));
  }, [initialOwners, toast]);

  const handleExecute = useCallback((proposalId: string) => {
    setProposals(prev => prev.map(p => {
      if (p.id === proposalId) {
        setTreasury(t => ({...t, totalAssets: t.totalAssets - p.value}));
        toast({
          title: "Proposal Executed",
          description: `"${p.title}" has been executed successfully.`,
        });
        return { ...p, status: 'executed' };
      }
      return p;
    }));
  }, [toast]);

  return (
    <>
      <div className="flex flex-wrap items-center gap-4">
        <h1 className="text-2xl font-bold tracking-tight">Treasury Dashboard</h1>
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
            owners={initialOwners}
          />
        </div>
        <div className="grid auto-rows-max gap-4 md:gap-8 lg:col-span-1 xl:col-span-1">
          <OwnerList owners={initialOwners} />
          <PolicyEditor policy={treasury.policy} onUpdatePolicy={handleUpdatePolicy} />
          <EmergencyShutdown />
        </div>
      </div>
    </>
  );
}
