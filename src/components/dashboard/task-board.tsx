
'use client';

import { useState, useMemo } from 'react';
import { useCollection, useUser, useFirestore, useMemoFirebase } from '@/firebase';
import { collection } from 'firebase/firestore';
import { Task, TaskStatus, TaskStatuses } from '@/lib/types';
import { deleteTask } from '@/lib/firebase/firestore';
import { TaskCard } from './task-card';
import { AiTaskCreator } from './ai-task-creator';
import { Skeleton } from '../ui/skeleton';
import { Button } from '../ui/button';
import { PlusCircle } from 'lucide-react';
import { TaskDialog } from './task-dialog';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '../ui/alert-dialog';
import { ScrollArea, ScrollBar } from '../ui/scroll-area';

function TaskColumn({
  status,
  tasks,
  onEditTask,
  onOpenDeleteDialog,
}: {
  status: TaskStatus;
  tasks: Task[];
  onEditTask: (task: Task) => void;
  onOpenDeleteDialog: (task: Task) => void;
}) {

  const statusColors = {
      "Pending": "text-yellow-400",
      "In Progress": "text-blue-400",
      "Completed": "text-green-400"
  }

  return (
    <div className="flex flex-col gap-4 min-w-[300px] h-full">
      <div className="flex items-center gap-2 p-2 sticky top-0 bg-background/80 backdrop-blur-sm z-10">
        <h2 className={cn("font-semibold text-lg", statusColors[status])}>{status}</h2>
        <span className="text-sm font-normal bg-muted text-muted-foreground h-6 w-6 flex items-center justify-center rounded-full">
          {tasks.length}
        </span>
      </div>
      <div className="flex flex-col gap-4 pr-4">
        {tasks.map(task => (
          <TaskCard 
            key={task.id} 
            task={task} 
            onEdit={() => onEditTask(task)} 
            onDelete={() => onOpenDeleteDialog(task)}
          />
        ))}
        {tasks.length === 0 && (
            <div className="text-center text-sm text-muted-foreground py-8 border-2 border-dashed rounded-lg">
                <p>No tasks in this column.</p>
            </div>
        )}
      </div>
    </div>
  );
}

export function TaskBoard() {
  const { user } = useUser();
  const firestore = useFirestore();

  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);
  const [taskToDelete, setTaskToDelete] = useState<Task | null>(null);

  const tasksQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return collection(firestore, 'users', user.uid, 'tasks');
  }, [firestore, user]);

  const { data: tasks, isLoading: loading } = useCollection<Task>(tasksQuery);
  
  const columns = useMemo(() => {
    const groupedTasks = tasks ? tasks.reduce((acc, task) => {
        (acc[task.status] = acc[task.status] || []).push(task);
        return acc;
    }, {} as Record<TaskStatus, Task[]>) : {} as Record<TaskStatus, Task[]>;
    
    return TaskStatuses.map(status => ({
        status,
        tasks: groupedTasks[status] || [],
    }));
  }, [tasks]);

  const handleAddTask = () => {
    setSelectedTask(null);
    setIsDialogOpen(true);
  };
  
  const handleEditTask = (task: Task) => {
    setSelectedTask(task);
    setIsDialogOpen(true);
  };

  const openDeleteDialog = (task: Task) => {
    setTaskToDelete(task);
    setIsDeleteDialogOpen(true);
  };

  const handleDeleteTask = async () => {
    if (user && taskToDelete && firestore) {
      await deleteTask(firestore, user.uid, taskToDelete.id);
      setIsDeleteDialogOpen(false);
      setTaskToDelete(null);
    }
  };

  if (loading) {
    return (
        <div className="space-y-4">
            <div className="flex justify-between items-center">
                 <Skeleton className="h-8 w-48" />
                 <Skeleton className="h-10 w-36" />
            </div>
             <Skeleton className="h-20 w-full" />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-4">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-40 w-full" />
                    <Skeleton className="h-40 w-full" />
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-40 w-full" />
                </div>
                <div className="space-y-4">
                    <Skeleton className="h-8 w-24" />
                    <Skeleton className="h-40 w-full" />
                </div>
            </div>
        </div>
    )
  }

  return (
    <div className="space-y-6">
       <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
            <h1 className="text-2xl md:text-3xl font-bold tracking-tight">Task Board</h1>
            <p className="text-muted-foreground">Visualize your workflow. Create tasks manually or with AI.</p>
        </div>
        <div className="flex items-center gap-2">
            <Button onClick={handleAddTask} variant="outline">
                <PlusCircle className="mr-2 h-4 w-4" />
                Add Task Manually
            </Button>
        </div>
      </div>

      <AiTaskCreator />

      <ScrollArea className="w-full">
        <div className="flex gap-6 pb-4">
            {columns.map(({ status, tasks }) => (
                <TaskColumn 
                    key={status}
                    status={status}
                    tasks={tasks}
                    onEditTask={handleEditTask}
                    onOpenDeleteDialog={openDeleteDialog}
                />
            ))}
        </div>
        <ScrollBar orientation="horizontal" />
      </ScrollArea>
      
      {!loading && tasks?.length === 0 && (
        <div className="text-center py-16 border-2 border-dashed rounded-lg">
            <h3 className="text-xl font-medium">Your board is empty!</h3>
            <p className="text-muted-foreground mt-2">Use the AI command bar above to create your first task.</p>
        </div>
      )}
      
      <TaskDialog 
        open={isDialogOpen} 
        onOpenChange={setIsDialogOpen} 
        task={selectedTask}
      />
      
      <AlertDialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete task?</AlertDialogTitle>
            <AlertDialogDescription>
             This action cannot be undone. This will permanently delete the task
             "{taskToDelete?.title}".
            </AlertDialogDescription>
            </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteTask} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}

function cn(...classes: (string | undefined | null | false)[]): string {
    return classes.filter(Boolean).join(' ');
}
