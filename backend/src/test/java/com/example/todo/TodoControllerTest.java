package com.example.todo;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
class TodoControllerTest {
    @Autowired
    private MockMvc mockMvc;

    @Autowired
    private TodoRepository repository;

    @BeforeEach
    void clearTodos() {
        repository.deleteAll();
    }

    @Test
    void createsTodoWithValidTitle() throws Exception {
        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"Read book\",\"completed\":false}"))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.title").value("Read book"));
    }

    @Test
    void rejectsBlankTitle() throws Exception {
        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"   \",\"completed\":false}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsTitleLongerThanNineteenCharacters() throws Exception {
        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"12345678901234567890\",\"completed\":false}"))
                .andExpect(status().isBadRequest());
    }

    @Test
    void rejectsDuplicateTitlesIgnoringCase() throws Exception {
        repository.save(new Todo("Read book", false));

        mockMvc.perform(post("/api/todos")
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"read BOOK\",\"completed\":false}"))
                .andExpect(status().isConflict());
    }

    @Test
    void rejectsUpdatingTodoToAnotherTodosTitle() throws Exception {
        Todo existing = repository.save(new Todo("Read book", false));
        Todo edited = repository.save(new Todo("Plan day", false));

        mockMvc.perform(put("/api/todos/{id}", edited.getId())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("{\"title\":\"READ BOOK\",\"completed\":false}"))
                .andExpect(status().isConflict());

        org.junit.jupiter.api.Assertions.assertNotNull(existing.getId());
    }
}
