import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useTranslation } from 'react-i18next';
import {
  AppBar, Alert, Box, Button, Checkbox, Chip, Container, Divider, IconButton,
  List, ListItem, ListItemText, Paper, Stack, Switch, TextField, Toolbar,
  Typography,
} from '@mui/material';
import AddRoundedIcon from '@mui/icons-material/AddRounded';
import DeleteOutlineRoundedIcon from '@mui/icons-material/DeleteOutlineRounded';
import EditOutlinedIcon from '@mui/icons-material/EditOutlined';
import RefreshRoundedIcon from '@mui/icons-material/RefreshRounded';
import { clearError, createTodo, deleteTodo, loadTodos, setPage, setPaginated, updateTodo } from './features/todos/todosSlice';
import { validateTodoTitle } from './features/todos/todoValidation';

const errorMessages = {
  TODO_TITLE_DUPLICATE: 'titleDuplicate',
  TODO_NOT_FOUND: 'notFound',
  INVALID_TODO: 'invalidTodo',
};

function App() {
  const { t, i18n } = useTranslation();
  const dispatch = useDispatch();
  const todos = useSelector((state) => state.todos);
  const [section, setSection] = useState('todos');
  const [title, setTitle] = useState('');
  const [editing, setEditing] = useState(null);
  const [titleError, setTitleError] = useState(null);

  useEffect(() => {
    dispatch(loadTodos({ paginated: todos.paginated, page: todos.page, size: todos.pageSize }));
  }, [dispatch, todos.paginated, todos.page, todos.pageSize]);

  const submitTodo = (event) => {
    event.preventDefault();
    const cleanTitle = title.trim();
    const validationError = validateTodoTitle(cleanTitle, todos.items, editing?.id ?? null);
    if (validationError) {
      setTitleError(validationError);
      return;
    }
    setTitleError(null);
    if (editing) {
      dispatch(updateTodo({ ...editing, title: cleanTitle }));
      setEditing(null);
    } else {
      dispatch(createTodo({ title: cleanTitle, completed: false }));
    }
    setTitle('');
    setTitleError(null);
  };

  const startEditing = (todo) => {
    setEditing(todo);
    setTitle(todo.title);
    setTitleError(null);
  };

  const cancelEditing = () => {
    setEditing(null);
    setTitle('');
    setTitleError(null);
  };

  const toggleCompleted = (todo) => dispatch(updateTodo({ ...todo, completed: !todo.completed }));
  const refreshBackend = () => dispatch(loadTodos({ paginated: todos.paginated, page: todos.page, size: todos.pageSize }));

  return (
    <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
      <AppBar position="static" color="inherit" elevation={0} sx={{ borderBottom: '1px solid', borderColor: 'divider' }}>
        <Toolbar sx={{ maxWidth: 1120, width: '100%', mx: 'auto' }}>
          <Typography variant="h6" fontWeight={800} color="primary" sx={{ mr: 5 }}>{t('app.title')}</Typography>
          <Button color={section === 'todos' ? 'primary' : 'inherit'} onClick={() => setSection('todos')}>{t('app.todosNavigation')}</Button>
          <Button color={section === 'contacts' ? 'primary' : 'inherit'} onClick={() => setSection('contacts')}>{t('app.contactsNavigation')}</Button>
          <Stack direction="row" spacing={0.5} sx={{ ml: 'auto' }} role="group" aria-label={t('app.changeLanguage')}>
            {['en', 'uk'].map((language) => (
              <Button
                key={language}
                size="small"
                aria-pressed={i18n.language.startsWith(language)}
                onClick={() => i18n.changeLanguage(language)}
              >
                {language.toUpperCase()}
              </Button>
            ))}
          </Stack>
        </Toolbar>
      </AppBar>

      <Container maxWidth="md" sx={{ py: { xs: 4, sm: 7 } }}>
        {section === 'todos' ? (
          <>
            <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ xs: 'flex-start', sm: 'center' }} spacing={2} sx={{ mb: 3 }}>
              <Box>
                <Typography variant="h4" fontWeight={800} gutterBottom>{t('todos.heading')}</Typography>
                <Typography color="text.secondary">{t('todos.subtitle')}</Typography>
              </Box>
              <Chip
                label={todos.source === 'backend' ? t('todos.backendConnected') : t('todos.localMode')}
                color={todos.source === 'backend' ? 'success' : 'warning'}
                variant="outlined"
              />
            </Stack>

            {todos.source === 'local' && (
              <Alert severity="info" sx={{ mb: 2 }} action={
                <Button color="inherit" size="small" startIcon={<RefreshRoundedIcon />} onClick={refreshBackend}>{t('todos.retryConnection')}</Button>
              }>
                {t('todos.backendUnavailable')}
              </Alert>
            )}

            {todos.error && (
              <Alert severity="error" onClose={() => dispatch(clearError())} sx={{ mb: 2 }}>
                {t(`todos.${errorMessages[todos.error] || 'requestFailed'}`)}
              </Alert>
            )}

            <Paper component="form" onSubmit={submitTodo} elevation={0} sx={{ p: 2, mb: 2, border: '1px solid', borderColor: 'divider' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
                <TextField
                  fullWidth size="small" label={editing ? t('todos.editLabel') : t('todos.addLabel')} value={title}
                  onChange={(event) => { setTitle(event.target.value); setTitleError(null); }} placeholder={t('todos.placeholder')}
                  error={Boolean(titleError)} helperText={titleError ? t(`todos.${titleError}`) : ' '}
                />
                <Button type="submit" variant="contained" startIcon={<AddRoundedIcon />} sx={{ minWidth: 140 }}>
                  {editing ? t('todos.saveChanges') : t('todos.addButton')}
                </Button>
                {editing && <Button onClick={cancelEditing}>{t('todos.cancel')}</Button>}
              </Stack>
            </Paper>

            <Paper elevation={0} sx={{ border: '1px solid', borderColor: 'divider', overflow: 'hidden' }}>
              <Stack direction={{ xs: 'column', sm: 'row' }} alignItems={{ xs: 'flex-start', sm: 'center' }} justifyContent="space-between" sx={{ px: 2, py: 1.5 }}>
                  <Typography fontWeight={700}>{t('todos.tasks')} <Typography component="span" color="text.secondary">({todos.totalElements})</Typography></Typography>
                <Stack direction="row" alignItems="center" spacing={1}>
                  <Typography variant="body2" color="text.secondary">{t('todos.pagination')}</Typography>
                  <Switch checked={todos.paginated} onChange={(event) => dispatch(setPaginated(event.target.checked))} size="small" />
                </Stack>
              </Stack>
              <Divider />
              {todos.status === 'loading' && todos.items.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 3 }}>{t('todos.loading')}</Typography>
              ) : todos.items.length === 0 ? (
                <Typography color="text.secondary" sx={{ p: 3 }}>{t('todos.empty')}</Typography>
              ) : (
                <List disablePadding>
                  {todos.items.map((todo, index) => (
                    <Box key={todo.id}>
                      {index > 0 && <Divider component="li" />}
                      <ListItem
                        secondaryAction={
                          <Stack direction="row" spacing={0.5}>
                            <IconButton aria-label={t('todos.editTodo', { title: todo.title })} onClick={() => startEditing(todo)} size="small"><EditOutlinedIcon /></IconButton>
                            <IconButton aria-label={t('todos.deleteTodo', { title: todo.title })} onClick={() => dispatch(deleteTodo(todo.id))} size="small" color="error"><DeleteOutlineRoundedIcon /></IconButton>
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
                    <Typography variant="body2" color="text.secondary">{t('todos.pageOf', { page: todos.page + 1, totalPages: todos.totalPages })}</Typography>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" disabled={todos.page <= 0} onClick={() => dispatch(setPage(todos.page - 1))}>{t('todos.previous')}</Button>
                      <Button size="small" disabled={todos.page + 1 >= todos.totalPages} onClick={() => dispatch(setPage(todos.page + 1))}>{t('todos.next')}</Button>
                    </Stack>
                  </Stack>
                </>
              )}
            </Paper>
          </>
        ) : (
          <Paper elevation={0} sx={{ p: { xs: 3, sm: 5 }, border: '1px solid', borderColor: 'divider' }}>
            <Typography variant="h4" fontWeight={800} gutterBottom>{t('contacts.heading')}</Typography>
            <Typography color="text.secondary" sx={{ mb: 3 }}>{t('contacts.description')}</Typography>
            <Typography sx={{ mb: 1 }}>{t('contacts.email')}</Typography>
            <Typography>{t('contacts.phone')}</Typography>
          </Paper>
        )}
      </Container>
    </Box>
  );
}

export default App;
