package com.example.todo;

import io.micrometer.core.instrument.MeterRegistry;
import java.util.Set;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Component;

@Component
public class BrowserPerformanceRecorder {
    private static final Set<String> MEASUREMENTS = Set.of(
            "webvitals.CLS", "webvitals.FCP", "webvitals.INP", "webvitals.LCP", "webvitals.TTFB", "api.duration");
    private final MeterRegistry registry;
    private final boolean enabled;

    public record Measurement(String name, double value) {}

    public BrowserPerformanceRecorder(MeterRegistry registry, @Value("${app.telemetry.browser.enabled:false}") boolean enabled) {
        this.registry = registry;
        this.enabled = enabled;
    }

    public void record(Measurement measurement) {
        if (!enabled) throw new TodoException(HttpStatus.NOT_FOUND, "TELEMETRY_DISABLED");
        if (measurement == null || measurement.name() == null || !MEASUREMENTS.contains(measurement.name())
                || !Double.isFinite(measurement.value()) || measurement.value() < 0) {
            throw new TodoException(HttpStatus.BAD_REQUEST, "INVALID_MEASUREMENT");
        }
        String unit = measurement.name().equals("webvitals.CLS") ? "score" : "ms";
        registry.summary("frontend.performance", "measurement", measurement.name(), "unit", unit)
                .record(measurement.value());
    }
}
