package za.co.readwritekids.controller;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import za.co.readwritekids.dto.*;
import za.co.readwritekids.security.AuthenticatedCaregiver;
import za.co.readwritekids.service.AuthService;
import za.co.readwritekids.service.EmailVerificationService;
import za.co.readwritekids.service.PasswordResetService;

/** Caregiver registration, login, token refresh and account deletion. */
@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService auth;
    private final PasswordResetService passwordReset;
    private final EmailVerificationService verification;

    public AuthController(AuthService auth, PasswordResetService passwordReset,
                          EmailVerificationService verification) {
        this.auth = auth;
        this.passwordReset = passwordReset;
        this.verification = verification;
    }

    @PostMapping("/register")
    public ResponseEntity<ApiResponse<AuthResponse>> register(@Valid @RequestBody RegisterRequest req) {
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.ok(auth.register(req.email(), req.password(), req.displayName())));
    }

    @PostMapping("/login")
    public ApiResponse<AuthResponse> login(@Valid @RequestBody LoginRequest req) {
        return ApiResponse.ok(auth.login(req.email(), req.password()));
    }

    @PostMapping("/refresh")
    public ApiResponse<AuthResponse> refresh(@Valid @RequestBody RefreshRequest req) {
        return ApiResponse.ok(auth.refresh(req.refreshToken()));
    }

    @PostMapping("/logout")
    public ApiResponse<Void> logout(@Valid @RequestBody RefreshRequest req) {
        auth.logout(req.refreshToken());
        return ApiResponse.ok();
    }

    /** Always succeeds, whether or not the email has an account. */
    @PostMapping("/forgot-password")
    public ApiResponse<Void> forgotPassword(@Valid @RequestBody ForgotPasswordRequest req) {
        passwordReset.requestReset(req.email());
        return ApiResponse.ok();
    }

    /** Uses the emailed link's token to set a new password and sign out everywhere. */
    @PostMapping("/reset-password")
    public ApiResponse<Void> resetPassword(@Valid @RequestBody ResetPasswordRequest req) {
        passwordReset.reset(req.token(), req.newPassword());
        return ApiResponse.ok();
    }

    /** Confirms the email address from the emailed link. No sign-in needed. */
    @PostMapping("/verify-email")
    public ApiResponse<Void> verifyEmail(@Valid @RequestBody VerifyEmailRequest req) {
        verification.verify(req.token());
        return ApiResponse.ok();
    }

    /** Sends a new confirmation link. Does nothing if already confirmed or sent in the last 2 minutes. */
    @PostMapping("/resend-verification")
    public ApiResponse<Void> resendVerification(@AuthenticationPrincipal AuthenticatedCaregiver caller) {
        verification.resend(caller.id());
        return ApiResponse.ok();
    }

    @GetMapping("/me")
    public ApiResponse<CaregiverResponse> me(@AuthenticationPrincipal AuthenticatedCaregiver caller) {
        return ApiResponse.ok(auth.me(caller.id()));
    }

    /** Permanently deletes the account and all children's data. POST, not DELETE, so proxies keep the body. */
    @PostMapping("/delete-account")
    public ApiResponse<Void> deleteAccount(@AuthenticationPrincipal AuthenticatedCaregiver caller,
                                           @Valid @RequestBody DeleteAccountRequest req) {
        auth.deleteAccount(caller.id(), req.password());
        return ApiResponse.ok();
    }
}
