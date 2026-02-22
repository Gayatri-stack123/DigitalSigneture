package com.docsign.entity;

import lombok.*;
import org.springframework.data.annotation.Id;
import org.springframework.data.mongodb.core.mapping.DBRef;
import org.springframework.data.mongodb.core.mapping.Document;

@Document(collection = "signatures")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Signature {

    @Id
    private String id;

    @DBRef
    private com.docsign.entity.Document document;

    @DBRef
    private User signer;

    @com.fasterxml.jackson.annotation.JsonProperty("x")
    @com.fasterxml.jackson.annotation.JsonAlias({"xCoordinate", "xcoordinate"})
    private Double x;
    
    @com.fasterxml.jackson.annotation.JsonProperty("y")
    @com.fasterxml.jackson.annotation.JsonAlias({"yCoordinate", "ycoordinate"})
    private Double y;
    
    private Integer pageNumber;

    @Builder.Default
    private SignatureStatus status = SignatureStatus.SIGNED;

    public enum SignatureStatus {
        PENDING, SIGNED, REJECTED
    }
}
