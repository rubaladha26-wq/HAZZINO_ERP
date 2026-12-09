
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

// Pages
import ChatPage from "./pages/chat/ChatPage";
import MeetingsPage from "./pages/meetings/MeetingsPage";
import OperationsPage from "./pages/operations/OperationsPage";
import ProductivityPage from "./pages/productivity/ProductivityPage";
import ReportsPage from "./pages/reports/ReportsPage";
import TaskList from "./pages/tasks/TaskList";
import WorkspaceList from "./pages/workspaces/WorkspaceList";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/"
          element={<Navigate to="/workspaces" replace />}
        />

        <Route
          path="/chat"
          element={<ChatPage />}
        />

        <Route
          path="/meetings"
          element={<MeetingsPage />}
        />

        <Route
          path="/operations"
          element={<OperationsPage />}
        />

        <Route
          path="/productivity"
          element={<ProductivityPage />}
        />

        <Route
          path="/reports"
          element={<ReportsPage />}
        />

        <Route
          path="/tasks"
          element={<TaskList />}
        />

        <Route
          path="/workspaces"
          element={<WorkspaceList />}
        />

        <Route
          path="*"
          element={<Navigate to="/workspaces" replace />}
        />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
