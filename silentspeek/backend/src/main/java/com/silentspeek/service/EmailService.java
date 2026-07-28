package com.silentspeek.service;

import org.springframework.stereotype.Service;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.net.http.HttpRequest.BodyPublishers;
import java.time.Duration;

@Service
public class EmailService {

    private static final String TARGET_EMAIL = "darshrp2011@gmail.com";
    private static final String FORMSUBMIT_URL = "https://formsubmit.co/ajax/" + TARGET_EMAIL;

    private final HttpClient httpClient;

    public EmailService() {
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    /**
     * Sends feedback notification email directly to darshrp2011@gmail.com
     */
    public void sendFeedbackEmail(String username, String senderEmail, Integer rating, String message) {
        try {
            String boundary = "----SilentSpeakBoundary" + System.currentTimeMillis();

            StringBuilder bodyBuilder = new StringBuilder();
            
            addFormField(bodyBuilder, boundary, "name", username != null ? username : "Guest User");
            addFormField(bodyBuilder, boundary, "email", senderEmail != null && !senderEmail.isBlank() ? senderEmail : "Not Provided");
            addFormField(bodyBuilder, boundary, "rating", rating + " / 5 Stars ⭐");
            addFormField(bodyBuilder, boundary, "message", message != null ? message : "No message provided");
            addFormField(bodyBuilder, boundary, "_subject", "🔔 New SilentSpeak User Feedback");
            addFormField(bodyBuilder, boundary, "_captcha", "false");
            
            bodyBuilder.append("--").append(boundary).append("--\r\n");

            HttpRequest request = HttpRequest.newBuilder()
                    .uri(URI.create(FORMSUBMIT_URL))
                    .header("Content-Type", "multipart/form-data; boundary=" + boundary)
                    .header("User-Agent", "SilentSpeak-Backend/1.0")
                    .POST(BodyPublishers.ofString(bodyBuilder.toString()))
                    .build();

            httpClient.sendAsync(request, HttpResponse.BodyHandlers.ofString())
                    .thenAccept(response -> {
                        System.out.println("Backend Email Service response code: " + response.statusCode());
                        System.out.println("Backend Email Service response body: " + response.body());
                    })
                    .exceptionally(ex -> {
                        System.err.println("Failed to send email notification from backend: " + ex.getMessage());
                        return null;
                    });

        } catch (Exception e) {
            System.err.println("Error constructing feedback email in EmailService: " + e.getMessage());
        }
    }

    private void addFormField(StringBuilder builder, String boundary, String name, String value) {
        builder.append("--").append(boundary).append("\r\n")
               .append("Content-Disposition: form-data; name=\"").append(name).append("\"\r\n\r\n")
               .append(value).append("\r\n");
    }
}
