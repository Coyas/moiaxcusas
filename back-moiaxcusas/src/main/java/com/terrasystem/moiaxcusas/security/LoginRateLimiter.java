package com.terrasystem.moiaxcusas.security;

import com.terrasystem.moiaxcusas.exception.TooManyRequestsException;
import org.springframework.stereotype.Component;

import java.time.Duration;
import java.time.Instant;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;

/**
 * In-memory fixed-window rate limiter for the login endpoint.
 * Single-instance only — would need a shared store (e.g. Redis) behind a load balancer.
 */
@Component
public class LoginRateLimiter {

    private static final int MAX_ATTEMPTS = 5;
    private static final Duration WINDOW = Duration.ofMinutes(1);

    private static class Bucket {
        final AtomicInteger count = new AtomicInteger(0);
        volatile Instant windowStart = Instant.now();
    }

    private final ConcurrentHashMap<String, Bucket> buckets = new ConcurrentHashMap<>();

    public void checkAllowed(String key) {
        Bucket bucket = buckets.computeIfAbsent(key, k -> new Bucket());
        synchronized (bucket) {
            if (Duration.between(bucket.windowStart, Instant.now()).compareTo(WINDOW) > 0) {
                bucket.windowStart = Instant.now();
                bucket.count.set(0);
            }
            if (bucket.count.incrementAndGet() > MAX_ATTEMPTS) {
                throw new TooManyRequestsException("Demasiadas tentativas de login. Tenta novamente dentro de 1 minuto.");
            }
        }
    }

    public void reset(String key) {
        buckets.remove(key);
    }
}
