package com.example.todo;

import java.util.List;
import org.springframework.boot.CommandLineRunner;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class TodoDataInitializer {
    @Bean
    CommandLineRunner seedTodos(TodoRepository repository) {
        return args -> {
            if (repository.count() == 0) {
                repository.saveAll(List.of(
                        new Todo("Buy groceries", false),
                        new Todo("Read Spring Boot guide", true),
                        new Todo("Plan the week", false)
                ));
            }
        };
    }
}
