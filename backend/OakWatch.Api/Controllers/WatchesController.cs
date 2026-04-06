using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using OakWatch.Api.Models;
using OakWatch.Api.Services;
using System.Security.Claims;

namespace OakWatch.Api.Controllers;

// ── Watches CRUD ──────────────────────────────────────────────────────────────
[ApiController]
[Route("api/watches")]
[Authorize]
public class WatchesController(IWatchService svc) : ControllerBase
{
    /// <summary>GET /api/watches?department=FOC</summary>
    [HttpGet]
    public async Task<IActionResult> GetAll([FromQuery] string? department)
        => Ok(await svc.GetAllAsync(department));

    /// <summary>POST /api/watches</summary>
    [HttpPost]
    public async Task<IActionResult> Create([FromBody] CreateWatchRequest req)
    {
        var user = User.FindFirstValue(ClaimTypes.Name) ?? "unknown";
        var item = await svc.CreateAsync(req, user);
        return CreatedAtAction(nameof(GetAll), new { id = item.Id }, item);
    }

    /// <summary>PUT /api/watches/{id}</summary>
    [HttpPut("{id:int}")]
    public async Task<IActionResult> Update(int id, [FromBody] UpdateWatchRequest req)
    {
        var item = await svc.UpdateAsync(id, req);
        return item == null ? NotFound() : Ok(item);
    }

    /// <summary>DELETE /api/watches/{id}</summary>
    [HttpDelete("{id:int}")]
    [Authorize(Roles = "admin")]
    public async Task<IActionResult> Delete(int id)
    {
        var user = User.FindFirstValue(ClaimTypes.Name) ?? "unknown";
        var ok = await svc.DeleteAsync(id, user);
        return ok ? NoContent() : NotFound();
    }

    /// <summary>POST /api/watches/refresh — trigger manual refresh of all counts</summary>
    [HttpPost("refresh")]
    public async Task<IActionResult> Refresh()
    {
        await svc.RefreshCountsAsync();
        return Ok(new { message = "Refresh complete", timestamp = DateTime.UtcNow });
    }
}

// ── Stats summary ─────────────────────────────────────────────────────────────
[ApiController]
[Route("api/stats")]
[Authorize]
public class StatsController(IWatchService svc) : ControllerBase
{
    /// <summary>GET /api/stats/summary</summary>
    [HttpGet("summary")]
    public async Task<IActionResult> Summary()
        => Ok(await svc.GetSummaryAsync());
}
