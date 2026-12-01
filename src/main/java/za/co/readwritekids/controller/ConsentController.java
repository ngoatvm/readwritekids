package za.co.readwritekids.controller;

import jakarta.validation.Valid;
import java.util.UUID;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import za.co.readwritekids.dto.ApiResponse;
import za.co.readwritekids.dto.ConsentRequest;
import za.co.readwritekids.dto.ConsentResponse;
import za.co.readwritekids.dto.ConsentStatusResponse;
import za.co.readwritekids.security.AuthenticatedCaregiver;
import za.co.readwritekids.service.ConsentService;

@RestController
@RequestMapping("/api/consents")
public class ConsentController {

    private final ConsentService consents;

    public ConsentController(ConsentService consents) {
        this.consents = consents;
    }

    @GetMapping
    public ApiResponse<ConsentStatusResponse> status(@AuthenticationPrincipal AuthenticatedCaregiver caller) {
        return ApiResponse.ok(consents.status(caller.id()));
    }

    @PostMapping
    public ApiResponse<ConsentResponse> accept(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                               @Valid @RequestBody ConsentRequest req) {
        return ApiResponse.ok(consents.accept(caller.id(), req.type(), req.version()));
    }

    @PostMapping("/{id}/revoke")
    public ApiResponse<ConsentResponse> revoke(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                               @PathVariable UUID id) {
        return ApiResponse.ok(consents.revoke(caller.id(), id));
    }
}
