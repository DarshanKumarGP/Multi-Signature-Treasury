import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ProposalCard } from "./ProposalCard";
import type { Proposal, Treasury, Owner, AIAnalysisState } from "@/lib/types";

interface ProposalListProps {
  proposals: Proposal[];
  treasury: Treasury;
  owners: Owner[];
  onAnalysisComplete: (proposalId: string, aiAnalysis: AIAnalysisState) => void;
  onApprove: (proposalId: string) => void;
  onExecute: (proposalId: string) => void;
}

export function ProposalList({ proposals, treasury, onAnalysisComplete, onApprove, onExecute, owners }: ProposalListProps) {
  const pendingProposals = proposals.filter(p => p.status === 'pending');
  const executedProposals = proposals.filter(p => p.status === 'executed');

  return (
    <Card>
      <CardHeader>
        <CardTitle>Proposals</CardTitle>
        <CardDescription>Review, approve, and execute treasury proposals.</CardDescription>
      </CardHeader>
      <CardContent>
        <Tabs defaultValue="pending">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="pending">Pending</TabsTrigger>
            <TabsTrigger value="executed">Executed</TabsTrigger>
          </TabsList>
          <TabsContent value="pending" className="mt-4">
            <div className="space-y-4">
              {pendingProposals.length > 0 ? (
                pendingProposals.map(proposal => (
                  <ProposalCard 
                    key={proposal.id} 
                    proposal={proposal} 
                    treasury={treasury}
                    onAnalysisComplete={onAnalysisComplete}
                    onApprove={onApprove}
                    onExecute={onExecute}
                    owners={owners}
                  />
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No pending proposals.</p>
              )}
            </div>
          </TabsContent>
          <TabsContent value="executed" className="mt-4">
            <div className="space-y-4">
              {executedProposals.length > 0 ? (
                executedProposals.map(proposal => (
                  <ProposalCard 
                    key={proposal.id} 
                    proposal={proposal} 
                    treasury={treasury}
                    onAnalysisComplete={onAnalysisComplete}
                    onApprove={onApprove}
                    onExecute={onExecute}
                    owners={owners}
                  />
                ))
              ) : (
                <p className="text-center text-muted-foreground py-8">No executed proposals found.</p>
              )}
            </div>
          </TabsContent>
        </Tabs>
      </CardContent>
    </Card>
  );
}
