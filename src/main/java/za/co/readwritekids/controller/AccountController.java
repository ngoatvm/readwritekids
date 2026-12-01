package za.co.readwritekids.controller;

import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import za.co.readwritekids.dto.ApiResponse;
import za.co.readwritekids.dto.AccountExport;
import za.co.readwritekids.security.AuthenticatedCaregiver;
import za.co.readwritekids.service.AccountExportService;

/** Caregiver's own account data. */
@RestController
@RequestMapping("/api/account")
public class AccountController {

    private final AccountExportService exports;

    public AccountController(AccountExportService exports) {
        this.exports = exports;
    }

    /** A copy of everything stored for this account. Sent as a download and never cached. */
    @GetMapping("/export")
    public ResponseEntity<ApiResponse<AccountExport>> export(@AuthenticationPrincipal AuthenticatedCaregiver caller) {
        return ResponseEntity.ok()
                .header(HttpHeaders.CACHE_CONTROL, "no-store")
                .header(HttpHeaders.CONTENT_DISPOSITION, "attachment; filename=\"readwrite-kids-data.json\"")
                .body(ApiResponse.ok(exports.export(caller.id())));
    }
}
