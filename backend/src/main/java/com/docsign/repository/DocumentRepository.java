package com.docsign.repository;

import com.docsign.entity.Document;
import com.docsign.entity.User;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface DocumentRepository extends MongoRepository<Document, String> {
    List<Document> findByOwner(User owner);
}
