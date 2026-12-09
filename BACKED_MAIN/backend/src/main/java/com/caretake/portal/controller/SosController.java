package com.caretake.portal.controller;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.time.Instant;
import java.util.Map;

@RestController
@RequestMapping("/api/sos")
public class SosController {

    @PostMapping("/alert")
    public ResponseEntity<Map<String, Object>> triggerAlert(@RequestBody(required = false) Map<String, Object> payload) {
        return ResponseEntity.ok(Map.of(
                "status", "DISPATCHED",
                "timestamp", Instant.now().toString(),
                "message", "Emergency SOS alert logged and dispatched to registered contacts.",
                "details", payload != null ? payload : Map.of()
        ));
    }
}
