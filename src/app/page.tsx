import { Dashboard } from '@/components/layout/Dashboard';
import { Header } from '@/components/layout/Header';
import { treasuryData, proposalsData, ownersData } from '@/lib/mock-data';

export default function Home() {
  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        <Dashboard 
          initialTreasury={treasuryData} 
          initialProposals={proposalsData} 
          initialOwners={ownersData} 
        />
      </main>
    </div>
  );
}
