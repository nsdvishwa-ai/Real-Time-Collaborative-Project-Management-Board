"use client";

import { useState, useEffect } from "react";
import io from "socket.io-client";
import { DndContext, useDraggable, useDroppable } from "@dnd-kit/core";

let socket;

// Draggable Task Card Component with Delete Button
function TaskCard({ task, onDelete }) {
  const { attributes, listeners, setNodeRef, transform } = useDraggable({
    id: task.id,
    data: { task },
  });

  const style = transform ? {
    transform: `translate3d(${transform.x}px, ${transform.y}px, 0)`,
    zIndex: 999,
  } : undefined;

  return (
    <div
      ref={setNodeRef}
      style={{
        ...style,
        background: "white",
        color: "black",
        padding: "1rem",
        margin: "0.5rem 0",
        borderRadius: "6px",
        boxShadow: "0 2px 4px rgba(0,0,0,0.1)",
      }}
    >
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
        <p style={{ fontWeight: "bold", margin: 0, cursor: "grab" }} {...listeners} {...attributes}>
          {task.title}
        </p>
        <button
          onClick={() => onDelete(task.id)}
          style={{
            background: "none",
            border: "none",
            color: "#ff4d4d",
            cursor: "pointer",
            fontSize: "1rem",
            padding: "0 4px",
          }}
          title="Delete task"
        >
          🗑️
        </button>
      </div>
      <span style={{ fontSize: "0.75rem", color: "#666", display: "block", marginTop: "0.5rem" }}>
        Dragging enabled 🖐️
      </span>
    </div>
  );
}

// Droppable Column Component
function Column({ id, title, tasks, color, onDelete }) {
  const { setNodeRef } = useDroppable({ id });

  return (
    <div
      ref={setNodeRef}
      style={{
        background: "#1e1e1e",
        border: "1px solid #333",
        borderRadius: "8px",
        padding: "1rem",
        minHeight: "400px",
        flex: 1,
      }}
    >
      <h3 style={{ color: "white", borderBottom: `2px solid ${color}`, paddingBottom: "0.5rem", marginTop: 0 }}>
        {title}
      </h3>
      {tasks.map((task) => (
        <TaskCard key={task.id} task={task} onDelete={onDelete} />
      ))}
    </div>
  );
}

export default function BoardPage() {
  const [tasks, setTasks] = useState([]);
  const [newTaskTitle, setNewTaskTitle] = useState("");

  useEffect(() => {
    socket = io(process.env.NEXT_PUBLIC_SOCKET_URL || "http://localhost:8000", {
      transports: ["websocket", "polling"],
    });

    socket.on("task_created", (task) => {
      setTasks((prev) => {
        if (prev.some((t) => t.id === task.id)) return prev;
        return [...prev, task];
      });
    });

    socket.on("task_updated", (updatedTask) => {
      setTasks((prev) =>
        prev.map((t) => (t.id === updatedTask.id ? updatedTask : t))
      );
    });

    socket.on("task_deleted", ({ id }) => {
      setTasks((prev) => prev.filter((t) => t.id !== id));
    });

    return () => {
      socket.disconnect();
    };
  }, []);

  const handleAddTask = (e) => {
    e.preventDefault();
    if (!newTaskTitle.trim()) return;

    const newTask = {
      id: `${Date.now()}-${Math.random().toString(36).substring(2, 9)}`,
      title: newTaskTitle,
      status: "todo",
    };

    setTasks((prevTasks) => [...prevTasks, newTask]);
    socket.emit("create_task", newTask);
    setNewTaskTitle("");
  };

  const handleDeleteTask = (taskId) => {
    setTasks((prev) => prev.filter((t) => t.id !== taskId));
    socket.emit("delete_task", { id: taskId });
  };

  const handleDragEnd = (event) => {
    const { active, over } = event;
    if (!over) return;

    const taskId = active.id;
    const newStatus = over.id;

    setTasks((prev) =>
      prev.map((t) => (t.id === taskId ? { ...t, status: newStatus } : t))
    );

    const targetTask = tasks.find((t) => t.id === taskId);
    if (targetTask) {
      const updated = { ...targetTask, status: newStatus };
      socket.emit("update_task", updated);
    }
  };

  return (
    <DndContext onDragEnd={handleDragEnd}>
      <div style={{ background: "#121212", minHeight: "100vh", padding: "2rem", color: "white", fontFamily: "sans-serif" }}>
        <h1 style={{ marginBottom: "1.5rem" }}>Real-Time Project Board</h1>

        <form onSubmit={handleAddTask} style={{ marginBottom: "2rem", display: "flex", gap: "1rem" }}>
          <input
            type="text"
            placeholder="Enter a new task..."
            value={newTaskTitle}
            onChange={(e) => setNewTaskTitle(e.target.value)}
            style={{ padding: "0.6rem", borderRadius: "4px", border: "1px solid #444", background: "#222", color: "white", width: "300px" }}
          />
          <button type="submit" style={{ padding: "0.6rem 1.2rem", background: "#0070f3", color: "white", border: "none", borderRadius: "4px", cursor: "pointer" }}>
            Add Task ➕
          </button>
        </form>

        <div style={{ display: "flex", gap: "1.5rem" }}>
          <Column id="todo" title="To Do" tasks={tasks.filter((t) => t.status === "todo")} color="#ff4d4d" onDelete={handleDeleteTask} />
          <Column id="in-progress" title="In Progress" tasks={tasks.filter((t) => t.status === "in-progress")} color="#ffa500" onDelete={handleDeleteTask} />
          <Column id="done" title="Done" tasks={tasks.filter((t) => t.status === "done")} color="#4caf50" onDelete={handleDeleteTask} />
        </div>
      </div>
    </DndContext>
  );
}