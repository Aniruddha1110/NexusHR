package com.ishaan.nexus_hr_backend.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.JoinPoint;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Before;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;

/**
 * NexusHR Security Aspect
 *
 * Logs all authentication and admin action events:
 *  - Any call to AuthService methods         → INFO
 *  - Any call to AdminController methods     → INFO (audit trail)
 *  - Any call to admin user management       → WARN (sensitive action)
 */
@Slf4j
@Aspect
@Component
public class SecurityAspect {

    // ── Pointcuts ─────────────────────────────────────────────

    @Pointcut("execution(* com.ishaan.nexus_hr_backend.service.AuthService.*(..))")
    public void authServiceMethods() {}

    @Pointcut("execution(* com.ishaan.nexus_hr_backend.controller.AdminController.*(..))")
    public void adminControllerMethods() {}

    @Pointcut("execution(* com.ishaan.nexus_hr_backend.controller.UserController.deleteUser(..))" +
            " || execution(* com.ishaan.nexus_hr_backend.controller.UserController.resetPassword(..))")
    public void sensitiveUserActions() {}

    // ── Advice ────────────────────────────────────────────────

    /** Log all auth service calls */
    @Before("authServiceMethods()")
    public void logAuthEvent(JoinPoint joinPoint) {
        log.info("[SECURITY] Auth method invoked: {}",
                joinPoint.getSignature().getName());
    }

    /** Log all admin controller actions — creates an audit trail */
    @Before("adminControllerMethods()")
    public void logAdminAction(JoinPoint joinPoint) {
        log.info("[AUDIT] Admin action: {} in {}",
                joinPoint.getSignature().getName(),
                joinPoint.getTarget().getClass().getSimpleName());
    }

    /** Extra warning for sensitive user management actions */
    @Before("sensitiveUserActions()")
    public void logSensitiveAction(JoinPoint joinPoint) {
        Object[] args = joinPoint.getArgs();
        log.warn("[SENSITIVE] Admin performing: {} with args: {}",
                joinPoint.getSignature().getName(),
                args.length > 0 ? args[0] : "none");
    }
}