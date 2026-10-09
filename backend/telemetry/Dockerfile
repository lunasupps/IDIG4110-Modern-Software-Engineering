FROM golang:1.22-alpine AS builder

WORKDIR /app

COPY go.mod go.sum* ./
RUN go mod download || true

COPY . .
RUN go mod tidy
RUN CGO_ENABLED=0 GOOS=linux go build -o telemetry-engine main.go

FROM alpine:3.20

WORKDIR /app
COPY --from=builder /app/telemetry-engine /app/telemetry-engine

CMD ["/app/telemetry-engine"]
