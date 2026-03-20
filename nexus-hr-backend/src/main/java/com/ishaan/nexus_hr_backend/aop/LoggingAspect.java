package com.ishaan.nexus_hr_backend.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.*;
import org.springframework.stereotype.Component;

import java.util.Arrays;

/**
 * NexusHR Logging Aspect
 *
 * Intercepts all service and controller method calls and automatically logs:
 *  - Method entry with arguments          → DEBUG
 *  - Method exit with return value        → DEBUG
 *  - Method execution time               → INFO  (if > 500ms → WARN)
 *  - Exceptions thrown                   → ERROR
 *
 * No need to add log lines manually — this aspect covers everything.
 */
@Slf4j
@Aspect
@Component
public class LoggingAspect {

    // ── Pointcuts ─────────────────────────────────────────────────────────────

    /** All methods in all service classes */
    @Pointcut("execution(* com.ishaan.nexus_hr_backend.service..*(..))")
    public void serviceMethods() {}

    /** All methods in all controller classes */
    @Pointcut("execution(* com.ishaan.nexus_hr_backend.controller..*(..))")
    public void controllerMethods() {}

    /** Combined — services + controllers */
    @Pointcut("serviceMethods() || controllerMethods()")
    public void applicationMethods() {}

    // ── Advice ────────────────────────────────────────────────────────────────

    /**
     * BEFORE — logs method entry with arguments
     * Runs before every service and controller method
     */
    @Before("applicationMethods()")
    public void logMethodEntry(JoinPoint joinPoint) {
        String className  = joinPoint.getTarget().getClass().getSimpleName();
        String methodName = joinPoint.getSignature().getName();
        Object[] args     = joinPoint.getArgs();

        if (args.length == 0) {
            log.debug("→ {}.{}()", className, methodName);
        } else {
            log.debug("→ {}.{}() called with args: {}",
                    className, methodName, sanitizeArgs(args));
        }
    }

    /**
     * AFTER RETURNING — logs successful method exit
     */
    @AfterReturning(pointcut = "applicationMethods()", returning = "result")
    public void logMethodExit(JoinPoint joinPoint, Object result) {
        String className  = joinPoint.getTarget().getClass().getSimpleName();
        String methodName = joinPoint.getSignature().getName();

        if (result == null) {
            log.debug("← {}.{}() returned void", className, methodName);
        } else {
            log.debug("← {}.{}() returned: {}", className, methodName,
                    truncate(result.toString(), 120));
        }
    }

    /**
     * AFTER THROWING — logs every exception with full context
     */
    @AfterThrowing(pointcut = "applicationMethods()", throwing = "ex")
    public void logException(JoinPoint joinPoint, Throwable ex) {
        String className  = joinPoint.getTarget().getClass().getSimpleName();
        String methodName = joinPoint.getSignature().getName();

        log.error("✗ Exception in {}.{}() — {}: {}",
                className, methodName,
                ex.getClass().getSimpleName(),
                ex.getMessage());
    }

    /**
     * AROUND — measures execution time for every service method
     * Logs INFO for normal calls, WARN if a method takes > 500ms
     */
    @Around("serviceMethods()")
    public Object measureExecutionTime(ProceedingJoinPoint joinPoint) throws Throwable {
        String className  = joinPoint.getTarget().getClass().getSimpleName();
        String methodName = joinPoint.getSignature().getName();

        long start = System.currentTimeMillis();

        try {
            Object result = joinPoint.proceed();
            long elapsed  = System.currentTimeMillis() - start;

            if (elapsed > 500) {
                log.warn("⚠ SLOW METHOD — {}.{}() took {}ms (threshold: 500ms)",
                        className, methodName, elapsed);
            } else {
                log.info("✓ {}.{}() completed in {}ms", className, methodName, elapsed);
            }

            return result;

        } catch (Throwable ex) {
            long elapsed = System.currentTimeMillis() - start;
            log.error("✗ {}.{}() failed after {}ms — {}",
                    className, methodName, elapsed, ex.getMessage());
            throw ex;
        }
    }

    // ── Helpers ───────────────────────────────────────────────────────────────

    /**
     * Sanitize args — masks passwords so they never appear in logs
     */
    private Object[] sanitizeArgs(Object[] args) {
        return Arrays.stream(args)
                .map(arg -> {
                    if (arg == null) return "null";
                    String str = arg.toString();
                    // Mask anything that looks like a password field
                    if (str.toLowerCase().contains("password")) {
                        return "[MASKED]";
                    }
                    return truncate(str, 80);
                })
                .toArray();
    }

    /**
     * Truncate long strings to keep logs readable
     */
    private String truncate(String value, int maxLength) {
        if (value == null) return "null";
        if (value.length() <= maxLength) return value;
        return value.substring(0, maxLength) + "...[truncated]";
    }
}