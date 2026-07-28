package com.silentspeek.controller;

import com.silentspeek.model.Gesture;
import com.silentspeek.service.GestureService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/gestures")
public class GestureController {

    private final GestureService gestureService;

    public GestureController(GestureService gestureService) {
        this.gestureService = gestureService;
    }

    @GetMapping
    public ResponseEntity<List<Gesture>> getAllGestures() {
        return ResponseEntity.ok(gestureService.getAllGestures());
    }

    @PostMapping
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> addGesture(@RequestBody Gesture gesture) {
        try {
            Gesture created = gestureService.addGesture(gesture);
            return ResponseEntity.ok(created);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @DeleteMapping("/{id}")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<?> deleteGesture(@PathVariable Long id) {
        try {
            gestureService.deleteGesture(id);
            Map<String, String> response = new HashMap<>();
            response.put("message", "Gesture deleted successfully");
            return ResponseEntity.ok(response);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }
}
