package com.silentspeek.controller;

import com.silentspeek.model.PredictionHistory;
import com.silentspeek.service.HistoryService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.web.bind.annotation.*;

import java.util.HashMap;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/history")
public class HistoryController {

    private final HistoryService historyService;

    public HistoryController(HistoryService historyService) {
        this.historyService = historyService;
    }

    @PostMapping("/predict")
    public ResponseEntity<?> recordUserPrediction(@RequestBody Map<String, Object> request) {
        try {
            String username = null;
            Object principal = SecurityContextHolder.getContext().getAuthentication() != null 
                    ? SecurityContextHolder.getContext().getAuthentication().getPrincipal() : null;
            if (principal instanceof String && !"anonymousUser".equals(principal)) {
                username = (String) principal;
            }

            String gestureName = (String) request.get("gestureName");
            Double confidence = Double.parseDouble(request.get("confidence").toString());

            PredictionHistory saved = historyService.savePrediction(username, gestureName, confidence);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @PostMapping("/guest-predict")
    public ResponseEntity<?> recordGuestPrediction(@RequestBody Map<String, Object> request) {
        try {
            String gestureName = (String) request.get("gestureName");
            Double confidence = Double.parseDouble(request.get("confidence").toString());

            PredictionHistory saved = historyService.savePrediction(null, gestureName, confidence);
            return ResponseEntity.ok(saved);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping
    public ResponseEntity<?> getUserHistory() {
        try {
            Object principal = SecurityContextHolder.getContext().getAuthentication() != null 
                    ? SecurityContextHolder.getContext().getAuthentication().getPrincipal() : null;
            if (principal == null || "anonymousUser".equals(principal)) {
                return ResponseEntity.badRequest().body(Map.of("error", "User not authenticated"));
            }
            String username = (String) principal;
            List<PredictionHistory> history = historyService.getUserHistory(username);
            return ResponseEntity.ok(history);
        } catch (Exception e) {
            Map<String, String> error = new HashMap<>();
            error.put("error", e.getMessage());
            return ResponseEntity.badRequest().body(error);
        }
    }

    @GetMapping("/all")
    @PreAuthorize("hasRole('ADMIN')")
    public ResponseEntity<List<PredictionHistory>> getAllHistory() {
        return ResponseEntity.ok(historyService.getAllHistory());
    }
}
