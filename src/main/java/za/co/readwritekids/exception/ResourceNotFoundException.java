package za.co.readwritekids.exception;

import org.springframework.http.HttpStatus;

/**
 * 404. Also used when a record exists but belongs to someone else, so callers
 * cannot learn which ids exist.
 */
public class ResourceNotFoundException extends ApiException {

    public ResourceNotFoundException(String message) {
        super(HttpStatus.NOT_FOUND, "NOT_FOUND", message);
    }
}
