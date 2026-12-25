package com.example.todo;

import org.springframework.http.HttpStatus;

public class TodoException extends RuntimeException {
    private final HttpStatus status;
    private final String code;

    public TodoException(HttpStatus status, String code) {
        super(code);
        this.status = status;
        this.code = code;
    }

    public HttpStatus status() { return status; }
    public String code() { return code; }
}
