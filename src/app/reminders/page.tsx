
"use client";

import { useMemo, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { Task } from "@/lib/types";
import { collection, Timestamp } from "firebase/firestore";
import { isPast, formatDistanceToNow, isToday } from 'date-fns';

import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Bell, ArrowLeft } from "lucide-react";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import Link from "next/link";
import { Skeleton } from "@/components/ui/skeleton";
import { DashboardHeader } from "@/components/dashboard/header";


export default function RemindersPage() {
  const { user, isUserLoading } = useUser();
  const firestore = useFirestore();
  const router = useRouter();

  useEffect(() => {
    if (!isUserLoading && !user) {
      router.replace('/login');
    }
  }, [user, isUserLoading, router]);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'tasks');
  }, [firestore, user]);

  const { data: tasks, isLoading: isTasksLoading } = useCollection<Task>(tasksQuery);

  const upcomingTasks = useMemo(() => {
    if (!tasks) return [];
    // 1. Filter for tasks that are pending and have a deadline.
    return tasks.filter(task => {
        if (task.status === 'Completed' || !task.deadline) return false;
        if (!(task.deadline instanceof Timestamp)) return false;
        return true; // Include all pending tasks with a deadline
    })
    // 2. Sort them by deadline, with the nearest/most overdue first.
    .sort((a, b) => {
        // This check is now safer because of the filter above.
        if (!(a.deadline instanceof Timestamp)) return 1;
        if (!(b.deadline instanceof Timestamp)) return -1;
        // Sort by deadline ascending: most overdue/closest deadline first.
        return a.deadline.toMillis() - b.deadline.toMillis();
    });
  }, [tasks]);
  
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
        <main className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
            <Card className="w-full max-w-2xl">
                <CardHeader>
                    <Skeleton className="h-8 w-48" />
                    <Skeleton className="h-4 w-full max-w-sm mt-2" />
                </CardHeader>
                <CardContent className="space-y-4">
                   <Skeleton className="h-12 w-full" />
                   <Skeleton className="h-12 w-full" />
                </CardContent>
                <CardFooter>
                    <Skeleton className="h-10 w-48 ml-auto" />
                </CardFooter>
            </Card>
        </main>
      </div>
    );
  }

  return (
     <div className="flex flex-col min-h-screen">
      <DashboardHeader />
       <main className="flex-1 p-4 md:p-6 lg:p-8 flex items-center justify-center">
        <Card className="w-full max-w-2xl animate-in fade-in-50">
            <CardHeader>
                <CardTitle className="flex items-center gap-2 text-2xl">
                    <Bell className="h-6 w-6 text-primary" />
                    Upcoming Tasks
                </CardTitle>
                <CardDescription>
                    Here are your upcoming tasks, sorted by the nearest deadline.
                </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
                {isTasksLoading ? (
                     <div className="space-y-3">
                        <Skeleton className="h-16 w-full" />
                        <Skeleton className="h-16 w-full" />
                    </div>
                ) : upcomingTasks.length > 0 ? (
                    upcomingTasks.map(task => {
                        if (!(task.deadline instanceof Timestamp)) return null;
                        const deadlineDate = task.deadline.toDate();
                        const taskIsOverdue = isPast(deadlineDate) && !isToday(deadlineDate);

                        return (
                            <div key={task.id} className="text-sm p-4 flex justify-between items-center gap-2 rounded-md bg-muted/50 border">
                                <div className="flex flex-col">
                                    <span className="font-medium">{task.title}</span>
                                    <span className="text-xs text-muted-foreground">
                                        {`Due ${formatDistanceToNow(deadlineDate, { addSuffix: true })}`}
                                    </span>
                                </div>
                                {taskIsOverdue ? (
                                    <Badge variant="destructive" className="flex-shrink-0">Overdue</Badge>
                                ) : isToday(deadlineDate) ? (
                                    <Badge variant="outline" className="flex-shrink-0 border-yellow-400 text-yellow-400">Today</Badge>
                                ) : null}
                            </div>
                        );
                    })
                ) : (
                    <div className="text-center py-8">
                        <p className="text-muted-foreground">No upcoming tasks with a deadline. Great job!</p>
                    </div>
                )}
            </CardContent>
            <CardFooter>
                <Button variant="outline" asChild className="ml-auto">
                    <Link href="/dashboard">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Dashboard
                    </Link>
                </Button>
            </CardFooter>
        </Card>
    </main>
    </div>
  );
}
