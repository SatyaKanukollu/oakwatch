using OakWatch.Api.Services;

namespace OakWatch.Api.Services;

/// <summary>
/// Background service that periodically polls all active watches
/// and updates their counts. Runs on a configurable interval.
///
/// 🔴 TODO — Once SignalR is fully wired, inject IHubContext here
///           and push real-time updates to connected browsers instead of
///           (or in addition to) storing in DB.
/// </summary>
public class WatchPollerService(
    IServiceScopeFactory scopeFactory,
    IConfiguration       config,
    ILogger<WatchPollerService> log) : BackgroundService
{
    protected override async Task ExecuteAsync(CancellationToken ct)
    {
        // 🔴 TODO — change interval in appsettings.json: WatchSettings:PollingIntervalSeconds
        var interval = TimeSpan.FromSeconds(
            config.GetValue<int>("WatchSettings:PollingIntervalSeconds", 30));

        log.LogInformation("WatchPollerService started — polling every {Secs}s", interval.TotalSeconds);

        // Wait a bit before the first poll so the app is fully started
        await Task.Delay(TimeSpan.FromSeconds(5), ct);

        while (!ct.IsCancellationRequested)
        {
            try
            {
                using var scope = scopeFactory.CreateScope();
                var svc = scope.ServiceProvider.GetRequiredService<IWatchService>();
                await svc.RefreshCountsAsync();
                log.LogDebug("Watch counts refreshed at {Time}", DateTime.UtcNow);
            }
            catch (Exception ex)
            {
                log.LogError(ex, "Error during watch poll cycle");
            }

            await Task.Delay(interval, ct);
        }
    }
}
