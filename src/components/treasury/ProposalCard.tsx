
"use client";

import { useState } from 'react';
import { Card, CardContent, CardFooter, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Lightbulb, CheckCircle, Bot, Loader2, Play, AlertTriangle } from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { analyzeProposalAction, ApproveProposalInput, approveProposal, ApproveProposalOutput, ExecuteProposalInput, executeProposal, ExecuteProposalOutput } from '@/app/actions';
import { useToast } from '@/hooks/use-toast';
import type { Proposal, Treasury, Owner, AIAnalysisState } from "@/lib/types";
import { useUser } from '@/firebase';
import { Timestamp } from 'firebase/firestore';


interface ProposalCardProps {
  proposal: Proposal;
  treasury: Treasury;
  owners: Owner[];
  onAnalysisComplete: (proposalId: string, aiAnalysis: AIAnalysisState) => void;
  onApprove: (input: ApproveProposalInput) => Promise<ApproveProposalOutput>;
  onExecute: (input: ExecuteProposalInput) => Promise<ExecuteProposalOutput>;
}

function formatProposalDate(timestamp: Timestamp | string): string {
    if (!timestamp) return '...';
    const date = timestamp instanceof Timestamp ? timestamp.toDate() : new Date(timestamp);
    return formatDistanceToNow(date, { addSuffix: true });
}

export function ProposalCard({ proposal, treasury, owners, onAnalysisComplete, onApprove, onExecute }: ProposalCardProps) {
  const { toast } = useToast();
  const { user } = useUser();
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isApproving, setIsApproving] = useState(false);
  const [isExecuting, setIsExecuting] = useState(false);
  
  const aiAnalysis = proposal.aiAnalysis || { status: 'idle' };
  const isExecuted = proposal.status === 'executed';
  
  const currentUserAddress = user?.uid;

  const handleAnalyze = async () => {
    setIsAnalyzing(true);
    onAnalysisComplete(proposal.id, { status: 'loading' });
    try {
      const result = await analyzeProposalAction({
        proposalDescription: `${proposal.title}: ${proposal.description} for a value of ${proposal.value}.`,
        currentApprovals: proposal.approvals.length,
        policyRules: treasury.policy,
        assetValue: treasury.totalAssets,
      });
      onAnalysisComplete(proposal.id, { ...result, status: 'done' });
      toast({
        title: "Analysis Complete",
        description: "AI has determined the required approvals for this proposal.",
      });
    } catch (e) {
      const errorMsg = e instanceof Error ? e.message : 'An unknown error occurred.';
      onAnalysisComplete(proposal.id, { status: 'error', error: errorMsg });
      toast({
        variant: "destructive",
        title: "Analysis Failed",
        description: errorMsg,
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleApprove = async () => {
    if(!user || !treasury) return;
    setIsApproving(true);
    try {
      const result = await onApprove({
        proposalId: proposal.id,
        treasuryId: treasury.id,
        signerId: user.uid,
      });

      if (result.success) {
        toast({
            title: "Proposal Approved",
            description: "Your approval has been recorded.",
        });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
      toast({
        variant: "destructive",
        title: "Approval Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsApproving(false);
    }
  };

  const handleExecute = async () => {
    if (!treasury) return;
    setIsExecuting(true);
    try {
      const result = await onExecute({ 
        proposalId: proposal.id, 
        treasuryId: treasury.id,
        requiredApprovals: aiAnalysis.status === 'done' ? aiAnalysis.requiredApprovals! : treasury.approvalThreshold,
        currentApprovals: proposal.approvals.length,
      });
      
      if(result.success) {
        toast({
          title: "Execution Submitted",
          description: `Transaction submitted with hash: ${result.txHash.slice(0,10)}...`,
        });
      } else {
        throw new Error(result.message);
      }
    } catch (error) {
       toast({
        variant: "destructive",
        title: "Execution Failed",
        description: error instanceof Error ? error.message : "An unknown error occurred.",
      });
    } finally {
      setIsExecuting(false);
    }
  };


  const getOwnerById = (id: string) => owners.find(o => o.id === id);

  const requiredApprovals = aiAnalysis.status === 'done' ? aiAnalysis.requiredApprovals : treasury.approvalThreshold;
  const progress = (proposal.approvals.length / requiredApprovals) * 100;
  const canExecute = proposal.status === 'pending' && proposal.approvals.length >= requiredApprovals;
  const alreadyApproved = currentUserAddress ? proposal.approvals.includes(currentUserAddress) : false;

  return (
    <TooltipProvider>
      <Card>
        <CardHeader>
          <div className="flex justify-between items-start">
            <div>
              <CardTitle className="text-lg">{proposal.title}</CardTitle>
              <CardDescription>
                Created {formatProposalDate(proposal.createdAt)}
              </CardDescription>
            </div>
            <Badge variant={isExecuted ? "secondary" : "default"} className={isExecuted ? "" : "bg-green-600/20 text-green-400 border-green-600/30"}>
              {isExecuted ? "Executed" : "Pending"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm text-muted-foreground">{proposal.description}</p>
          <div className="flex justify-between items-center text-sm bg-secondary p-3 rounded-lg">
            <span className="font-mono text-muted-foreground">
              {proposal.targetAddress.slice(0, 6)}...{proposal.targetAddress.slice(-4)}
            </span>
            <span className="font-bold text-lg">{proposal.value.toLocaleString()} {treasury.assetSymbol}</span>
          </div>

          <Separator />

          <div className="space-y-2">
            <div className="flex justify-between items-center text-sm">
              <span className="font-medium">Approvals</span>
              <span className="text-muted-foreground">
                {proposal.approvals.length} of {requiredApprovals}
              </span>
            </div>
            <Progress value={progress} />
            <div className="flex items-center pt-2">
              {proposal.approvals.map(userId => {
                const owner = getOwnerById(userId);
                return (
                  <Tooltip key={userId}>
                    <TooltipTrigger>
                      <Avatar className="h-8 w-8 border-2 border-background -ml-2">
                        <AvatarImage src={owner?.avatarUrl} alt={owner?.displayName} data-ai-hint="person face" />
                        <AvatarFallback>{owner?.displayName?.charAt(0)}</AvatarFallback>
                      </Avatar>
                    </TooltipTrigger>
                    <TooltipContent>
                      <p>Approved by {owner?.displayName}</p>
                    </TooltipContent>
                  </Tooltip>
                );
              })}
            </div>
          </div>
          
          {aiAnalysis.status === 'done' && (
            <Alert>
              <Bot className="h-4 w-4" />
              <AlertTitle>AI Policy Analysis</AlertTitle>
              <AlertDescription>{aiAnalysis.policyComplianceExplanation}</AlertDescription>
            </Alert>
          )}
          {aiAnalysis.status === 'error' && (
            <Alert variant="destructive">
              <AlertTriangle className="h-4 w-4" />
              <AlertTitle>Analysis Error</AlertTitle>
              <AlertDescription>{aiAnalysis.error}</AlertDescription>
            </Alert>
          )}
        </CardContent>
        {!isExecuted && (
          <CardFooter className="flex justify-end gap-2">
            <Button variant="outline" onClick={handleAnalyze} disabled={isAnalyzing || aiAnalysis.status === 'done'}>
              {isAnalyzing ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Lightbulb className="mr-2 h-4 w-4" />}
              Analyze Policy
            </Button>
            <Button 
              variant="outline"
              onClick={handleApprove}
              disabled={isAnalyzing || isApproving || alreadyApproved || proposal.status !== 'pending' }
            >
              {isApproving ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <CheckCircle className="mr-2 h-4 w-4" />}
              {alreadyApproved ? 'Approved' : 'Approve'}
            </Button>
            <Button onClick={handleExecute} disabled={!canExecute || isExecuting} className="bg-accent hover:bg-accent/90 text-accent-foreground">
              {isExecuting ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : <Play className="mr-2 h-4 w-4" />}
              Execute
            </Button>
          </CardFooter>
        )}
      </Card>
    </TooltipProvider>
  );
}
