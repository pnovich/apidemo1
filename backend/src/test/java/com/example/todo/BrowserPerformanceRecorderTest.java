package com.example.todo;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;

import io.micrometer.core.instrument.simple.SimpleMeterRegistry;
import org.junit.jupiter.api.Test;

class BrowserPerformanceRecorderTest {
    private final SimpleMeterRegistry registry = new SimpleMeterRegistry();

    @Test
    void recordsKnownMeasurementsWithUnits() {
        var recorder = new BrowserPerformanceRecorder(registry, true);
        recorder.record(new BrowserPerformanceRecorder.Measurement("webvitals.CLS", 0.1));
        recorder.record(new BrowserPerformanceRecorder.Measurement("api.duration", 42));
        assertThat(registry.get("frontend.performance").tag("measurement", "webvitals.CLS")
                .tag("unit", "score").summary().count()).isEqualTo(1);
        assertThat(registry.get("frontend.performance").tag("measurement", "api.duration")
                .tag("unit", "ms").summary().totalAmount()).isEqualTo(42);
    }

    @Test
    void rejectsDisabledAndInvalidMeasurements() {
        var disabled = new BrowserPerformanceRecorder(registry, false);
        var enabled = new BrowserPerformanceRecorder(registry, true);
        assertThatThrownBy(() -> disabled.record(new BrowserPerformanceRecorder.Measurement("api.duration", 1)))
                .isInstanceOf(TodoException.class);
        assertThatThrownBy(() -> enabled.record(new BrowserPerformanceRecorder.Measurement("unknown", 1)))
                .isInstanceOf(TodoException.class);
        assertThatThrownBy(() -> enabled.record(new BrowserPerformanceRecorder.Measurement("api.duration", Double.NaN)))
                .isInstanceOf(TodoException.class);
        assertThat(registry.getMeters()).isEmpty();
    }
}
