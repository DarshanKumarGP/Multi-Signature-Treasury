import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import type { Owner } from "@/lib/types";

export function OwnerList({ owners }: { owners: Owner[] }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Owners</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {owners.map(owner => (
            <div key={owner.id} className="flex items-center gap-4">
              <Avatar className="h-10 w-10">
                <AvatarImage src={owner.avatarUrl} alt={owner.displayName} data-ai-hint="person face" />
                <AvatarFallback>{owner.displayName?.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{owner.displayName}</p>
                <p className="text-xs text-muted-foreground font-mono">{owner.email}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
