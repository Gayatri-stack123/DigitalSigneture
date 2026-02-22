package com.docsign.service;

import com.docsign.entity.Document;
import com.docsign.entity.User;
import com.docsign.repository.DocumentRepository;
import com.docsign.repository.SignatureRepository;
import com.docsign.entity.Signature;
import com.lowagie.text.pdf.PdfContentByte;
import com.lowagie.text.pdf.PdfReader;
import com.lowagie.text.pdf.PdfStamper;
import com.lowagie.text.Rectangle;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.web.multipart.MultipartFile;

import java.io.FileOutputStream;
import java.io.IOException;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.util.List;
import java.util.UUID;

@Service
@RequiredArgsConstructor
public class DocumentService {

    private final DocumentRepository documentRepository;
    private final SignatureRepository signatureRepository;
    private final String uploadDir = "uploads/";

    public Document uploadDocument(MultipartFile file, User owner) throws IOException {
        Path root = Paths.get(uploadDir);
        if (!Files.exists(root)) {
            Files.createDirectories(root);
        }

        String fileName = UUID.randomUUID().toString() + "_" + file.getOriginalFilename();
        Path targetPath = root.resolve(fileName);
        Files.copy(file.getInputStream(), targetPath);

        Document document = Document.builder()
                .fileName(file.getOriginalFilename())
                .fileType(file.getContentType())
                .size(file.getSize())
                .filePath(targetPath.toString())
                .owner(owner)
                .build();

        return documentRepository.save(document);
    }

    public List<Document> getUserDocuments(User owner) {
        return documentRepository.findByOwner(owner);
    }

    public Document getDocumentById(String id) {
        return documentRepository.findById(id).orElse(null);
    }

    public Path finalizeDocument(String documentId) throws IOException {
        Document doc = documentRepository.findById(documentId).orElseThrow();
        List<Signature> signatures = signatureRepository.findByDocument_Id(documentId);

        String finalFileName = "signed_" + UUID.randomUUID().toString() + ".pdf";
        Path finalPath = Paths.get(uploadDir, finalFileName);

        PdfReader reader = new PdfReader(doc.getFilePath());
        PdfStamper stamper = new PdfStamper(reader, new FileOutputStream(finalPath.toFile()));

        for (Signature sig : signatures) {
            int pageNum = sig.getPageNumber();
            PdfContentByte over = stamper.getOverContent(pageNum);
            Rectangle pageSize = reader.getPageSize(pageNum);

            float x = (float) (sig.getX() / 100.0 * pageSize.getWidth());
            float y = (float) ((100.0 - sig.getY()) / 100.0 * pageSize.getHeight());

            // Draw a "Signed" indicator
            over.beginText();
            over.setFontAndSize(com.lowagie.text.pdf.BaseFont.createFont(), 12);
            over.setColorFill(java.awt.Color.BLUE);
            over.showTextAligned(PdfContentByte.ALIGN_CENTER, "DIGITALLY SIGNED", x, y, 0);
            over.endText();
            
            // Draw a box around it
            over.setColorStroke(java.awt.Color.BLUE);
            over.rectangle(x - 50, y - 10, 100, 20);
            over.stroke();
        }

        stamper.close();
        reader.close();

        return finalPath;
    }
}
