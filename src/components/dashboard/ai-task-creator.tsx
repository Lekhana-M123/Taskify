"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";
import { generateTaskAction } from "@/app/actions";
import { Wand2, CornerDownLeft } from "lucide-react";
import { Textarea } from "../ui/textarea";
import { useUser, useFirestore } from "@/firebase";
import { addTask, TaskData } from "@/lib/firebase/firestore";

interface AiTaskCreatorProps {
    // This component no longer needs to notify a parent about creation
}

export function AiTaskCreator({}: AiTaskCreatorProps) {
  const [prompt, setPrompt] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const { toast } = useToast();
  const { user } = useUser();
  const firestore = useFirestore();

  const handleGenerateTask = async () => {
    if (!prompt.trim() || !user || !firestore) {
      return;
    }
    setIsLoading(true);
    const result = await generateTaskAction(prompt);

    if (result.success && result.data) {
        const { title, description, priority, deadline } = result.data;
        
        let deadlineDate: Date | null = null;
        if (deadline) {
          const parsedDate = new Date(deadline);
          // Check if the date is valid. `new Date('invalid')` results in a date object
          // whose time is NaN.
          if (!isNaN(parsedDate.getTime())) {
            deadlineDate = parsedDate;
          }
        }
        
        const taskData: TaskData = {
            title,
            description,
            priority,
            deadline: deadlineDate,
            status: "Pending",
        };

        const addResult = await addTask(firestore, user.uid, taskData);
        
        if(addResult.error) {
            toast({
                variant: "destructive",
                title: "Database Error",
                description: addResult.error,
            });
        } else {
            toast({
                title: "Task Created!",
                description: `"${title}" was added to your list.`,
            });
            setPrompt("");
        }

    } else {
      toast({
        variant: "destructive",
        title: "AI Error",
        description: result.error || "Could not generate task. Please try a different prompt.",
      });
    }
    setIsLoading(false);
  };
  
  const handleKeyDown = (event: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault();
      handleGenerateTask();
    }
  };


  return (
    <div className="relative">
      <Wand2 className="absolute top-5 left-4 h-5 w-5 text-muted-foreground" />
      <Textarea
        placeholder="Create a task... e.g., 'Draft the project proposal for the Q3 review by next Friday, high priority'"
        value={prompt}
        onChange={(e) => setPrompt(e.target.value)}
        onKeyDown={handleKeyDown}
        rows={1}
        className="pl-12 pr-24 py-4 text-md resize-none"
      />
      <div className="absolute top-3 right-3 flex items-center gap-2">
        <Button onClick={handleGenerateTask} disabled={isLoading || !prompt.trim()} size="sm">
            {isLoading ? "Generating..." : "Create"}
            <CornerDownLeft className="ml-2 h-4 w-4"/>
        </Button>
      </div>
    </div>
  );
}
