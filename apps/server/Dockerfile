FROM gcr.io/distroless/base-debian11

WORKDIR /app

COPY bin/main ./main

EXPOSE 3333

ENV ENV=production

CMD ["/app/main"]