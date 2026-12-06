import { Suspense } from 'react';
import { connection } from 'next/server';
import { computeConsistencyMetrics } from '@/lib/analytics-utils';
import { getAuthedUserData } from '@/lib/queries';
import { BottomNav } from '@/components/BottomNav';
import { PageSkeleton } from '@/components/PageSkeleton';
import { ProfileView } from '@/components/ProfileView';
import { SupabaseSetupNotice } from '@/components/SupabaseSetupNotice';

async function ProfileContent() {
  await connection();
  const data = await getAuthedUserData();

  if (!data) {
    return <SupabaseSetupNotice />;
  }

  const metrics = computeConsistencyMetrics(data.tasks);

  return (
    <>
      <ProfileView
        userId={data.userId}
        email={data.email}
        profile={data.profile}
        currentStreak={metrics.currentStreak}
        longestStreak={metrics.longestStreak}
        totalCompleted={metrics.totalTasksCompleted}
      />
      <BottomNav />
    </>
  );
}

export default function ProfilePage() {
  return (
    <main className="min-h-dvh">
      <Suspense fallback={<PageSkeleton />}>
        <ProfileContent />
      </Suspense>
    </main>
  );
}
