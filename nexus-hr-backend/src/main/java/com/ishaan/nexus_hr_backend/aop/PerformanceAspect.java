package com.ishaan.nexus_hr_backend.aop;

import lombok.extern.slf4j.Slf4j;
import org.aspectj.lang.ProceedingJoinPoint;
import org.aspectj.lang.annotation.Around;
import org.aspectj.lang.annotation.Aspect;
import org.aspectj.lang.annotation.Pointcut;
import org.springframework.stereotype.Component;

/**
 * NexusHR Performance Aspect
 *
 * Specifically monitors:
 *  - Repository (DB) calls    → WARN if > 200ms
 *  - Controller (API) calls   → WARN if > 1000ms
 *
 * Complements LoggingAspect which monitors service layer.
 */
@Slf4j
@Aspect
@Component
public class PerformanceAspect {

    // ── Pointcuts ─────────────────────────────────────────────

    @Pointcut("execution(* com.ishaan.nexus_hr_backend.repository..*(..))")
    public void repositoryMethods() {}

    @Pointcut("execution(* com.ishaan.nexus_hr_backend.controller..*(..))")
    public void controllerMethods() {}

    // ── Around: Repository / DB calls ─────────────────────────

    @Around("repositoryMethods()")
    public Object monitorRepositoryPerformance(ProceedingJoinPoint joinPoint) throws Throwable {
        String repoName   = joinPoint.getTarget().getClass().getSimpleName();
        String methodName = joinPoint.getSignature().getName();

        long start = System.currentTimeMillis();

        try {
            Object result = joinPoint.proceed();
            long elapsed  = System.currentTimeMillis() - start;

            if (elapsed > 200) {
                log.warn("⚠ SLOW DB QUERY — {}.{}() took {}ms (threshold: 200ms)",
                        repoName, methodName, elapsed);
            } else {
                log.trace("DB {}.{}() → {}ms", repoName, methodName, elapsed);
            }

            return result;

        } catch (Throwable ex) {
            long elapsed = System.currentTimeMillis() - start;
            log.error("✗ DB ERROR — {}.{}() failed after {}ms — {}",
                    repoName, methodName, elapsed, ex.getMessage());
            throw ex;
        }
    }

    // ── Around: Controller / API calls ────────────────────────

    @Around("controllerMethods()")
    public Object monitorApiPerformance(ProceedingJoinPoint joinPoint) throws Throwable {
        String controllerName = joinPoint.getTarget().getClass().getSimpleName();
        String methodName     = joinPoint.getSignature().getName();

        long start = System.currentTimeMillis();

        try {
            Object result = joinPoint.proceed();
            long elapsed  = System.currentTimeMillis() - start;

            if (elapsed > 1000) {
                log.warn("⚠ SLOW API — {}.{}() took {}ms (threshold: 1000ms)",
                        controllerName, methodName, elapsed);
            } else {
                log.debug("API {}.{}() → {}ms", controllerName, methodName, elapsed);
            }

            return result;

        } catch (Throwable ex) {
            long elapsed = System.currentTimeMillis() - start;
            log.error("✗ API ERROR — {}.{}() failed after {}ms — {}",
                    controllerName, methodName, elapsed, ex.getMessage());
            throw ex;
        }
    }
}