namespace OakWatch.Api.Services;

// ══════════════════════════════════════════════════════════════════════════════
//  KofaxService — monitors UNC network share folder file counts
// ══════════════════════════════════════════════════════════════════════════════

public interface IKofaxService
{
    Task<int> GetFolderCountAsync(string uncPath);
}

public class KofaxService(ILogger<KofaxService> log) : IKofaxService
{
    /// <summary>
    /// Returns the number of files in the given UNC path.
    ///
    /// 🟢 CURRENT: Returns a mock random number for UI development.
    ///
    /// 🔴 TODO — When real network share paths are available:
    ///   1. Ensure this service runs under a Windows service account
    ///      that has READ access to \\crtimage1p\d$\Oakdocs\...
    ///   2. Replace the mock block with the real Directory.GetFiles() call below.
    ///   3. Set WatchSettings:NetworkBasePaths in appsettings.json.
    ///
    /// Real implementation (uncomment when ready):
    /// ─────────────────────────────────────────────
    ///   if (!Directory.Exists(uncPath))
    ///   {
    ///       log.LogWarning("Kofax path not found: {Path}", uncPath);
    ///       return -1;  // -1 = path offline/unreachable
    ///   }
    ///   return Directory.GetFiles(uncPath, "*", SearchOption.TopDirectoryOnly).Length;
    /// ─────────────────────────────────────────────
    /// </summary>
    public Task<int> GetFolderCountAsync(string uncPath)
    {
        // ── 🟡 MOCK — remove this block once real paths are confirmed ─────────
        var rng = new Random();
        int mock = rng.Next(0, 3) == 0 ? rng.Next(1, 12) : 0;  // ~33% chance of having items
        log.LogDebug("[MOCK] Kofax count for {Path} = {Count}", uncPath, mock);
        return Task.FromResult(mock);
        // ─────────────────────────────────────────────────────────────────────
    }
}


// ══════════════════════════════════════════════════════════════════════════════
//  LaserficheService — queries LF REST API for workflow queue depth & form counts
// ══════════════════════════════════════════════════════════════════════════════

public interface ILaserficheService
{
    Task<int> GetWorkflowQueueDepthAsync(string workflowName);
    Task<int> GetPendingFormsCountAsync(string formPath);
}

public class LaserficheService(
    IConfiguration         config,
    IHttpClientFactory     httpFactory,
    ILogger<LaserficheService> log) : ILaserficheService
{
    /// <summary>
    /// Returns number of items queued in a Laserfiche Workflow.
    ///
    /// 🟢 CURRENT: Returns mock data.
    ///
    /// 🔴 TODO — When you have the Laserfiche REST API URL and credentials:
    ///   1. Set Laserfiche:BaseUrl in appsettings.json
    ///      e.g.  https://your-lf-server/LFRepositoryAPI/
    ///   2. Set Laserfiche:RepositoryId, ServiceAccountUser, ServiceAccountPass
    ///   3. Uncomment the real HTTP call below.
    ///   4. Check the Laserfiche Developer docs for the correct endpoint:
    ///      https://developer.laserfiche.com/libraries.html
    ///
    /// Real implementation sketch:
    /// ─────────────────────────────────────────────
    ///   var client = httpFactory.CreateClient("Laserfiche");
    ///   // Authenticate first to get a session token (Bearer or cookie)
    ///   // 🔴 TODO: implement LF auth token cache here
    ///   var resp = await client.GetAsync($"v1/Repositories/{repoId}/Workflows/{workflowName}/QueuedInstances");
    ///   var data = await resp.Content.ReadFromJsonAsync<LfWorkflowQueueResponse>();
    ///   return data?.Count ?? 0;
    /// ─────────────────────────────────────────────
    /// </summary>
    public Task<int> GetWorkflowQueueDepthAsync(string workflowName)
    {
        // ── 🟡 MOCK ──────────────────────────────────────────────────────────
        var rng = new Random();
        int mock = rng.Next(0, 4) == 0 ? rng.Next(1, 8) : 0;
        log.LogDebug("[MOCK] LF Workflow queue for {Name} = {Count}", workflowName, mock);
        return Task.FromResult(mock);
        // ─────────────────────────────────────────────────────────────────────
    }

    /// <summary>
    /// Returns count of pending Laserfiche Forms submissions for a given form path.
    ///
    /// 🔴 TODO — Same as above; wire to LF Forms REST API:
    ///   Endpoint: GET /v1/Repositories/{repoId}/Entries?filter=...
    ///   or use the Laserfiche Forms API if hosted separately.
    ///   Reference: https://developer.laserfiche.com/guide-laserfiche-api.html
    /// </summary>
    public Task<int> GetPendingFormsCountAsync(string formPath)
    {
        // ── 🟡 MOCK ──────────────────────────────────────────────────────────
        var rng = new Random();
        int mock = rng.Next(0, 5) == 0 ? rng.Next(1, 6) : 0;
        log.LogDebug("[MOCK] LF Forms count for {Path} = {Count}", formPath, mock);
        return Task.FromResult(mock);
        // ─────────────────────────────────────────────────────────────────────
    }
}


// ══════════════════════════════════════════════════════════════════════════════
//  ActiveDirectoryService — validates county AD credentials at login
// ══════════════════════════════════════════════════════════════════════════════

public interface IActiveDirectoryService
{
    bool ValidateCredentials(string username, string password);
}

public class ActiveDirectoryService(IConfiguration config, ILogger<ActiveDirectoryService> log)
    : IActiveDirectoryService
{
    /// <summary>
    /// Validates credentials against Oakland County Active Directory (LDAP).
    ///
    /// 🟢 CURRENT: Returns true for any non-empty password (dev bypass).
    ///
    /// 🔴 TODO — When AD details are confirmed:
    ///   1. Set ActiveDirectory:Enabled = true in appsettings.json
    ///   2. Set ActiveDirectory:LdapServer  e.g. ldap://OAK-DC-01.oakgov.com
    ///   3. Set ActiveDirectory:Domain      e.g. OAKGOV
    ///   4. Add NuGet: System.DirectoryServices.AccountManagement
    ///   5. Uncomment the real LDAP block below.
    ///
    /// Real implementation:
    /// ─────────────────────────────────────────────
    ///   using var ctx = new PrincipalContext(ContextType.Domain,
    ///       config["ActiveDirectory:Domain"]);
    ///   return ctx.ValidateCredentials(username, password);
    /// ─────────────────────────────────────────────
    /// </summary>
    public bool ValidateCredentials(string username, string password)
    {
        var adEnabled = config.GetValue<bool>("ActiveDirectory:Enabled");
        if (!adEnabled)
        {
            // ── 🟡 DEV BYPASS — always succeeds when AD is disabled ──────────
            log.LogWarning("[DEV] AD disabled — bypassing credential validation for {User}", username);
            return !string.IsNullOrEmpty(password);
            // ─────────────────────────────────────────────────────────────────
        }

        // 🔴 TODO — real LDAP call goes here (see above)
        throw new NotImplementedException("AD integration not yet wired. Set ActiveDirectory:Enabled=false for dev.");
    }
}
