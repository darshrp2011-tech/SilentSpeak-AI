package com.silentspeek.service;

import com.silentspeek.model.Gesture;
import com.silentspeek.model.PredictionHistory;
import com.silentspeek.model.User;
import com.silentspeek.repository.GestureRepository;
import com.silentspeek.repository.HistoryRepository;
import com.silentspeek.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class HistoryService {

    private final HistoryRepository historyRepository;
    private final UserRepository userRepository;
    private final GestureRepository gestureRepository;

    public HistoryService(HistoryRepository historyRepository, UserRepository userRepository, GestureRepository gestureRepository) {
        this.historyRepository = historyRepository;
        this.userRepository = userRepository;
        this.gestureRepository = gestureRepository;
    }

    public PredictionHistory savePrediction(String username, String gestureName, Double confidence) {
        User user = null;
        if (username != null) {
            user = userRepository.findByUsername(username).orElse(null);
        }

        Gesture gesture = gestureRepository.findByName(gestureName)
                .orElseGet(() -> {
                    // Create gesture if not present
                    Gesture newGesture = new Gesture(gestureName, "Auto-generated gesture from prediction", gestureName);
                    return gestureRepository.save(newGesture);
                });

        PredictionHistory history = new PredictionHistory(user, gesture, confidence);
        return historyRepository.save(history);
    }

    public List<PredictionHistory> getUserHistory(String username) {
        User user = userRepository.findByUsername(username)
                .orElseThrow(() -> new RuntimeException("User not found"));
        return historyRepository.findByUserIdOrderByTimestampDesc(user.getId());
    }

    public List<PredictionHistory> getAllHistory() {
        return historyRepository.findAllByOrderByTimestampDesc();
    }

    public long getPredictionCount() {
        return historyRepository.count();
    }

    public Double getAverageConfidence() {
        Double avg = historyRepository.getAverageConfidence();
        return avg != null ? avg : 0.0;
    }
}
