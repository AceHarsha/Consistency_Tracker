import { Suspense } from 'react';
import { connection } from 'next/server';
import { getAuthedUserData } from '@/lib/queries';
import { AnalyticsDashboard } from '@/components/AnalyticsDashboard';
import { BottomNav } from '@/components/BottomNav';
import { PageSkeleton } from '@/components/PageSkeleton';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';

async function AnalyticsContent() {
  await connection();
  const data = await getAuthedUserData();

  if (!data) {
    return <SupabaseSetupNotice />;
  }

  return (
    <>
      <AnalyticsDashboard tasks={data.tasks} />
      <BottomNav />
    </>
  );
}

export default function AnalyticsPage() {
  return (
    <main className="min-h-dvh">
      <Suspense fallback={<PageSkeleton />}>
        <AnalyticsContent />
      </Suspense>
    </main>
  );
}
