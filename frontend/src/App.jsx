import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import {
  AppBar, Alert, Box, Button, Checkbox, Chip, Container, Divider, IconButton,
  List, ListItem, ListItemText, Paper, Stack, Switch, TextField, Toolbar,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { createTodo, deleteTodo, loadTodos, setPage, setPaginated, updateTodo } from './features/todos/todosSlice';

function App() {
  const dispatch = useDispatch();
  const todos = useSelector((state) => state.todos);
  const [section, setSection] = useState('todos');
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState(null);

  useEffect(() => {
    dispatch(loadTodos({ paginated: todos.paginated, page: todos.page, size: todos.pageSize }));
  }, [dispatch, todos.paginated, todos.page, todos.pageSize]);

  const submitTodo = (event) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    if (!cleanTitle) return;
    if (editing) {
      dispatch(updateTodo({ ...editing, title: cleanTitle }));
      setEditing(null);
    } else {
      dispatch(createTodo({ title: cleanTitle, completed: false }));
    }
    setTitle('');
  };

  const startEditing = (todo) => {
    setEditing(todo);
    setTitle(todo.title);
  };

  const cancelEditing = () => {
    setEditing(null);
    setTitle('');
  };

  const toggleCompleted = (todo) => dispatch(updateTodo({ ...todo, completed: !todo.completed }));
  const refreshBackend = () => dispatch(loadTodos({ paginated: todos.paginated, page: todos.page, size: todos.pageSize }));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
        <Toolbar sx={{ maxWidth: 1120, width: '100%', mx: 'auto' }}>
          <Typography variant="h6" fontWeight={800} color="primary" sx={{ mr: 5 }}>Todo List</Typography>
          <Button color={section === 'todos' ? 'primary' : 'inherit'} onClick={() => setSection('todos')}>Todos</Button>
          <Button color={section === 'contacts' ? 'primary' : 'inherit'} onClick={() => setSection('contacts')}>Contacts</Button>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: { xs: 4, sm: 7 } }}>
        {section === 'todos' ? (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
              <Box>
                <Typography variant="h4" fontWeight={800} gutterBottom>My todos</Typography>
                <Typography color="text.secondary">A small list to keep your day moving.</Typography>
              </Box>
              <Chip
                label={todos.source === 'backend' ? 'Backend connected' : 'Local mode'}
                color={todos.source === 'backend' ? 'success' : 'warning'}
                variant="outlined"
              />
            </Stack>

            {todos.source === 'local' && (
              <Alert severity="info" sx={{ mb: 2 }} action={
                <Button color="inherit" size="small" startIcon={<RefreshRoundedIcon />} onClick={refreshBackend}>Retry connection</Button>
              }>
                Backend is unavailable. Changes are saved in this browser and will be replaced by server data after reconnecting.
              </Alert>
            )}

            <Paper component="form" onSubmit={submitTodo} elevation={0} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  fullWidth size="small" label={editing ? 'Edit todo' : 'Add a todo'} value={title}
                  onChange={(event) => setTitle(event.target.value)} placeholder="What needs to be done?"
                />
                <Button type="submit" variant="contained" startIcon={<AddRoundedIcon />} sx={{ minWidth: 140 }}>
                  {editing ? 'Save changes' : 'Add todo'}
                </Button>
                {editing && <Button onClick={cancelEditing}>Cancel</Button>}
              </Stack>
            </Paper>

            <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
                <Typography fontWeight={700}>Tasks <Typography component="span" color="text.secondary">({todos.totalElements})</Typography></Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="body2" color="text.secondary">Pagination</Typography>
                  <Switch checked={todos.paginated} onChange={(event) => dispatch(setPaginated(event.target.checked))} size="small" />
                </Stack>
              </Stack>
              <Divider />
              {todos.status === 'loading' && todos.items.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 3 }}>Loading todos…</Typography>
              ) : todos.items.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 3 }}>No todos yet. Add one above.</Typography>
              ) : (
                <List disablePadding>
                  {todos.items.map((todo, index) => (
                    <Box key={todo.id}>
                      {index > 0 && <Divider component="li" />}
                      <ListItem
                        secondaryAction={
                          <Stack direction="row" spacing={0.5}>
                            <IconButton aria-label={`Edit ${todo.title}`} onClick={() => startEditing(todo)} size="small"><EditOutlinedIcon /></IconButton>
                            <IconButton aria-label={`Delete ${todo.title}`} onClick={() => dispatch(deleteTodo(todo.id))} size="small" color="error"><DeleteOutlineRoundedIcon /></IconButton>
                          </Stack>
                        }
                      >
                        <Checkbox checked={todo.completed} onChange={() => toggleCompleted(todo)} sx={{ mr: 1 }} />
                        <ListItemText
                          primary={todo.title}
                          secondary={todo.createdAt ? new Date(todo.createdAt).toLocaleDateString() : ''}
                          primaryTypographyProps={{ sx: { textDecoration: todo.completed ? 'line-through' : 'none', color: todo.completed ? 'text.secondary' : 'text.primary' } }}
                        />
                      </ListItem>
                    </Box>
                  ))}
                </List>
              )}
              {todos.paginated && (
                <>
                  <Divider />
                  <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
                    <Typography variant="body2" color="text.secondary">Page {todos.page + 1} of {todos.totalPages}</Typography>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" disabled={todos.page <= 0} onClick={() => dispatch(setPage(todos.page - 1))}>Previous</Button>
                      <Button size="small" disabled={todos.page + 1 >= todos.totalPages} onClick={() => dispatch(setPage(todos.page + 1))}>Next</Button>
                    </Stack>
                  </Stack>
                </>
              )}
            </Paper>
          </>
        ) : (
          <Paper elevation={0} sx={{ p: { xs: 3, sm: 5 }, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h4" fontWeight={800} gutterBottom>Contacts</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>A little demo contact page. Feel free to replace these details with your own.</Typography>
            <Typography sx={{ mb: 1 }}>Email: hello@tododemo.local</Typography>
            <Typography>Phone: +380 00 000 00 00</Typography>
          </Paper>
        )}
      </Container>
    </Box>
  );
}

export default App;
