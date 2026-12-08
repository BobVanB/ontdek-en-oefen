FROM python:3.13-alpine

WORKDIR /app
COPY site/ /app/site/
COPY server.py /app/server.py
RUN mkdir -p /data && chown 65534:65534 /data
ENV DATA_DIR=/data
VOLUME ["/data"]
EXPOSE 8000
USER 65534:65534
CMD ["python", "server.py", "--host", "0.0.0.0"]
