package com.example.todo;

import java.util.List;
import jakarta.validation.Valid;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/todos")
@CrossOrigin(origins = "http://localhost:5173")
public class TodoController {
    private final TodoRepository repository;
    private final BrowserPerformanceRecorder performanceRecorder;

    public TodoController(TodoRepository repository, BrowserPerformanceRecorder performanceRecorder) {
        this.repository = repository;
        this.performanceRecorder = performanceRecorder;
    }

    @PostMapping("/performance")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void recordPerformance(@RequestBody BrowserPerformanceRecorder.Measurement measurement) {
        performanceRecorder.record(measurement);
    }

    @GetMapping
    public List<Todo> findAll() {
        return repository.findAll();
    }

    @GetMapping("/page")
    public Page<Todo> findPage(@RequestParam(defaultValue = "0") int page,
                               @RequestParam(defaultValue = "10") int size) {
        if (page < 0 || size < 1 || size > 100) {
            throw new TodoException(HttpStatus.BAD_REQUEST, "INVALID_PAGE");
        }
        return repository.findAll(PageRequest.of(page, size));
    }

    @PostMapping
    @ResponseStatus(HttpStatus.CREATED)
    public Todo create(@Valid @RequestBody TodoRequest request) {
        String title = requireTitle(request.title());
        requireUniqueTitle(title, null);
        return repository.save(new Todo(title, request.completed()));
    }

    @PutMapping("/{id}")
    public Todo update(@PathVariable Long id, @Valid @RequestBody TodoRequest request) {
        Todo todo = repository.findById(id)
                .orElseThrow(() -> new TodoException(HttpStatus.NOT_FOUND, "TODO_NOT_FOUND"));
        String title = requireTitle(request.title());
        requireUniqueTitle(title, id);
        todo.update(title, request.completed());
        return repository.save(todo);
    }

    @DeleteMapping("/{id}")
    @ResponseStatus(HttpStatus.NO_CONTENT)
    public void delete(@PathVariable Long id) {
        if (!repository.existsById(id)) {
            throw new TodoException(HttpStatus.NOT_FOUND, "TODO_NOT_FOUND");
        }
        repository.deleteById(id);
    }

    private String requireTitle(String title) {
        return title.trim();
    }

    private void requireUniqueTitle(String title, Long currentId) {
        boolean duplicate = currentId == null
                ? repository.existsByTitleIgnoreCase(title)
                : repository.existsByTitleIgnoreCaseAndIdNot(title, currentId);
        if (duplicate) {
            throw new TodoException(HttpStatus.CONFLICT, "TODO_TITLE_DUPLICATE");
        }
    }
}
