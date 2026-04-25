package com.linkedin.linkedin_commenter_sb.app;

import lombok.Data;

@Data
public class CommentRequest {
    private String authorName;
    private String postContent;
    private String tone;
}
