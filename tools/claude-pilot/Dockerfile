FROM node:22-bookworm-slim
WORKDIR /app
COPY agent.mjs ./
USER node
EXPOSE 8080
ENTRYPOINT ["node", "/app/agent.mjs"]
