package com.example.todo;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.header;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.autoconfigure.actuate.observability.AutoConfigureObservability;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;

@SpringBootTest
@AutoConfigureMockMvc
@AutoConfigureObservability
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
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_TODO"))
                .andExpect(jsonPath("$.requestId").isNotEmpty())
                .andExpect(header().exists("X-Request-ID"))
                .andExpect(header().exists("X-Trace-ID"));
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
                .andExpect(status().isConflict())
                .andExpect(jsonPath("$.code").value("TODO_TITLE_DUPLICATE"));
    }

    @Test
    void reportsMissingTodo() throws Exception {
        mockMvc.perform(delete("/api/todos/{id}", 999999))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TODO_NOT_FOUND"));
    }

    @Test
    void reportsInvalidPageAndMalformedJson() throws Exception {
        mockMvc.perform(get("/api/todos/page").param("page", "-1"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_PAGE"));
        mockMvc.perform(post("/api/todos").contentType(MediaType.APPLICATION_JSON).content("{"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.code").value("INVALID_REQUEST"));
    }

    @Test
    void exposesLocalMetrics() throws Exception {
        mockMvc.perform(get("/actuator/metrics"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.names").isArray());
        mockMvc.perform(get("/actuator/prometheus"))
                .andExpect(status().isOk());
    }

    @Test
    void browserTelemetryIsDisabledByDefault() throws Exception {
        mockMvc.perform(post("/api/todos/performance").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"name\":\"api.duration\",\"value\":42}"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.code").value("TELEMETRY_DISABLED"));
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
