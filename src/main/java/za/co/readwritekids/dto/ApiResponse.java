package za.co.readwritekids.dto;

import java.time.Instant;
import java.util.List;

/**
 * Standard response envelope, the same shape the ServiceMarket clients already parse:
 * {@code {success, data, timestamp}} for success and
 * {@code {success:false, error:{code,message,details}, timestamp}} for errors.
 */
public record ApiResponse<T>(boolean success, T data, ErrorBody error, String timestamp) {

    public record ErrorBody(String code, String message, List<FieldDetail> details) {}

    public record FieldDetail(String field, String message) {}

    public static <T> ApiResponse<T> ok(T data) {
        return new ApiResponse<>(true, data, null, Instant.now().toString());
    }

    public static ApiResponse<Void> ok() {
        return new ApiResponse<>(true, null, null, Instant.now().toString());
    }

    public static ApiResponse<Void> error(String code, String message) {
        return error(code, message, null);
    }

    public static ApiResponse<Void> error(String code, String message, List<FieldDetail> details) {
        return new ApiResponse<>(false, null, new ErrorBody(code, message, details), Instant.now().toString());
    }
}
