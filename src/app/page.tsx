'use client';

import { Dashboard } from '@/components/layout/Dashboard';
import { Header } from '@/components/layout/Header';
import { useUser } from '@/firebase';
import { Login } from '@/components/auth/Login';

export default function Home() {
  const { user, isUserLoading } = useUser();

  if (isUserLoading) {
    return (
       <div className="flex min-h-screen w-full flex-col items-center justify-center bg-background">
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="flex min-h-screen w-full flex-col bg-background">
      <Header />
      <main className="flex flex-1 flex-col gap-4 p-4 md:gap-8 md:p-8">
        {user ? <Dashboard /> : <Login />}
      </main>
    </div>
  );
}
