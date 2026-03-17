package ee.joeltek.match_me.common;

import java.util.Arrays;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.server.ResponseStatusException;
import org.springframework.web.servlet.resource.NoResourceFoundException;

import ee.joeltek.match_me.connection.ConnectionStatus;
import jakarta.servlet.http.HttpServletRequest;
import tools.jackson.databind.exc.InvalidFormatException;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResponseStatusException.class)
    public ProblemDetail handleResponseStatusException(ResponseStatusException ex) {
        ProblemDetail problem = ProblemDetail.forStatusAndDetail(ex.getStatusCode(), ex.getReason());
        problem.setTitle("Request failed");
        return problem;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidationException(MethodArgumentNotValidException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle("Validation failed");
        problem.setDetail("One or more fields are invalid.");

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );

        problem.setProperty("errors", errors);
        return problem;
    }

    @ExceptionHandler(ResourceExistsException.class)
    public ProblemDetail handleResourceExistsException(ResourceExistsException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.CONFLICT);
        problem.setTitle(ex.getClass().getSimpleName());
        problem.setDetail(ex.getMessage());

        return problem;
    }

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleResourceNotFoundException(ResourceNotFoundException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.NOT_FOUND);
        problem.setTitle(ex.getClass().getSimpleName());
        problem.setDetail(ex.getMessage());

        return problem;
    }

    @ExceptionHandler(InvalidOperationException.class)
    public ProblemDetail handleInvalidOperationException(InvalidOperationException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle(ex.getClass().getSimpleName());
        problem.setDetail(ex.getMessage());

        return problem;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail handleHttpMessageNotReadableException(HttpMessageNotReadableException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle("Malformed JSON request");
        problem.setDetail("The request body could not be parsed");

        // Handles missing JSON body
        if(ex.getMessage().contains("Required request body is missing")) {
            problem.setTitle("Request body missing");
            problem.setDetail("A request body is required");

            return problem;
        }
        
        Throwable cause = ex.getMostSpecificCause();

        // Handles invalid fields in JSON body
        if(cause instanceof InvalidFormatException ife) {
            if(ife.getTargetType().isEnum()) {
                List<String> acceptedValues = Arrays.stream(ife.getTargetType().getEnumConstants())
                    .map(Object::toString)
                    .filter(val -> !val.equals(ConnectionStatus.PENDING.toString()))
                    .toList();

                problem.setTitle("Invalid enum value");
                problem.setDetail("Invalid value '" + ife.getValue() + "'. Accepted values are: " + acceptedValues);
            }

            return problem;
        }
        

        return problem;
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ProblemDetail handleBusinessRuleException(BusinessRuleException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setTitle(ex.getClass().getSimpleName());
        problem.setDetail(ex.getMessage());

        return problem;
    }

    // Handles @Valid annotation exceptions
    @ExceptionHandler(HandlerMethodValidationException.class)
    public ProblemDetail handleMethodValidationException(HandlerMethodValidationException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.BAD_REQUEST);
        problem.setDetail("Validation failure");
        
        Map<String, Object> errors = ex.getParameterValidationResults()
            .stream()
            .flatMap(result -> result.getResolvableErrors().stream()
                .map(error -> Map.entry(
                    result.getMethodParameter().getParameterName(),
                    error.getDefaultMessage()
                )))
            .collect(Collectors.toMap(Map.Entry::getKey, Map.Entry::getValue));

        problem.setProperty("errors", errors);

        return problem;
    }

    @ExceptionHandler(UnauthorizedOperationException.class)
    ProblemDetail handleUnauthorizedOperationException(UnauthorizedOperationException ex) {
        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.FORBIDDEN);
        problem.setTitle("Forbidden");
        problem.setDetail(ex.getMessage());

        return problem;
    }

    // Handles non existent endpoints
    @ExceptionHandler(NoResourceFoundException.class)
    public ProblemDetail handleNoResourceFound(NoResourceFoundException ex, HttpServletRequest request) {

        ProblemDetail problem = ProblemDetail.forStatus(HttpStatus.NOT_FOUND);
        problem.setTitle("Endpoint not found");
        problem.setDetail("The requested endpoint does not exist");

        return problem;
    }
}