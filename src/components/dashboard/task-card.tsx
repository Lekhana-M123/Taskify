
"use client";

import React from 'react';
import { Task } from "@/lib/types";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { CalendarIcon, MoreVertical, Pencil, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { format, isToday, isPast } from 'date-fns';
import { cn } from "@/lib/utils";
import { Timestamp } from "firebase/firestore";

interface TaskCardProps {
  task: Task;
  onEdit: () => void;
  onDelete: () => void;
}

const priorityClasses = {
    High: "border-red-500/80 shadow-red-500/10",
    Medium: "border-yellow-400/80 shadow-yellow-400/10",
    Low: "border-green-500/80 shadow-green-500/10",
};

export const TaskCard = React.memo(function TaskCard({ task, onEdit, onDelete }: TaskCardProps) {
  
  const deadlineDate = task.deadline && task.deadline instanceof Timestamp ? task.deadline.toDate() : null;
  const taskIsOverdue = deadlineDate && isPast(deadlineDate) && !isToday(deadlineDate);
  const isDueToday = deadlineDate && isToday(deadlineDate);

  const cardClasses = cn(
    "flex flex-col transition-all border-l-4 shadow-md hover:shadow-lg hover:-translate-y-1",
    priorityClasses[task.priority],
    task.status === 'Completed' && 'bg-card/50 opacity-60 border-muted-foreground/30',
  );


  return (
    <Card className={cardClasses}>
      <CardHeader className="p-4">
        <div className="flex justify-between items-start gap-2">
          <CardTitle className={cn("text-base leading-snug", task.status === 'Completed' && 'line-through text-muted-foreground')}>
            {task.title}
          </CardTitle>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7 flex-shrink-0">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onClick={onEdit}>
                <Pencil className="mr-2 h-4 w-4" />
                <span>Edit</span>
              </DropdownMenuItem>
              <DropdownMenuItem onClick={onDelete} className="text-red-500 focus:text-red-500">
                <Trash2 className="mr-2 h-4 w-4" />
                <span>Delete</span>
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </CardHeader>
      <CardContent className="p-4 pt-0 flex-grow space-y-3">
        <CardDescription className="line-clamp-3 text-sm">{task.description}</CardDescription>
        {deadlineDate && (
            <div className={cn(
                "flex items-center gap-1.5 text-xs text-muted-foreground",
                taskIsOverdue && "text-red-400 font-medium",
                isDueToday && "text-yellow-400 font-medium"
                )}>
                <CalendarIcon className="h-3.5 w-3.5" />
                <span>{format(deadlineDate, 'MMM d')}</span>
            </div>
        )}
      </CardContent>
      <CardFooter className="p-4 pt-0 flex justify-between items-center">
         <Badge variant="outline" className={cn(
             "font-normal text-xs", 
             task.status === 'Completed' && "bg-transparent",
             task.priority === 'High' && 'border-red-500/50 text-red-500',
             task.priority === 'Medium' && 'border-yellow-400/50 text-yellow-400',
             task.priority === 'Low' && 'border-green-500/50 text-green-500',
             )}>
          {task.priority}
        </Badge>
        <div className="flex gap-1.5">
            {taskIsOverdue && <Badge variant="destructive" className="text-xs">Overdue</Badge>}
            {isDueToday && <Badge variant="outline" className="text-xs border-yellow-400 text-yellow-400">Today</Badge>}
        </div>
      </CardFooter>
    </Card>
  );
});
