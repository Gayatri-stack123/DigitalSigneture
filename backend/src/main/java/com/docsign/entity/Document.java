package com.docsign.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import java.time.LocalDateTime;

@org.springframework.data.mongodb.core.mapping.Document(collection = "documents")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Document {

    @Id
    private String id;

    private String fileName;

    private String fileType;

    private Long size;

    private String filePath;

    @DBRef
    private User owner;

    @Builder.Default
    private LocalDateTime uploadDate = LocalDateTime.now();
}
