# PocketBase built from the official release binary (checksum-verified), no third-party image.
FROM alpine:3.20
ARG PB_VERSION=0.40.4
ARG TARGETARCH
ARG SHA_arm64=86095bf8ed9345954f0d2bf0a5fb9b57584ae60b77ebf3b6cd23a8003a3fd418
ARG SHA_amd64=9042ec818570e79c3628dadcd0a756c1496d9e1173918ec409d133c02f82e5fa
RUN apk add --no-cache ca-certificates unzip \
 && wget -q "https://github.com/pocketbase/pocketbase/releases/download/v${PB_VERSION}/pocketbase_${PB_VERSION}_linux_${TARGETARCH}.zip" -O /tmp/pb.zip \
 && if [ "$TARGETARCH" = "arm64" ]; then SHA="$SHA_arm64"; else SHA="$SHA_amd64"; fi \
 && echo "$SHA  /tmp/pb.zip" | sha256sum -c - \
 && unzip -q /tmp/pb.zip -d /pb && rm /tmp/pb.zip && apk del unzip
EXPOSE 8090
CMD ["/pb/pocketbase", "serve", "--http=0.0.0.0:8090", "--dir=/pb/pb_data", "--migrationsDir=/pb/pb_migrations"]
