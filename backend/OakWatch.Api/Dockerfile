# ── Stage 1: Build ────────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/sdk:8.0 AS build
WORKDIR /src

COPY OakWatch.Api.csproj ./
RUN dotnet restore

COPY . .
RUN dotnet publish -c Release -o /app/publish --no-restore

# ── Stage 2: Runtime ──────────────────────────────────────────────────────────
FROM mcr.microsoft.com/dotnet/aspnet:8.0 AS runtime
WORKDIR /app

# Create log directory
RUN mkdir -p /app/logs

COPY --from=build /app/publish .

# ── 🔴 TODO — Set these as environment variables in ECS Task Definition ────────
# Do NOT hardcode secrets here. Use AWS Secrets Manager + ECS secret injection.
# ENV ConnectionStrings__DefaultConnection = (from Secrets Manager)
# ENV Jwt__Secret                           = (from Secrets Manager)
# ────────────────────────────────────────────────────────────────────────────────

EXPOSE 8080
ENV ASPNETCORE_URLS=http://+:8080

HEALTHCHECK --interval=30s --timeout=5s --retries=3 \
  CMD curl -f http://localhost:8080/health || exit 1

ENTRYPOINT ["dotnet", "OakWatch.Api.dll"]
