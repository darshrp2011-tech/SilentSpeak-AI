package com.silentspeek.service;

import com.silentspeek.model.Feedback;
import com.silentspeek.model.User;
import com.silentspeek.repository.FeedbackRepository;
import com.silentspeek.repository.UserRepository;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class FeedbackService {

    private final FeedbackRepository feedbackRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;

    public FeedbackService(FeedbackRepository feedbackRepository, UserRepository userRepository, EmailService emailService) {
        this.feedbackRepository = feedbackRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
    }

    public Feedback submitFeedback(String username, String message, Integer rating) {
        return submitFeedback(username, message, rating, null);
    }

    public Feedback submitFeedback(String username, String message, Integer rating, String senderEmail) {
        User user = null;
        if (username != null) {
            user = userRepository.findByUsername(username).orElse(null);
        }

        Feedback feedback = new Feedback(user, message, rating);
        Feedback saved = feedbackRepository.save(feedback);

        // Dispatch email to darshrp2011@gmail.com
        String userEmail = (senderEmail != null && !senderEmail.isBlank()) ? senderEmail : (user != null ? user.getEmail() : null);
        emailService.sendFeedbackEmail(username, userEmail, rating, message);

        return saved;
    }

    public List<Feedback> getAllFeedback() {
        return feedbackRepository.findAllByOrderByCreatedAtDesc();
    }

    public Double getAverageRating() {
        Double avg = feedbackRepository.getAverageRating();
        return avg != null ? avg : 0.0;
    }

    public long getFeedbackCount() {
        return feedbackRepository.count();
    }
}
