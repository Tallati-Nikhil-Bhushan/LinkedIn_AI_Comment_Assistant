package com.linkedin.linkedin_commenter_sb.app;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.reactive.function.client.WebClient;
import tools.jackson.databind.JsonNode;
import tools.jackson.databind.ObjectMapper;

import java.util.Map;

@Service
public class CommentGeneratorService {

    private final WebClient webClient;

    @Value("${gemini.api.url}")
    private String geminiApiUrl;

    @Value("${gemini.api.key}")
    private String geminiApiKey;

    public CommentGeneratorService(WebClient.Builder webClientBuilder) {
        this.webClient = webClientBuilder.build();
    }

    public String generateCommentReply(CommentRequest commentRequest) {
        // Build the prompt
        String prompt = buildPrompt(commentRequest);

        // Craft a request
        Map<String, Object> requestBody = Map.of(
                "contents", new Object[] {
                        Map.of("parts", new Object[]{
                                Map.of("text", prompt)
                        })
                }
        );

        // Do request and get response
        String response = webClient.post()
                .uri(geminiApiUrl)
                .header("Content-Type","application/json")
                .header("x-goog-api-key", geminiApiKey)
                .bodyValue(requestBody)
                .retrieve()
                .bodyToMono(String.class)
                .block();

        // Extract Response and Return
        return extractResponseContent(response);
    }

    private String extractResponseContent(String response) {
        try {
            ObjectMapper mapper = new ObjectMapper();
            JsonNode rootNode = mapper.readTree(response);
            return rootNode.path("candidates")
                    .get(0)
                    .path("content")
                    .path("parts")
                    .get(0)
                    .path("text")
                    .asString();
        } catch (Exception e) {
            return "Error processing request: " + e.getMessage();
        }
    }

    private String buildPrompt(CommentRequest request) {

        String tone = (request.getTone() != null && !request.getTone().isBlank())
                ? request.getTone()
                : "professional";

        String firstName = request.getAuthorName() != null
                ? request.getAuthorName().split(" ")[0]
                : "";

        return """
        Write a short, thoughtful LinkedIn comment in a %s tone.
        
        Keep it 2-3 sentences.
        Be natural and professional.
        Add value without repeating the post.
        Avoid generic phrases like "Great post".
        Do not use hashtags.
        Do not mention AI.
        
        Author: %s
        Post: %s
        
        Comment:
        """.formatted(
                        tone,
                        firstName,
                        request.getPostContent()
                );
    }

}
