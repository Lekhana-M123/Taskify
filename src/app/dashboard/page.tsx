
'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useUser } from '@/firebase';
import { DashboardHeader } from '@/components/dashboard/header';
import { Skeleton } from '@/components/ui/skeleton';
import { saveFcmToken } from '@/lib/firebase/fcm';
import { useToast } from '@/hooks/use-toast';
import { TaskBoard } from '@/components/dashboard/task-board';
import { TaskAnalysis } from '@/components/dashboard/task-analysis';

// IMPORTANT: Replace this with your VAPID key from Firebase Project Settings > Cloud Messaging.
const VAPID_KEY = 'YOUR_VAPID_KEY_HERE';

export default function DashboardPage() {
  const { user, isUserLoading } = useUser();
  const router = useRouter();
  const { toast } = useToast();

  useEffect(() => {
    // Redirect to login if user is not loaded and not present
    if (!isUserLoading && !user) {
      router.push('/login');
    }
  }, [user, isUserLoading, router]);

  useEffect(() => {
    // This effect runs once the user is loaded.
    // It requests permission for notifications and saves the FCM token.
    if (user) {
      if (VAPID_KEY === 'YOUR_VAPID_KEY_HERE') {
        console.warn(
          'VAPID Key is not set. Please set it in src/app/dashboard/page.tsx to enable notifications.'
        );
        return;
      }

      // We don't need to block the UI, so we can call this asynchronously.
      const setupNotifications = async () => {
        const result = await saveFcmToken(user.uid, VAPID_KEY);
        if (!result.success && result.error) {
          // Optional: Inform user if permission was denied or an error occurred.
          // Avoid spamming them, so maybe only show this toast once using localStorage.
          if (!localStorage.getItem('notification_error_shown')) {
            toast({
              variant: 'default',
              title: 'Enable Notifications',
              description:
                'To get task reminders, please enable notifications in your browser settings.',
            });
            localStorage.setItem('notification_error_shown', 'true');
          }
        }
      };

      setupNotifications();
    }
  }, [user, toast]);

  if (isUserLoading || !user) {
    return (
      <div className="flex flex-col min-h-screen">
        <header className="flex items-center h-16 px-4 border-b shrink-0 md:px-6">
          <Skeleton className="h-8 w-32" />
          <div className="ml-auto flex items-center gap-4">
            <Skeleton className="h-8 w-20" />
            <Skeleton className="h-8 w-8 rounded-full" />
          </div>
        </header>
        <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-8">
          <Skeleton className="h-24 w-full" />
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
            <Skeleton className="h-96" />
          </div>
        </main>
      </div>
    );
  }

  return (
    <div className="flex flex-col min-h-screen">
      <DashboardHeader />
      <main className="flex-1 p-4 md:p-6 lg:p-8 space-y-8">
        <TaskAnalysis />
        <TaskBoard />
      </main>
    </div>
  );
}
