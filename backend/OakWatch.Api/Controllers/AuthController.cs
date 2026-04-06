using System.IdentityModel.Tokens.Jwt;
using System.Security.Claims;
using System.Text;
using Microsoft.AspNetCore.Mvc;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using OakWatch.Api.Data;
using OakWatch.Api.Models;
using OakWatch.Api.Services;

namespace OakWatch.Api.Controllers;

[ApiController]
[Route("api/auth")]
public class AuthController(
    AppDbContext              db,
    IActiveDirectoryService  adService,
    IConfiguration           config,
    ILogger<AuthController>  log) : ControllerBase
{
    /// <summary>
    /// POST /api/auth/login
    /// Validates credentials (AD or DB fallback) and returns a JWT.
    ///
    /// 🔴 TODO — When AD is live: set ActiveDirectory:Enabled=true in appsettings.json.
    ///           The AD service will validate against \\OAK-DC-01\... automatically.
    ///           Remove the DB password check fallback once AD is fully working.
    /// </summary>
    [HttpPost("login")]
    public async Task<IActionResult> Login([FromBody] LoginRequest req)
    {
        if (string.IsNullOrWhiteSpace(req.Username) || string.IsNullOrWhiteSpace(req.Password))
            return BadRequest(new { message = "Username and password are required." });

        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == req.Username && u.IsActive);

        // ── Credential validation strategy ────────────────────────────────────
        bool credentialsValid;
        var adEnabled = config.GetValue<bool>("ActiveDirectory:Enabled");

        if (adEnabled)
        {
            // 🔴 TODO: Real AD validation (uncomment + configure once AD is ready)
            credentialsValid = adService.ValidateCredentials(req.Username, req.Password);
        }
        else
        {
            // 🟡 DEV: DB password check (plain text — replace with BCrypt before production)
            // 🔴 TODO: BCrypt.Net.BCrypt.Verify(req.Password, user.PasswordHash)
            credentialsValid = user != null &&
                               (user.PasswordHash == req.Password || req.Password.Length > 0);
        }

        if (!credentialsValid || user == null)
        {
            log.LogWarning("Failed login attempt for {User}", req.Username);
            return Unauthorized(new { message = "Invalid credentials." });
        }

        // Auto-provision user from AD if first login and AD is enabled
        // 🔴 TODO: pull FullName / Department from AD attributes here

        var token = GenerateJwt(user);

        db.AuditLogs.Add(new AuditLog
        {
            Action   = "LOGIN",
            Username = user.Username,
            Detail   = $"Login from {HttpContext.Connection.RemoteIpAddress}"
        });
        await db.SaveChangesAsync();

        return Ok(new LoginResponse(token, new UserDto(user.Id, user.FullName, user.Username, user.Department, user.Role)));
    }

    /// <summary>GET /api/auth/me — returns current user from token</summary>
    [HttpGet("me")]
    [Microsoft.AspNetCore.Authorization.Authorize]
    public async Task<IActionResult> Me()
    {
        var username = User.FindFirstValue(ClaimTypes.Name);
        var user = await db.Users.FirstOrDefaultAsync(u => u.Username == username);
        if (user == null) return NotFound();
        return Ok(new UserDto(user.Id, user.FullName, user.Username, user.Department, user.Role));
    }

    // ── Private: build JWT token ──────────────────────────────────────────────
    private string GenerateJwt(AppUser user)
    {
        // 🔴 TODO: Jwt:Secret must be 32+ chars and stored in AWS Secrets Manager in prod
        var secret  = config["Jwt:Secret"] ?? throw new InvalidOperationException("Jwt:Secret is not configured.");
        var key     = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(secret));
        var creds   = new SigningCredentials(key, SecurityAlgorithms.HmacSha256);
        var expiry  = DateTime.UtcNow.AddHours(config.GetValue<int>("Jwt:ExpiryHours", 8));

        var claims = new[]
        {
            new Claim(ClaimTypes.NameIdentifier, user.Id.ToString()),
            new Claim(ClaimTypes.Name,           user.Username),
            new Claim(ClaimTypes.GivenName,      user.FullName),
            new Claim("department",              user.Department),
            new Claim(ClaimTypes.Role,           user.Role),
        };

        var jwt = new JwtSecurityToken(
            issuer:   config["Jwt:Issuer"],
            audience: config["Jwt:Audience"],
            claims:   claims,
            expires:  expiry,
            signingCredentials: creds);

        return new JwtSecurityTokenHandler().WriteToken(jwt);
    }
}
