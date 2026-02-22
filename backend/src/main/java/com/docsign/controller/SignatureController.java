package com.docsign.controller;

import com.docsign.entity.Signature;
import com.docsign.repository.SignatureRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/api/signatures")
@RequiredArgsConstructor
public class SignatureController {

    private final SignatureRepository signatureRepository;

    @PostMapping("/place")
    public ResponseEntity<Signature> placeSignature(@RequestBody Signature signature) {
        return ResponseEntity.ok(signatureRepository.save(signature));
    }

    @GetMapping("/document/{docId}")
    public ResponseEntity<List<Signature>> getSignaturesForDocument(@PathVariable String docId) {
        System.out.println("Fetching signatures for docId: " + docId);
        List<Signature> sigs = signatureRepository.findByDocument_Id(docId);
        System.out.println("Found " + sigs.size() + " signatures.");
        sigs.forEach(s -> System.out.println("Sig: " + s.getId() + " x=" + s.getX() + " y=" + s.getY()));
        return ResponseEntity.ok(sigs);
    }

    @PatchMapping("/{id}/status")
    public ResponseEntity<Signature> updateStatus(@PathVariable String id, @RequestParam Signature.SignatureStatus status) {
        Signature signature = signatureRepository.findById(id).orElseThrow();
        signature.setStatus(status);
        return ResponseEntity.ok(signatureRepository.save(signature));
    }
}
