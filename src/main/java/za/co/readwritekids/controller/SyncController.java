package za.co.readwritekids.controller;

import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import za.co.readwritekids.dto.ApiResponse;
import za.co.readwritekids.dto.ProgressResponse;
import za.co.readwritekids.dto.SyncRequest;
import za.co.readwritekids.dto.SyncResponse;
import za.co.readwritekids.security.AuthenticatedCaregiver;
import za.co.readwritekids.service.SyncService;

/** Progress sync from the apps and the progress view for caregivers. */
@RestController
@RequestMapping("/api/children/{childId}")
public class SyncController {

    private final SyncService sync;

    public SyncController(SyncService sync) {
        this.sync = sync;
    }

    @PostMapping("/sync")
    public ApiResponse<SyncResponse> sync(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                          @PathVariable UUID childId, @Valid @RequestBody SyncRequest req) {
        return ApiResponse.ok(sync.sync(caller.id(), childId, req));
    }

    @GetMapping("/progress")
    public ApiResponse<ProgressResponse> progress(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                                  @PathVariable UUID childId) {
        return ApiResponse.ok(sync.progress(caller.id(), childId));
    }
}
