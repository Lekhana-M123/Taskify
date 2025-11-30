import {
  collection,
  addDoc,
  updateDoc,
  deleteDoc,
  doc,
  onSnapshot,
  query,
  serverTimestamp,
  Firestore,
  writeBatch,
} from 'firebase/firestore';
import type { Task, TaskPriority, TaskStatus } from '@/lib/types';
import { errorEmitter } from '@/firebase/error-emitter';
import { FirestorePermissionError } from '@/firebase/errors';

export interface TaskData {
  title: string;
  description: string;
  deadline: Date | null;
  priority: TaskPriority;
  status?: TaskStatus;
}

export const addTask = async (db: Firestore, userId: string, taskData: TaskData) => {
  const collectionRef = collection(db, 'users', userId, 'tasks');
  
  addDocumentNonBlocking(collectionRef, {
    ...taskData,
    userId, // Ensure userId is part of the task data for rule validation
    createdAt: serverTimestamp(),
    status: taskData.status || 'Pending',
  });
  
  // Optimistically return success as we are not blocking
  return { success: true };
};


export const updateTask = async (db: Firestore, userId: string, taskId: string, updatedData: Partial<TaskData>) => {
  const taskRef = doc(db, 'users', userId, 'tasks', taskId);
  // Ensure userId is not accidentally overwritten if it's part of the update
  const finalUpdateData = {
    ...updatedData,
    userId: userId,
  };
  updateDocumentNonBlocking(taskRef, finalUpdateData);
  // Optimistically return success
  return { success: true };
};

export const deleteTask = async (db: Firestore, userId: string, taskId: string) => {
  const taskRef = doc(db, 'users', userId, 'tasks', taskId);
  deleteDocumentNonBlocking(taskRef);
  // Optimistically return success
  return { success: true };
};


export const getTasksRealtime = (db: Firestore, userId: string, callback: (tasks: Task[]) => void) => {
  const tasksCollection = collection(db, 'users', userId, 'tasks');
  const q = query(tasksCollection);

  const unsubscribe = onSnapshot(q, (querySnapshot) => {
    const tasks = querySnapshot.docs.map((doc) => ({
      id: doc.id,
      ...doc.data(),
    })) as Task[];
    callback(tasks);
  });

  return unsubscribe;
};

// NON-BLOCKING VERSIONS OF FIRESTORE WRITES

function addDocumentNonBlocking(colRef: collection, data: any) {
  addDoc(colRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: colRef.path,
          operation: 'create',
          requestResourceData: data,
        })
      )
    });
}

function updateDocumentNonBlocking(docRef: doc, data: any) {
  updateDoc(docRef, data)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'update',
          requestResourceData: data,
        })
      )
    });
}

function deleteDocumentNonBlocking(docRef: doc) {
  deleteDoc(docRef)
    .catch(error => {
      errorEmitter.emit(
        'permission-error',
        new FirestorePermissionError({
          path: docRef.path,
          operation: 'delete',
        })
      )
    });
}