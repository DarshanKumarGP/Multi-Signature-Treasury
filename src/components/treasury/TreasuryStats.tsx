import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Landmark, ShieldCheck } from "lucide-react";
import type { Treasury } from "@/lib/types";

export function TreasuryStats({ treasury }: { treasury: Treasury }) {
  return (
    <Card>
      <CardHeader className="pb-4">
        <CardTitle>Treasury Overview</CardTitle>
      </CardHeader>
      <CardContent className="grid gap-6 sm:grid-cols-3">
        <div className="flex items-center gap-4">
          <div className="bg-secondary p-3 rounded-full">
            <Landmark className="h-6 w-6 text-secondary-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Total Assets</p>
            <p className="text-2xl font-bold">
              {treasury.totalAssets.toLocaleString()}
              <span className="text-base font-normal text-muted-foreground ml-1">{treasury.assetSymbol}</span>
            </p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-secondary p-3 rounded-full">
            <Users className="h-6 w-6 text-secondary-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Owners</p>
            <p className="text-2xl font-bold">{treasury.ownersCount}</p>
          </div>
        </div>
        <div className="flex items-center gap-4">
          <div className="bg-secondary p-3 rounded-full">
            <ShieldCheck className="h-6 w-6 text-secondary-foreground" />
          </div>
          <div>
            <p className="text-sm text-muted-foreground">Default Approvals</p>
            <p className="text-2xl font-bold">{treasury.approvalThreshold} of {treasury.ownersCount}</p>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
