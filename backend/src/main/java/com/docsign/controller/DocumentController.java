package com.docsign.controller;

import com.docsign.entity.Document;
import com.docsign.entity.User;
import com.docsign.repository.UserRepository;
import com.docsign.service.DocumentService;
import lombok.RequiredArgsConstructor;
import org.springframework.core.io.Resource;
import org.springframework.core.io.UrlResource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;

@RestController
@RequestMapping("/api/documents")
@RequiredArgsConstructor
public class DocumentController {

    private final DocumentService documentService;
    private final UserRepository userRepository;

    @PostMapping("/upload")
    public ResponseEntity<?> uploadDocument(
            @RequestParam("file") MultipartFile file,
            @AuthenticationPrincipal UserDetails userDetails) throws IOException {
        
        User owner = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        Document document = documentService.uploadDocument(file, owner);
        return ResponseEntity.ok(document);
    }

    @GetMapping("/my-documents")
    public ResponseEntity<List<Document>> getMyDocuments(@AuthenticationPrincipal UserDetails userDetails) {
        User owner = userRepository.findByEmail(userDetails.getUsername()).orElseThrow();
        return ResponseEntity.ok(documentService.getUserDocuments(owner));
    }

    @GetMapping("/{id}/view")
    public ResponseEntity<Resource> viewDocument(@PathVariable String id) throws IOException {
        Document document = documentService.getDocumentById(id);
        if (document == null) return ResponseEntity.notFound().build();

        Path path = Paths.get(document.getFilePath());
        Resource resource = new UrlResource(path.toUri());

        return ResponseEntity.ok()
                .contentType(MediaType.APPLICATION_PDF)
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + document.getFileName() + "\"")
                .body(resource);
    }

    @PostMapping("/{id}/finalize")
    public ResponseEntity<Resource> finalizeDocument(
            @PathVariable String id,
            @RequestBody(required = false) java.util.Map<String, Object> body) {
        try {
            System.out.println("Finalizing document: " + id);
            Path finalPath = documentService.finalizeDocument(id);
            System.out.println("Document finalized at: " + finalPath);
            Resource resource = new UrlResource(finalPath.toUri());

            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_PDF)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"signed_document.pdf\"")
                    .body(resource);
        } catch (Exception e) {
            System.err.println("Error during finalization: " + e.getMessage());
            e.printStackTrace();
            return ResponseEntity.internalServerError().build();
        }
    }
}
