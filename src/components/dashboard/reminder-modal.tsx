
"use client";

import { useState, useMemo, useEffect } from "react";
import { useUser, useFirestore, useMemoFirebase, useCollection } from "@/firebase";
import { Task } from "@/lib/types";
import { collection, Timestamp } from "firebase/firestore";
import { isPast, endOfDay, formatDistanceToNow } from 'date-fns';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Button } from "../ui/button";
import { Badge } from "../ui/badge";
import { Bell } from "lucide-react";

/**
 * @deprecated This component is deprecated and no longer used. Reminder functionality is handled by the /reminders page.
 */
export function ReminderModal() {
  return null; // This component is fully deprecated and should not render anything.
}
