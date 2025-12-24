import express, { Request, Response } from "express";
import { PrismaClient } from './generated/prisma/client.js';
import { redisClient, connectRedis } from "./cache/redis";
import cors from 'cors';

const prisma = new PrismaClient();

const app = express();
app.use(express.json());

app.use(cors({
  origin: 'http://localhost:3000', 
  credentials: true
}));

const PORT = 4002;

connectRedis().then(() => console.log("Connected to Redis"));

app.get("/todos", async (_req: Request, res: Response) => {
  try {
    const cached = await redisClient.get("todos");
    if (cached) return res.json(JSON.parse(cached));

    const todos = await prisma.todo.findMany();
    await redisClient.set("todos", JSON.stringify(todos), { EX: 10 });
    res.json(todos);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to fetch todos" });
  }
});

app.post("/todos", async (req: Request, res: Response) => {
  try {
    const { title, urgent } = req.body;
    if (!title) return res.status(400).json({ error: "Title is required" });

    const todo = await prisma.todo.create({
      data: {
        title,
        urgent: urgent || false,
      },
    });

    await redisClient.del("todos");
    res.status(201).json(todo);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to create todo" });
  }
});

app.patch("/todos/:id/toggle", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    const todo = await prisma.todo.findUnique({ where: { id } });
    if (!todo) return res.status(404).json({ error: "Todo not found" });

    const updated = await prisma.todo.update({
      where: { id },
      data: { completed: !todo.completed },
    });

    await redisClient.del("todos"); 
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to toggle todo" });
  }
});

app.delete("/todos/:id", async (req: Request, res: Response) => {
  try {
    const { id } = req.params;
    await prisma.todo.delete({ where: { id } });

    await redisClient.del("todos"); // invalidate cache
    res.json({ success: true });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: "Failed to delete todo" });
  }
});

app.listen(PORT, () => {
  console.log(`Todo service listening on port ${PORT}`);
});
