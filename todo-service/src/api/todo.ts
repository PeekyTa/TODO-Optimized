const API_URL = "http://localhost:4002"; 

export interface Task {
  id: string;
  title: string;
  completed: boolean;
  timestamp: string;
}

export const getTodos = async (): Promise<Task[]> => {
  const res = await fetch(`${API_URL}/todos`);
  return res.json();
};

export const createTodo = async (title: string): Promise<Task> => {
  const res = await fetch(`${API_URL}/todos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title }),
  });
  return res.json();
};

export const toggleTodo = async (id: string): Promise<Task> => {
  const res = await fetch(`${API_URL}/todos/${id}/toggle`, { method: "PATCH" });
  return res.json();
};

export const deleteTodo = async (id: string): Promise<void> => {
  await fetch(`${API_URL}/todos/${id}`, { method: "DELETE" });
};
