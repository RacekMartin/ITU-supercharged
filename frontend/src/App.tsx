import "./css/App.css";
import LoginPage from "./pages/LoginPage";
import NotesPage from "./pages/NotesPage";
import { TaskDashboard } from "./pages/ToDoListPage";
import PomodoroPage from "./pages/PomodoroPage";

import { BrowserRouter, Routes, Route } from "react-router-dom";
import RegisterPage from "./pages/RegisterPage";

function App() {
  return (
    <>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/notes" element={<NotesPage />} />
          <Route path="/task" element={<TaskDashboard />} />
          <Route path="/pomodoro" element={<PomodoroPage />} />
        </Routes>
      </BrowserRouter>
    </>
  );
}

export default App;
