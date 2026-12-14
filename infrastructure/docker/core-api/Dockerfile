# Gaza Action Core API — Production Dockerfile
# Multi-stage build for minimal attack surface

# ==========================================
# STAGE 1: Builder
# ==========================================
FROM golang:1.22-alpine AS builder

# Install build dependencies
RUN apk add --no-cache \
    git \
    make \
    gcc \
    musl-dev \
    ca-certificates

# Set working directory
WORKDIR /app

# Copy go mod files first (for caching)
COPY apps/core-api/go.mod apps/core-api/go.sum ./

# Download dependencies
RUN go mod download

# Copy source code
COPY apps/core-api/ ./

# Build with security flags
RUN CGO_ENABLED=1 GOOS=linux GOARCH=amd64 go build \
    -ldflags="-s -w -extldflags=-static" \
    -tags=netgo,osusergo \
    -trimpath \
    -o /app/gaza-action-core-api \
    ./cmd/server

# ==========================================
# STAGE 2: Runtime (distroless)
# ==========================================
FROM gcr.io/distroless/static-debian12:nonroot AS runtime

# Copy binary from builder
COPY --from=builder /app/gaza-action-core-api /usr/local/bin/gaza-action-core-api

# Copy secrets directory structure (empty, mounted at runtime)
# COPY --from=builder /app/secrets /secrets

# Non-root user (distroless nonroot = UID 65532)
USER nonroot:nonroot

# Expose ports
EXPOSE 8081 9090

# Health check
HEALTHCHECK --interval=30s --timeout=5s --start-period=10s --retries=3 \
    CMD ["/usr/local/bin/gaza-action-core-api", "health"]

# Entry point
ENTRYPOINT ["/usr/local/bin/gaza-action-core-api"]
CMD ["serve"]