import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import axios from 'axios';

const baseURL = process.env.EXPO_PUBLIC_API_URL;

export interface Task {
  _id: string;
  text: string;
  completed?: boolean;
  dueDate?: string;
}

type FilterType = 'all' | 'completed' | 'pending';

interface TaskState {
  tasks: Task[];
  isLoading: boolean;
  filter: FilterType;
  editingTask: Task | null;
  isModalVisible: boolean;

  setFilter: (filter: FilterType) => void;
  setEditingTask: (task: Task | null) => void;
  setModalVisible: (visible: boolean) => void;
  fetchTasks: () => Promise<void>;
  addTask: (text: string, completed: boolean, dueDate: string | null) => Promise<void>;
  updateTask: (taskId: string, text: string, completed: boolean, dueDate: string | null) => Promise<void>;
  deleteTask: (taskId: string) => Promise<void>;
  toggleTaskCompleted: (task: Task) => Promise<void>;
  deleteAllTasks: () => void;
}

export const useTaskStore = create<TaskState>()(
  persist(
    (set, get) => ({
      tasks: [],
      isLoading: false,
      filter: 'all',
      editingTask: null,
      isModalVisible: false,

      setFilter: (filter) => set({ filter }),
      setEditingTask: (task) => set({ editingTask: task, isModalVisible: !!task }),
      setModalVisible: (visible) => set({ isModalVisible: visible, editingTask: visible ? get().editingTask : null }),

      fetchTasks: async () => {
        set({ isLoading: true });
        try {
          const { data } = await axios.get<Task[]>(`${baseURL}`);
          set({ tasks: data, isLoading: false });
        } catch (err) {
          console.error('Error fetching tasks:', err);
          set({ isLoading: false });
        }
      },

      addTask: async (text, completed, dueDate) => {
        try {
          await axios.post(`${baseURL}/save`, { text, completed, dueDate });
          await get().fetchTasks();
        } catch (err) {
          console.error('Error adding task:', err);
        }
      },

      updateTask: async (taskId, text, completed, dueDate) => {
        try {
          await axios.post(`${baseURL}/update`, { _id: taskId, text, completed, dueDate });
          await get().fetchTasks();
        } catch (err) {
          console.error('Error updating task:', err);
        }
      },

      deleteTask: async (taskId) => {
        try {
          await axios.post(`${baseURL}/delete`, { _id: taskId });
          await get().fetchTasks();
        } catch (err) {
          console.error('Error deleting task:', err);
        }
      },

      toggleTaskCompleted: async (task) => {
        try {
          await axios.post(`${baseURL}/update`, { 
            ...task, 
            completed: !task.completed 
          });
          await get().fetchTasks();
        } catch (err) {
          console.error('Error toggling task:', err);
        }
      },

      deleteAllTasks: () => {
        set({ tasks: [] });
      },
    }),
    {
      name: 'task-storage', 
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
