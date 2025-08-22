import React, {useEffect, useRef, useState} from 'react';
import axios from 'axios';
import {database} from './model';
import {addEventListener} from '@react-native-community/netinfo';
import {Q} from '@nozbe/watermelondb';

type Task = {
  id: number;
  title: string;
  completed: boolean;
};

function chunkArray<T>(arr: T[], size: number): T[][] {
  const result: T[][] = [];
  for (let i = 0; i < arr.length; i += size) {
    result.push(arr.slice(i, i + size));
  }
  return result;
}

const useController = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [input, setInput] = useState('');
  const [focused, setFocused] = useState(false);
  const [isConnected, setIsConnected] = useState(true);
  const [showBanner, setShowBanner] = useState(false);
  const wsRef = useRef<WebSocket | null>(null);

  const connectWebSocket = () => {
    if (wsRef.current) wsRef.current.close();

    const ws = new WebSocket('ws://192.168.1.8:3000');

    ws.onopen = () => console.log('WS connected');
    ws.onerror = e => console.error('WS error:', e.message);
    ws.onclose = () => {
      console.log('WS closed, retrying...');
      // setTimeout(connectWebSocket, 2000);
    };

    ws.onmessage = async event => {
      const res = JSON.parse(event.data);

      console.log('WS message received:', res);

      if (res?.type === 'tasks' && Array.isArray(res.tasks)) {
        const tasksCollection = database.get('tasks');

        const operations: any[] = [];
        for (const task of res.tasks) {
          const existing = await tasksCollection
            .query(Q.where('task_id', task.id))
            .fetch();

          if (existing.length) {
            operations.push(
              existing[0].prepareUpdate((t: any) => {
                t.title = task.title;
                t.completed = task.completed;
              }),
            );
          } else {
            operations.push(
              tasksCollection.prepareCreate((t: any) => {
                t.taskId = task.id;
                t.title = task.title;
                t.completed = task.completed;
              }),
            );
          }
        }

        if (operations.length) {
          await database.write(async () => {
            const chunks = chunkArray(operations, 200);
            for (const ops of chunks) {
              await database.batch(...ops);
            }
          });

          // @ts-ignore
          setTasks(await tasksCollection.query().fetch());
        }
      } else if (res?.type === 'updated' && res.task) {
        const task = res.task;
        const existing = await database
          .get('tasks')
          .query(Q.where('task_id', task.id))
          .fetch();

        if (existing.length) {
          await database.write(async () => {
            existing[0].update((t: any) => {
              t.title = task.title;
              t.completed = task.completed;
            });
          });
        } else {
          await database.write(async () => {
            database.get('tasks').create((t: any) => {
              t.taskId = task.id;
              t.title = task.title;
              t.completed = task.completed;
            });
          });
        }

        // @ts-ignore
        setTasks(await database.get('tasks').query().fetch());
      }
    };

    wsRef.current = ws;
  };

  useEffect(() => {
    // @ts-ignore
    const sub = database.get('tasks').query().observe().subscribe(setTasks);
    connectWebSocket();
    return () => {
      sub.unsubscribe();
      wsRef.current?.close();
    };
  }, []);

  useEffect(() => {
    const unsubscribe = addEventListener(state => {
      const connected = !!state.isConnected;
      setIsConnected(connected);
      setShowBanner(true);
      setTimeout(() => setShowBanner(false), 2000);
      if (connected) connectWebSocket();
    });
    return () => unsubscribe();
  }, []);

  const createTask = async () => {
    if (!input.trim()) return;
    try {
      await axios.post('http://192.168.1.8:3000/tasks', {
        title: input,
        completed: false,
      });
      setInput('');
    } catch (e) {
      console.log('Error creating task', e);
    }
  };

  const toggleTask = async (task: any) => {
    try {
      await axios.put(`http://192.168.1.8:3000/tasks/${task.taskId}`, {
        title: task.title,
        completed: !task.completed,
      });
    } catch (e) {
      console.log('Error updating task', e);
    }
  };

  return {
    isConnected,
    showBanner,
    tasks,
    input,
    focused,
    createTask,
    toggleTask,
    setFocused,
    setInput,
  };
};

export default useController;
