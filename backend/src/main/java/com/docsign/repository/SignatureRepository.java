package com.docsign.repository;

import com.docsign.entity.Signature;
import org.springframework.data.mongodb.repository.MongoRepository;
import java.util.List;

public interface SignatureRepository extends MongoRepository<Signature, String> {
    List<Signature> findByDocument_Id(String documentId);
}
