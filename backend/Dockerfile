FROM golang:1.27 AS build
WORKDIR /src
COPY go.mod go.sum ./
RUN go mod download
COPY cmd ./cmd
COPY internal ./internal
RUN CGO_ENABLED=0 go build -mod=readonly -trimpath -ldflags="-s -w" -o /wedding ./cmd/api

FROM gcr.io/distroless/static-debian12:nonroot
COPY --from=build /wedding /wedding
EXPOSE 8080
ENTRYPOINT ["/wedding"]
