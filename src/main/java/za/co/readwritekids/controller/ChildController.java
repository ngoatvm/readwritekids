package za.co.readwritekids.controller;

import jakarta.validation.Valid;
import java.util.List;
import java.util.UUID;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import za.co.readwritekids.dto.ApiResponse;
import za.co.readwritekids.dto.ChildRequest;
import za.co.readwritekids.dto.ChildResponse;
import za.co.readwritekids.security.AuthenticatedCaregiver;
import za.co.readwritekids.service.ChildService;

/** Parent-controlled child profiles. */
@RestController
@RequestMapping("/api/children")
public class ChildController {

    private final ChildService children;

    public ChildController(ChildService children) {
        this.children = children;
    }

    @GetMapping
    public ApiResponse<List<ChildResponse>> list(@AuthenticationPrincipal AuthenticatedCaregiver caller) {
        return ApiResponse.ok(children.list(caller.id()));
    }

    @PostMapping
    public ResponseEntity<ApiResponse<ChildResponse>> create(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                                             @Valid @RequestBody ChildRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED).body(ApiResponse.ok(children.create(caller.id(), req)));
    }

    @GetMapping("/{id}")
    public ApiResponse<ChildResponse> get(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                          @PathVariable UUID id) {
        return ApiResponse.ok(children.get(caller.id(), id));
    }

    @PutMapping("/{id}")
    public ApiResponse<ChildResponse> update(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                             @PathVariable UUID id, @Valid @RequestBody ChildRequest req) {
        return ApiResponse.ok(children.update(caller.id(), id, req));
    }

    /** Permanently deletes the child and all of their progress. */
    @DeleteMapping("/{id}")
    public ApiResponse<Void> delete(@AuthenticationPrincipal AuthenticatedCaregiver caller, @PathVariable UUID id) {
        children.delete(caller.id(), id);
        return ApiResponse.ok();
    }
}
