import { Suspense } from 'react';
import { connection } from 'next/server';
import { getAuthedUserData } from '@/lib/queries';
import { BottomNav } from '@/components/BottomNav';
import { HomeDashboard } from '@/components/HomeDashboard';
import { PageSkeleton } from '@/components/PageSkeleton';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';

async function HomeContent() {
  await connection();
  const data = await getAuthedUserData();

  if (!data) {
    return <SupabaseSetupNotice />;
  }

  return (
    <>
      <HomeDashboard
        userId={data.userId}
        profile={data.profile}
        initialTasks={data.tasks}
      />
      <BottomNav />
    </>
  );
}

export default function HomePage() {
  return (
    <main className="min-h-dvh">
      <Suspense fallback={<PageSkeleton />}>
        <HomeContent />
      </Suspense>
    </main>
  );
}
