namespace OakWatch.Api.Models;

// ── WatchItem — one monitored directory or workflow ───────────────────────────
public class WatchItem
{
    public int    Id          { get; set; }
    public string Name        { get; set; } = string.Empty;  // Display name shown on tile
    public string Path        { get; set; } = string.Empty;  // UNC path OR Workflow\Name
    public string Department  { get; set; } = string.Empty;  // "FOC", "Circuit Court", etc.
    public string WatchType   { get; set; } = string.Empty;  // "kofax" | "lf-forms" | "workflow"
    public int    Count       { get; set; } = 0;             // Current file/item count
    public bool   IsActive    { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
    public DateTime UpdatedAt { get; set; } = DateTime.UtcNow;

    // ── 🔴 TODO — extend these once LF/Kofax details are known ───────────
    // public string? LaserficheRepositoryId { get; set; }
    // public string? LaserficheWorkflowName  { get; set; }
    // public string? KofaxQueueName          { get; set; }
    // ─────────────────────────────────────────────────────────────────────
}

// ── AppUser — stored in DB; ties to AD account in production ─────────────────
public class AppUser
{
    public int    Id         { get; set; }
    public string Username   { get; set; } = string.Empty;   // svc_account@oakgov.com
    public string FullName   { get; set; } = string.Empty;
    public string Department { get; set; } = string.Empty;
    public string Role       { get; set; } = "viewer";       // "admin" | "viewer"
    public string PasswordHash { get; set; } = string.Empty; // BCrypt; AD replaces this in prod
    public bool   IsActive   { get; set; } = true;
    public DateTime CreatedAt { get; set; } = DateTime.UtcNow;
}

// ── AuditLog — track every change ────────────────────────────────────────────
public class AuditLog
{
    public int    Id        { get; set; }
    public string Action    { get; set; } = string.Empty;  // "ADD_WATCH", "REMOVE_WATCH", "LOGIN"
    public string Username  { get; set; } = string.Empty;
    public string Detail    { get; set; } = string.Empty;
    public DateTime OccurredAt { get; set; } = DateTime.UtcNow;
}

// ── DTOs ──────────────────────────────────────────────────────────────────────
public record LoginRequest(string Username, string Password);

public record LoginResponse(string Token, UserDto User);

public record UserDto(int Id, string FullName, string Username, string Department, string Role);

public record WatchItemDto(
    int    Id,
    string Name,
    string Path,
    string Department,
    string WatchType,
    int    Count,
    bool   IsActive,
    DateTime UpdatedAt
);

public record CreateWatchRequest(
    string Name,
    string Path,
    string Department,
    string WatchType
);

public record UpdateWatchRequest(
    string? Name,
    string? Path,
    string? Department,
    bool?   IsActive
);

public record SummaryDto(
    int TotalWatches,
    int Healthy,
    int Alerts,
    int TotalPending,
    DateTime LastRefresh
);
