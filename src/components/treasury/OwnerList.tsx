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
                <AvatarImage src={owner.avatarUrl} alt={owner.name} data-ai-hint="person face" />
                <AvatarFallback>{owner.name.charAt(0)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium">{owner.name}</p>
                <p className="text-xs text-muted-foreground font-mono">{owner.address.slice(0, 6)}...{owner.address.slice(-4)}</p>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
