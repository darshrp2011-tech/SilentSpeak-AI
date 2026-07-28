package com.silentspeek.controller;

import com.silentspeek.service.FeedbackService;
import com.silentspeek.service.GestureService;
import com.silentspeek.service.HistoryService;
import com.silentspeek.service.UserService;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.HashMap;
import java.util.Map;

@RestController
@RequestMapping("/api/admin")
public class AdminController {

    private final UserService userService;
    private final GestureService gestureService;
    private final HistoryService historyService;
    private final FeedbackService feedbackService;

    public AdminController(UserService userService, GestureService gestureService,
                           HistoryService historyService, FeedbackService feedbackService) {
        this.userService = userService;
        this.gestureService = gestureService;
        this.historyService = historyService;
        this.feedbackService = feedbackService;
    }

    @GetMapping("/stats")
    public ResponseEntity<?> getStats() {
        Map<String, Object> stats = new HashMap<>();
        stats.put("totalUsers", userService.getTotalUsersCount());
        stats.put("totalGestures", gestureService.getGestureCount());
        stats.put("totalPredictions", historyService.getPredictionCount());
        stats.put("totalFeedback", feedbackService.getFeedbackCount());
        stats.put("averageConfidence", historyService.getAverageConfidence());
        stats.put("averageRating", feedbackService.getAverageRating());
        
        return ResponseEntity.ok(stats);
    }
}
