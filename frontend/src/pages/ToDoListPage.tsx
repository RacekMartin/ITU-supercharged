// author : Adam Ivan (xivanad00)
import "../css/ToDoListPage.css";
import Navigation from "../components/Navigation";
import { useTaskViewModel } from "../viewmodels/useTaskViewModel.ts";
import { Sidebar } from "../components/tasks/Sidebar.tsx";
import { TaskList } from "../components/tasks/TaskList.tsx";
import { TaskDetail } from "../components/tasks/TaskDetail.tsx";
import ErrorPopup from "../components/ErrorPopup";

export function TaskDashboard() {
  const currentUserId = sessionStorage.getItem("userId");

  const {
    sections,
    activeSection,
    setActiveSection,
    selectedCategoryFilters,
    toggleCategoryFilter,
    isImportantFilter,
    setIsImportantFilter,
    processedTasks,
    selectedTask,
    selectTask,
    draftTaskName,
    setDraftTaskName,
    draftTaskDesc,
    setDraftTaskDesc,
    handleSaveTaskDetails,
    createTask,
    updateTask,
    deleteTask,
    taskSubsections,
    categories,
    createCategory,
    updateCategory,
    deleteCategory,
    errorMessage,
  } = useTaskViewModel(currentUserId ?? "");

  if (!currentUserId) {
    return <div className="todo-page">Please log in to view your tasks.</div>;
  }

  return (
    <div className="todo-page">
      <Navigation />
      <Sidebar
        sections={sections}
        activeSection={activeSection}
        onSectionSelect={setActiveSection}
        categories={categories}
        selectedCategoryFilters={selectedCategoryFilters}
        onToggleCategoryFilter={toggleCategoryFilter}
        isImportantFilter={isImportantFilter}
        onToggleImportant={() => setIsImportantFilter(!isImportantFilter)}
      />
      <TaskList
        section={activeSection}
        tasks={processedTasks}
        subsections={taskSubsections}
        onTaskSelect={selectTask}
        onCreateTask={createTask}
        onUpdateTask={updateTask}
      />
      <TaskDetail
        selectedTask={selectedTask}
        categories={categories}
        onUpdateTask={updateTask}
        onDeleteTask={deleteTask}
        draftTaskName={draftTaskName}
        setDraftTaskName={setDraftTaskName}
        draftTaskDesc={draftTaskDesc}
        setDraftTaskDesc={setDraftTaskDesc}
        onSaveTaskDetails={handleSaveTaskDetails}
        onCreateCategory={createCategory}
        onUpdateCategory={updateCategory}
        onDeleteCategory={deleteCategory}
      />
      {errorMessage && <ErrorPopup errorMsg={errorMessage} />}
    </div>
  );
}
