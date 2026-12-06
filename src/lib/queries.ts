import { redirect } from 'next/navigation';
import { connection } from 'next/server';
import { createClient, isServerSupabaseConfigured } from '@/lib/supabase/server';
import type { Profile, Task } from '@/types/database';

export interface AuthedUserData {
  configured: boolean;
  userId: string;
  email: string;
  profile: Profile | null;
  tasks: Task[];
}

export async function getAuthedUserData(): Promise<AuthedUserData | null> {
  await connection();
  if (!isServerSupabaseConfigured()) {
    return null;
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    redirect('/login');
  }

  const [{ data: profile }, { data: tasks }] = await Promise.all([
    supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('tasks')
      .select('*')
      .eq('user_id', user.id)
      .order('due_date', { ascending: false })
      .order('created_at', { ascending: false }),
  ]);

  return {
    configured: true,
    userId: user.id,
    email: user.email ?? '',
    profile: profile ?? null,
    tasks: tasks ?? [],
  };
}
