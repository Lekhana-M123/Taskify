
'use client';

import { useState, useEffect } from 'react';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { analyzeTasksAction } from '@/app/actions';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Sparkles, Loader2 } from 'lucide-react';
import { SerializableTask, Task } from '@/lib/types';
import { Skeleton } from '../ui/skeleton';

function serializeTask(task: Task): SerializableTask {
    return {
      ...task,
      deadline: task.deadline ? task.deadline.toDate().toISOString() : null,
      createdAt: task.createdAt ? task.createdAt.toDate().toISOString() : new Date().toISOString(),
    };
}


export function TaskAnalysis() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'tasks');
  }, [firestore, user]);

  const { data: tasks, isLoading: areTasksLoading } = useCollection<Task>(tasksQuery);
  
  const handleAnalyzeTasks = async () => {
    if (!tasks || tasks.length === 0) {
      setError("You don't have any tasks to analyze.");
      return;
    }
    
    // Filter out completed tasks before sending to AI
    const activeTasks = tasks.filter(t => t.status !== 'Completed');
    if (activeTasks.length === 0) {
      setAnalysis("✨ You've completed all your tasks! Great job. Take a moment to relax and recharge.");
      return;
    }

    setIsLoading(true);
    setError(null);

    const serializableTasks = activeTasks.map(serializeTask);
    const result = await analyzeTasksAction(serializableTasks);

    if (result.success) {
      setAnalysis(result.data);
    } else {
      setError(result.error);
    }
    setIsLoading(false);
  };
  
  // Automatically generate analysis on initial load if there are tasks
  useEffect(() => {
    if(tasks && tasks.length > 0) {
        handleAnalyzeTasks();
    }
  }, [tasks]);

  if (areTasksLoading) {
      return (
          <Card>
              <CardHeader>
                  <Skeleton className="h-7 w-48"/>
                  <Skeleton className="h-4 w-full max-w-sm mt-1"/>
              </CardHeader>
              <CardContent>
                  <Skeleton className="h-10 w-40" />
              </CardContent>
          </Card>
      );
  }
  
  // Don't show the component if there are no tasks at all
  if (!tasks || tasks.length === 0) {
      return null;
  }

  return (
    <Card className="bg-card/70 backdrop-blur-sm border-primary/20 shadow-lg shadow-primary/10">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="text-primary h-6 w-6" />
          Productivity Insights
        </CardTitle>
        <CardDescription>
          Your AI-powered analysis of your current tasks.
        </CardDescription>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-8 w-8 animate-spin text-primary" />
          </div>
        ) : error ? (
            <div className="text-destructive-foreground p-4 bg-destructive/80 rounded-md">
                <p>{error}</p>
            </div>
        ) : analysis ? (
          <div className="prose prose-sm prose-invert max-w-none" dangerouslySetInnerHTML={{ __html: analysis }} />
        ) : (
            <p className="text-muted-foreground">Click the button to generate an analysis of your tasks.</p>
        )}

        <Button onClick={handleAnalyzeTasks} disabled={isLoading} className="mt-4">
            {isLoading ? <><Loader2 className="mr-2 h-4 w-4 animate-spin"/>Analyzing...</> : <>Regenerate Analysis</>}
        </Button>
      </CardContent>
    </Card>
  );
}

// Basic prose styles for the analysis content
const styles = `
.prose {
    color: hsl(var(--foreground));
}
.prose h1, .prose h2, .prose h3, .prose h4, .prose h5, .prose h6 {
    color: hsl(var(--foreground));
}
.prose strong {
    color: hsl(var(--primary-foreground));
}
.prose a {
    color: hsl(var(--primary));
}
.prose ul > li::before {
    background-color: hsl(var(--primary));
}
`;

// Inject styles into the head
if (typeof window !== 'undefined') {
    const styleSheet = document.createElement("style");
    styleSheet.type = "text/css";
    styleSheet.innerText = styles;
    document.head.appendChild(styleSheet);
}
