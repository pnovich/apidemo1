import { createAsyncThunk, createSlice } from '@reduxjs/toolkit';
import i18n from '../../i18n';
import { ApiError, ConnectionError, request } from '../../api';

const STORAGE_KEY = 'todo-demo-items';

function demoTodos() {
  const createdAt = new Date().toISOString();
  return [
    { id: 'demo-1', title: i18n.t('todos.samplePlan'), completed: false, createdAt },
    { id: 'demo-2', title: i18n.t('todos.sampleRead'), completed: true, createdAt },
    { id: 'demo-3', title: i18n.t('todos.sampleBreak'), completed: false, createdAt },
  ];
}

function readLocalTodos() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : demoTodos();
  } catch {
    return demoTodos();
  }
}

function saveLocalTodos(todos) {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(todos));
}

function localId() {
  return `local-${Date.now()}-${Math.random().toString(16).slice(2, 7)}`;
}

export const loadTodos = createAsyncThunk('todos/load', async ({ paginated, page, size }, { rejectWithValue }) => {
  try {
    const data = await request(paginated ? `/api/todos/page?page=${page}&size=${size}` : '/api/todos');
    const cache = paginated ? await request('/api/todos') : data;
    saveLocalTodos(cache);
    return paginated
      ? { todos: data.content, totalPages: data.totalPages, totalElements: data.totalElements, source: 'backend' }
      : { todos: data, totalPages: 1, totalElements: data.length, source: 'backend' };
  } catch (error) {
    if (error instanceof ApiError) return rejectWithValue(error.code);
    if (!(error instanceof ConnectionError)) return rejectWithValue('INTERNAL_ERROR');
    const todos = readLocalTodos();
    saveLocalTodos(todos);
    return { todos, totalPages: Math.max(1, Math.ceil(todos.length / size)), totalElements: todos.length, source: 'local' };
  }
});

export const createTodo = createAsyncThunk('todos/create', async (values, { getState, rejectWithValue }) => {
  const state = getState().todos;
  if (state.source === 'local') {
    const todo = { ...values, id: localId(), createdAt: new Date().toISOString() };
    saveLocalTodos([...readLocalTodos(), todo]);
    return { source: 'local', todo };
  }
  try {
    const todo = await request('/api/todos', { method: 'POST', body: JSON.stringify(values) });
    saveLocalTodos([...readLocalTodos(), todo]);
    return { source: 'backend', todo };
  } catch (error) {
    if (error instanceof ApiError) return rejectWithValue(error.code);
    if (!(error instanceof ConnectionError)) return rejectWithValue('INTERNAL_ERROR');
    const todo = { ...values, id: localId(), createdAt: new Date().toISOString() };
    saveLocalTodos([...readLocalTodos(), todo]);
    return { source: 'local', todo };
  }
});

export const updateTodo = createAsyncThunk('todos/update', async (todo, { getState, rejectWithValue }) => {
  const state = getState().todos;
  if (state.source === 'local') {
    saveLocalTodos(readLocalTodos().map((item) => item.id === todo.id ? todo : item));
    return { source: 'local', todo };
  }
  try {
    const updatedTodo = await request(`/api/todos/${todo.id}`, { method: 'PUT', body: JSON.stringify(todo) });
    saveLocalTodos(readLocalTodos().map((item) => item.id === updatedTodo.id ? updatedTodo : item));
    return { source: 'backend', todo: updatedTodo };
  } catch (error) {
    if (error instanceof ApiError) return rejectWithValue(error.code);
    if (!(error instanceof ConnectionError)) return rejectWithValue('INTERNAL_ERROR');
    saveLocalTodos(readLocalTodos().map((item) => item.id === todo.id ? todo : item));
    return { source: 'local', todo };
  }
});

export const deleteTodo = createAsyncThunk('todos/delete', async (id, { getState, rejectWithValue }) => {
  const state = getState().todos;
  if (state.source === 'local') {
    saveLocalTodos(readLocalTodos().filter((item) => item.id !== id));
    return { source: 'local', id };
  }
  try {
    await request(`/api/todos/${id}`, { method: 'DELETE' });
    saveLocalTodos(readLocalTodos().filter((item) => item.id !== id));
    return { source: 'backend', id };
  } catch (error) {
    if (error instanceof ApiError) return rejectWithValue(error.code);
    if (!(error instanceof ConnectionError)) return rejectWithValue('INTERNAL_ERROR');
    saveLocalTodos(readLocalTodos().filter((item) => item.id !== id));
    return { source: 'local', id };
  }
});

const todosSlice = createSlice({
  name: 'todos',
  initialState: { items: [], source: 'backend', status: 'idle', error: null, paginated: false, page: 0, pageSize: 5, totalPages: 1, totalElements: 0 },
  reducers: {
    clearError(state) { state.error = null; },
    setPaginated(state, action) {
      state.paginated = action.payload;
      state.page = 0;
    },
    setPage(state, action) { state.page = action.payload; },
  },
  extraReducers: (builder) => {
    builder
      .addCase(loadTodos.pending, (state) => { state.status = 'loading'; })
      .addCase(loadTodos.fulfilled, (state, action) => {
        state.status = 'idle';
        state.items = action.payload.todos;
        state.totalPages = action.payload.totalPages;
        state.totalElements = action.payload.totalElements;
        state.source = action.payload.source;
        if (state.source === 'local' && state.paginated) {
          const start = state.page * state.pageSize;
          state.items = action.payload.todos.slice(start, start + state.pageSize);
        }
      })
      .addCase(createTodo.fulfilled, (state, action) => {
        state.source = action.payload.source;
        if (!state.paginated || state.page === 0) state.items.unshift(action.payload.todo);
        state.totalElements += 1;
        state.totalPages = Math.max(1, Math.ceil(state.totalElements / state.pageSize));
      })
      .addCase(updateTodo.fulfilled, (state, action) => {
        state.source = action.payload.source;
        state.items = state.items.map((item) => item.id === action.payload.todo.id ? action.payload.todo : item);
      })
      .addCase(deleteTodo.fulfilled, (state, action) => {
        state.source = action.payload.source;
        state.items = state.items.filter((item) => item.id !== action.payload.id);
        state.totalElements = Math.max(0, state.totalElements - 1);
        state.totalPages = Math.max(1, Math.ceil(state.totalElements / state.pageSize));
      })
      .addCase(loadTodos.rejected, (state, action) => {
        state.status = 'idle';
        state.error = action.payload || 'INTERNAL_ERROR';
      })
      .addCase(createTodo.rejected, (state, action) => { state.error = action.payload || 'INTERNAL_ERROR'; })
      .addCase(updateTodo.rejected, (state, action) => { state.error = action.payload || 'INTERNAL_ERROR'; })
      .addCase(deleteTodo.rejected, (state, action) => { state.error = action.payload || 'INTERNAL_ERROR'; });
  },
});

export const { clearError, setPaginated, setPage } = todosSlice.actions;
export default todosSlice.reducer;
