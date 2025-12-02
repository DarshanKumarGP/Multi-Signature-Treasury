import { Button } from "@/components/ui/button";
import { Wallet, Gem } from 'lucide-react';

export function Header() {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-4 border-b bg-background/80 px-4 backdrop-blur-sm md:px-6">
      <div className="flex items-center gap-2 font-semibold">
        <Gem className="h-6 w-6 text-primary" />
        <span className="text-lg">MultiTreasury</span>
      </div>
      <div className="ml-auto">
        <Button>
          <Wallet className="mr-2 h-4 w-4" />
          Connect Wallet
        </Button>
      </div>
    </header>
  );
}
