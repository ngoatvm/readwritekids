package za.co.readwritekids.controller;

import com.fasterxml.jackson.databind.JsonNode;
import java.time.Duration;
import org.springframework.http.CacheControl;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.context.request.WebRequest;
import za.co.readwritekids.dto.ApiResponse;
import za.co.readwritekids.service.CurriculumService;

/** The versioned curriculum and skill map. Public and cacheable. */
@RestController
@RequestMapping("/api/curriculum")
public class CurriculumController {

    private final CurriculumService curriculum;

    public CurriculumController(CurriculumService curriculum) {
        this.curriculum = curriculum;
    }

    @GetMapping
    public ResponseEntity<ApiResponse<JsonNode>> get(WebRequest request) {
        String etag = "\"" + curriculum.version() + "\"";
        if (request.checkNotModified(etag)) {
            return null; // 304 written by checkNotModified
        }
        return ResponseEntity.ok()
                .eTag(etag)
                .cacheControl(CacheControl.maxAge(Duration.ofHours(1)).cachePublic())
                .body(ApiResponse.ok(curriculum.map()));
    }
}
