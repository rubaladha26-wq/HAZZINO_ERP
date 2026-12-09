
import React, { useCallback, useEffect, useState } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  getTodos,
  createTodo,
  completeTodo,
  deleteTodo,
  promoteTodo,
  getNotes,
  createNote,
  updateNote,
  publishNote,
  deleteNote
} from "../../services/productivityService";

import "./ProductivityPage.css";

export default function ProductivityPage() {
  const [activeTab, setActiveTab] = useState("todos");

  const [todos, setTodos] = useState([]);
  const [notes, setNotes] = useState([]);

  const [todoTitle, setTodoTitle] = useState("");
  const [todoDescription, setTodoDescription] = useState("");
  const [dueDate, setDueDate] = useState("");
  const [reminderAt, setReminderAt] = useState("");

  const [noteTitle, setNoteTitle] = useState("");
  const [noteContent, setNoteContent] = useState("");
  const [editingNoteId, setEditingNoteId] = useState(null);
  const [showPreview, setShowPreview] = useState(false);

  const [projectId, setProjectId] = useState("");
  const [selectedTodoId, setSelectedTodoId] = useState("");

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const showError = (err) => {
    setError(
      err.response?.data?.message ||
      err.message ||
      "Something went wrong"
    );
  };

  const loadTodos = useCallback(async () => {
    const response = await getTodos();
    const data = response.data;

    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.todos)
      ? data.todos
      : [];

    setTodos(list);
  }, []);

  const loadNotes = useCallback(async () => {
    const response = await getNotes();
    const data = response.data;

    const list = Array.isArray(data)
      ? data
      : Array.isArray(data?.notes)
      ? data.notes
      : [];

    setNotes(list);
  }, []);

  const refreshData = useCallback(async () => {
    setError("");

    try {
      await Promise.all([loadTodos(), loadNotes()]);
    } catch (err) {
      showError(err);
    }
  }, [loadTodos, loadNotes]);

  useEffect(() => {
    const loadInitialData = async () => {
      setLoading(true);

      try {
        await Promise.all([loadTodos(), loadNotes()]);
      } catch (err) {
        showError(err);
      } finally {
        setLoading(false);
      }
    };

    loadInitialData();
  }, [loadTodos, loadNotes]);

  const handleCreateTodo = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!todoTitle.trim()) {
      setError("Enter a To-Do title");
      return;
    }

    setSaving(true);

    try {
      await createTodo({
        title: todoTitle.trim(),
        description: todoDescription.trim(),
        dueDate: dueDate || null,
        reminderAt: reminderAt || null
      });

      setTodoTitle("");
      setTodoDescription("");
      setDueDate("");
      setReminderAt("");

      await loadTodos();
      setMessage("Personal To-Do created successfully");
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const handleComplete = async (id) => {
    setError("");
    setMessage("");

    try {
      await completeTodo(id);
      await loadTodos();
      setMessage("To-Do completed successfully");
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteTodo = async (id) => {
    if (!window.confirm("Delete this To-Do?")) return;

    setError("");
    setMessage("");

    try {
      await deleteTodo(id);
      await loadTodos();
      setMessage("To-Do deleted successfully");
    } catch (err) {
      showError(err);
    }
  };

  const handlePromote = async () => {
    setError("");
    setMessage("");

    if (!selectedTodoId) {
      setError("Please select a To-Do");
      return;
    }

    if (!projectId.trim()) {
      setError("Enter a Workspace Project ID");
      return;
    }

    setSaving(true);

    try {
      await promoteTodo(selectedTodoId, {
        projectId: projectId.trim()
      });

      await loadTodos();

      setSelectedTodoId("");
      setProjectId("");
      setMessage("To-Do promoted to Workspace Task");
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const resetNoteForm = () => {
    setEditingNoteId(null);
    setNoteTitle("");
    setNoteContent("");
    setShowPreview(false);
  };

  const handleSaveNote = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!noteTitle.trim()) {
      setError("Enter note title");
      return;
    }

    if (!noteContent.trim()) {
      setError("Enter note content");
      return;
    }

    setSaving(true);

    try {
      const data = {
        title: noteTitle.trim(),
        content: noteContent,
        format: "markdown"
      };

      if (editingNoteId) {
        await updateNote(editingNoteId, data);
        setMessage("Note updated successfully");
      } else {
        await createNote(data);
        setMessage("Private note created successfully");
      }

      resetNoteForm();
      await loadNotes();
    } catch (err) {
      showError(err);
    } finally {
      setSaving(false);
    }
  };

  const editNote = (note) => {
    setEditingNoteId(note._id);
    setNoteTitle(note.title || "");
    setNoteContent(note.content || "");
    setShowPreview(false);
    setMessage("");
    setError("");
  };

  const handlePublish = async (noteId) => {
    const id = window.prompt("Enter Workspace Project ID");

    if (!id || !id.trim()) return;

    setError("");
    setMessage("");

    try {
      await publishNote(noteId, id.trim());
      await loadNotes();
      setMessage("Note published to Workspace Wiki");
    } catch (err) {
      showError(err);
    }
  };

  const handleDeleteNote = async (id) => {
    if (!window.confirm("Delete this note?")) return;

    setError("");
    setMessage("");

    try {
      await deleteNote(id);

      if (editingNoteId === id) {
        resetNoteForm();
      }

      await loadNotes();
      setMessage("Note deleted successfully");
    } catch (err) {
      showError(err);
    }
  };

  if (loading) {
    return (
      <div className="productivity-page">
        <p>Loading productivity data...</p>
      </div>
    );
  }

  return (
    <div className="productivity-page">
      <div className="productivity-header">
        <div>
          <h1>Personal Productivity</h1>
          <p>Manage your daily tasks and technical notes.</p>
        </div>

        <button type="button" onClick={refreshData}>
          Refresh
        </button>
      </div>

      <div className="productivity-tabs">
        <button
          type="button"
          className={activeTab === "todos" ? "active" : ""}
          onClick={() => {
            setActiveTab("todos");
            setMessage("");
            setError("");
          }}
        >
          My To-Do List
        </button>

        <button
          type="button"
          className={activeTab === "notes" ? "active" : ""}
          onClick={() => {
            setActiveTab("notes");
            setMessage("");
            setError("");
          }}
        >
          Notes & Wiki
        </button>
      </div>

      {message && (
        <div className="success-message" role="status">
          {message}
        </div>
      )}

      {error && (
        <div className="error-message" role="alert">
          {error}
        </div>
      )}

      {activeTab === "todos" && (
        <div className="productivity-card">
          <h2>Create Personal To-Do</h2>

          <form
            onSubmit={handleCreateTodo}
            className="productivity-form"
          >
            <input
              value={todoTitle}
              onChange={(e) => setTodoTitle(e.target.value)}
              placeholder="Enter task title"
              required
            />

            <textarea
              value={todoDescription}
              onChange={(e) => setTodoDescription(e.target.value)}
              placeholder="Task description"
            />

            <label>Due date</label>
            <input
              type="datetime-local"
              value={dueDate}
              onChange={(e) => setDueDate(e.target.value)}
            />

            <label>Reminder date and time</label>
            <input
              type="datetime-local"
              value={reminderAt}
              onChange={(e) => setReminderAt(e.target.value)}
            />

            <button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Add To-Do"}
            </button>
          </form>

          <h2>My Private To-Do List</h2>

          {todos.length === 0 ? (
            <p>No personal To-Dos yet.</p>
          ) : (
            todos.map((todo) => (
              <div className="todo-item" key={todo._id}>
                <div>
                  <h3>{todo.title}</h3>
                  <p>{todo.description || "No description"}</p>

                  <small>
                    Due:{" "}
                    {todo.dueDate
                      ? new Date(todo.dueDate).toLocaleString()
                      : "No due date"}
                  </small>

                  <p>
                    Status: <strong>{todo.status || "Pending"}</strong>
                  </p>

                  {todo.promotedToTask && (
                    <small>Promoted to Workspace Task</small>
                  )}
                </div>

                <div className="todo-actions">
                  {todo.status !== "Completed" && (
                    <button
                      type="button"
                      onClick={() => handleComplete(todo._id)}
                    >
                      Complete
                    </button>
                  )}

                  {!todo.promotedToTask && (
                    <button
                      type="button"
                      onClick={() => {
                        setSelectedTodoId(todo._id);
                        setProjectId("");
                      }}
                    >
                      Promote
                    </button>
                  )}

                  <button
                    type="button"
                    className="delete-button"
                    onClick={() => handleDeleteTodo(todo._id)}
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))
          )}

          {selectedTodoId && (
            <div className="promote-panel">
              <h3>Promote To Workspace Task</h3>

              <input
                value={projectId}
                onChange={(e) => setProjectId(e.target.value)}
                placeholder="Enter Workspace Project ID"
              />

              <button
                type="button"
                onClick={handlePromote}
                disabled={saving}
              >
                {saving ? "Processing..." : "Confirm Promotion"}
              </button>

              <button
                type="button"
                className="cancel-button"
                onClick={() => {
                  setSelectedTodoId("");
                  setProjectId("");
                  setError("");
                }}
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      )}

      {activeTab === "notes" && (
        <div className="notes-layout">
          <div className="productivity-card note-editor">
            <h2>
              {editingNoteId ? "Edit Note" : "Create Private Note"}
            </h2>

            <form onSubmit={handleSaveNote}>
              <input
                value={noteTitle}
                onChange={(e) => setNoteTitle(e.target.value)}
                placeholder="Note title"
                required
              />

              <div className="editor-toolbar">
                <button
                  type="button"
                  onClick={() => setShowPreview(false)}
                >
                  Edit Markdown
                </button>

                <button
                  type="button"
                  onClick={() => setShowPreview(true)}
                >
                  Preview
                </button>
              </div>

              {showPreview ? (
                <div className="markdown-preview">
                  <ReactMarkdown remarkPlugins={[remarkGfm]}>
                    {noteContent}
                  </ReactMarkdown>
                </div>
              ) : (
                <textarea
                  className="markdown-input"
                  value={noteContent}
                  onChange={(e) => setNoteContent(e.target.value)}
                  placeholder={
                    "# My Technical Notes\n\nWrite documentation here...\n\n```js\nconsole.log('Hello ERP');\n```"
                  }
                  required
                />
              )}

              <button type="submit" disabled={saving}>
                {saving
                  ? "Saving..."
                  : editingNoteId
                  ? "Update Note"
                  : "Save Private Note"}
              </button>

              {editingNoteId && (
                <button
                  type="button"
                  onClick={resetNoteForm}
                >
                  Cancel Editing
                </button>
              )}
            </form>
          </div>

          <div className="productivity-card">
            <h2>My Notes</h2>

            {notes.length === 0 ? (
              <p>No notes created yet.</p>
            ) : (
              notes.map((note) => (
                <div className="note-item" key={note._id}>
                  <h3>{note.title}</h3>

                  <span className="privacy-label">
                    {note.visibility || "Private"}
                  </span>

                  <p>
                    Updated:{" "}
                    {note.updatedAt
                      ? new Date(note.updatedAt).toLocaleString()
                      : "Not available"}
                  </p>

                  <div className="note-actions">
                    <button
                      type="button"
                      onClick={() => editNote(note)}
                    >
                      Edit
                    </button>

                    {note.visibility === "Private" && (
                      <button
                        type="button"
                        onClick={() => handlePublish(note._id)}
                      >
                        Publish to Wiki
                      </button>
                    )}

                    <button
                      type="button"
                      className="delete-button"
                      onClick={() => handleDeleteNote(note._id)}
                    >
                      Delete
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  );
}
