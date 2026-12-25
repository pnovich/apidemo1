export function validateTodoTitle(value, todos, editingId = null) {
  const title = value.trim();
  if (!title) return 'titleRequired';
  if (title.length > 19) return 'titleTooLong';
  const normalized = title.toLocaleLowerCase();
  if (todos.some((todo) => todo.id !== editingId && todo.title.trim().toLocaleLowerCase() === normalized)) {
    return 'titleDuplicate';
  }
  return null;
}
