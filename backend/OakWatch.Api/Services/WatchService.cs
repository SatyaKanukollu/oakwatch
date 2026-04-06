using Microsoft.EntityFrameworkCore;
using OakWatch.Api.Data;
using OakWatch.Api.Models;

namespace OakWatch.Api.Services;

// ── Interface ─────────────────────────────────────────────────────────────────
public interface IWatchService
{
    Task<List<WatchItemDto>> GetAllAsync(string? department = null);
    Task<WatchItemDto>       CreateAsync(CreateWatchRequest req, string createdBy);
    Task<WatchItemDto?>      UpdateAsync(int id, UpdateWatchRequest req);
    Task<bool>               DeleteAsync(int id, string deletedBy);
    Task                     RefreshCountsAsync();
    Task<SummaryDto>         GetSummaryAsync();
}

// ── Implementation ────────────────────────────────────────────────────────────
public class WatchService(
    AppDbContext         db,
    IKofaxService        kofax,
    ILaserficheService   laserfiche,
    ILogger<WatchService> log) : IWatchService
{
    public async Task<List<WatchItemDto>> GetAllAsync(string? department = null)
    {
        var q = db.Watches.Where(w => w.IsActive);
        if (!string.IsNullOrEmpty(department) && department != "All")
            q = q.Where(w => w.Department == department);

        return await q.OrderBy(w => w.Department).ThenBy(w => w.Name)
            .Select(w => ToDto(w)).ToListAsync();
    }

    public async Task<WatchItemDto> CreateAsync(CreateWatchRequest req, string createdBy)
    {
        var item = new WatchItem
        {
            Name       = req.Name,
            Path       = req.Path,
            Department = req.Department,
            WatchType  = req.WatchType,
        };
        db.Watches.Add(item);
        db.AuditLogs.Add(new AuditLog
        {
            Action = "ADD_WATCH", Username = createdBy,
            Detail = $"Added {req.WatchType} watch: {req.Name} -> {req.Path}"
        });
        await db.SaveChangesAsync();
        return ToDto(item);
    }

    public async Task<WatchItemDto?> UpdateAsync(int id, UpdateWatchRequest req)
    {
        var item = await db.Watches.FindAsync(id);
        if (item == null) return null;

        if (req.Name       != null) item.Name       = req.Name;
        if (req.Path       != null) item.Path       = req.Path;
        if (req.Department != null) item.Department = req.Department;
        if (req.IsActive   != null) item.IsActive   = req.IsActive.Value;
        item.UpdatedAt = DateTime.UtcNow;

        await db.SaveChangesAsync();
        return ToDto(item);
    }

    public async Task<bool> DeleteAsync(int id, string deletedBy)
    {
        var item = await db.Watches.FindAsync(id);
        if (item == null) return false;

        item.IsActive = false;  // soft delete
        db.AuditLogs.Add(new AuditLog
        {
            Action = "REMOVE_WATCH", Username = deletedBy,
            Detail = $"Removed watch: {item.Name}"
        });
        await db.SaveChangesAsync();
        return true;
    }

    /// <summary>
    /// Polls every active watch and updates its count.
    /// Currently uses mock random counts — replace stubs below with real calls.
    /// </summary>
    public async Task RefreshCountsAsync()
    {
        var watches = await db.Watches.Where(w => w.IsActive).ToListAsync();

        foreach (var watch in watches)
        {
            try
            {
                int count = watch.WatchType switch
                {
                    "kofax"    => await GetKofaxCount(watch),
                    "workflow" => await GetWorkflowCount(watch),
                    "lf-forms" => await GetLfFormsCount(watch),
                    _          => 0
                };

                watch.Count     = count;
                watch.UpdatedAt = DateTime.UtcNow;
            }
            catch (Exception ex)
            {
                log.LogWarning("Failed to refresh count for watch {Id} ({Name}): {Msg}", watch.Id, watch.Name, ex.Message);
            }
        }

        await db.SaveChangesAsync();
    }

    public async Task<SummaryDto> GetSummaryAsync()
    {
        var watches = await db.Watches.Where(w => w.IsActive).ToListAsync();
        return new SummaryDto(
            TotalWatches: watches.Count,
            Healthy:      watches.Count(w => w.Count == 0),
            Alerts:       watches.Count(w => w.Count > 0),
            TotalPending: watches.Sum(w => w.Count),
            LastRefresh:  DateTime.UtcNow
        );
    }

    // ── Private helpers ───────────────────────────────────────────────────────

    private async Task<int> GetKofaxCount(WatchItem watch)
    {
        // 🔴 TODO — replace with kofax.GetFolderCountAsync(watch.Path)
        // once KofaxService is wired to the real network share
        return await kofax.GetFolderCountAsync(watch.Path);
    }

    private async Task<int> GetWorkflowCount(WatchItem watch)
    {
        // 🔴 TODO — replace with laserfiche.GetWorkflowQueueDepthAsync(watch.Path)
        // once LaserficheService has real API credentials
        return await laserfiche.GetWorkflowQueueDepthAsync(watch.Path);
    }

    private async Task<int> GetLfFormsCount(WatchItem watch)
    {
        // 🔴 TODO — replace with laserfiche.GetPendingFormsCountAsync(watch.Path)
        return await laserfiche.GetPendingFormsCountAsync(watch.Path);
    }

    private static WatchItemDto ToDto(WatchItem w) =>
        new(w.Id, w.Name, w.Path, w.Department, w.WatchType, w.Count, w.IsActive, w.UpdatedAt);
}
