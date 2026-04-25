package com.linkedin.linkedin_commenter_sb.app;


import lombok.AllArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/linkedin")
@AllArgsConstructor
@CrossOrigin(origins = "*")
public class CommentGeneratorController {

    private final CommentGeneratorService commentGeneratorService;

    @PostMapping("/comment")
    public ResponseEntity<String> generateComment(@RequestBody CommentRequest commentRequest) {
        String response = commentGeneratorService.generateCommentReply(commentRequest);
        return ResponseEntity.ok(response);
    }
}
