using System.Text;
using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.EntityFrameworkCore;
using Microsoft.IdentityModel.Tokens;
using Microsoft.OpenApi.Models;
using Serilog;
using OakWatch.Api.Data;
using OakWatch.Api.Services;

// ── Serilog bootstrap ─────────────────────────────────────────────────────────
Log.Logger = new LoggerConfiguration()
    .WriteTo.Console()
    // 🔴 TODO — set log file path, or switch to CloudWatch sink for AWS
    .WriteTo.File("logs/oakwatch-.log", rollingInterval: RollingInterval.Day)
    .CreateLogger();

try
{
    var builder = WebApplication.CreateBuilder(args);
    builder.Host.UseSerilog();

    // ── Configuration ─────────────────────────────────────────────────────────
    var config = builder.Configuration;

    // ── Database ──────────────────────────────────────────────────────────────
    // 🔴 TODO #1 — Replace connection string in appsettings.json
    builder.Services.AddDbContext<AppDbContext>(opts =>
        opts.UseSqlServer(config.GetConnectionString("DefaultConnection")));

    // ── JWT Authentication ────────────────────────────────────────────────────
    // 🔴 TODO #2 — Replace Jwt:Secret in appsettings.json (32+ chars, store in Secrets Manager)
    var jwtSecret = config["Jwt:Secret"]
        ?? throw new InvalidOperationException("Jwt:Secret is not configured. See appsettings.json.");

    builder.Services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme)
        .AddJwtBearer(opts =>
        {
            opts.TokenValidationParameters = new TokenValidationParameters
            {
                ValidateIssuer           = true,
                ValidateAudience         = true,
                ValidateLifetime         = true,
                ValidateIssuerSigningKey = true,
                ValidIssuer              = config["Jwt:Issuer"],
                ValidAudience            = config["Jwt:Audience"],
                IssuerSigningKey         = new SymmetricSecurityKey(Encoding.UTF8.GetBytes(jwtSecret)),
                ClockSkew                = TimeSpan.Zero,
            };

            // 🔴 TODO — SignalR: allow token from query string for hub connections
            opts.Events = new JwtBearerEvents
            {
                OnMessageReceived = ctx =>
                {
                    var token = ctx.Request.Query["access_token"];
                    if (!string.IsNullOrEmpty(token) &&
                        ctx.HttpContext.Request.Path.StartsWithSegments("/hubs"))
                    {
                        ctx.Token = token;
                    }
                    return Task.CompletedTask;
                }
            };
        });

    builder.Services.AddAuthorization();

    // ── CORS ──────────────────────────────────────────────────────────────────
    // 🔴 TODO #3 — Add your production frontend URL to Cors:AllowedOrigins in appsettings.json
    var allowedOrigins = config.GetSection("Cors:AllowedOrigins").Get<string[]>()
        ?? ["http://localhost:5173", "http://localhost:3000"];

    builder.Services.AddCors(opts =>
        opts.AddPolicy("FrontendPolicy", p =>
            p.WithOrigins(allowedOrigins)
             .AllowAnyHeader()
             .AllowAnyMethod()
             .AllowCredentials()));   // required for SignalR

    // ── Application services ──────────────────────────────────────────────────
    builder.Services.AddScoped<IWatchService,           WatchService>();
    builder.Services.AddScoped<IKofaxService,           KofaxService>();
    builder.Services.AddScoped<ILaserficheService,      LaserficheService>();
    builder.Services.AddScoped<IActiveDirectoryService, ActiveDirectoryService>();

    // HTTP client for Laserfiche REST calls
    // 🔴 TODO #4 — Set Laserfiche:BaseUrl in appsettings.json
    builder.Services.AddHttpClient("Laserfiche", client =>
    {
        var baseUrl = config["Laserfiche:BaseUrl"];
        if (!string.IsNullOrEmpty(baseUrl) && !baseUrl.StartsWith("TODO"))
            client.BaseAddress = new Uri(baseUrl);
        client.Timeout = TimeSpan.FromSeconds(10);
    });

    // Background polling service
    builder.Services.AddHostedService<WatchPollerService>();

    // SignalR
    // 🔴 TODO #5 — For multi-instance ECS: add Azure SignalR or sticky-session ALB
    builder.Services.AddSignalR();

    builder.Services.AddControllers();

    // ── Swagger / OpenAPI ─────────────────────────────────────────────────────
    builder.Services.AddEndpointsApiExplorer();
    builder.Services.AddSwaggerGen(c =>
    {
        c.SwaggerDoc("v1", new OpenApiInfo
        {
            Title   = "OakWatch API",
            Version = "v1",
            Description = "Oakland County Monitoring Dashboard — Backend API"
        });
        c.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
        {
            Type   = SecuritySchemeType.Http,
            Scheme = "bearer",
            BearerFormat = "JWT",
            Description  = "Paste your JWT token here"
        });
        c.AddSecurityRequirement(new OpenApiSecurityRequirement
        {
            {
                new OpenApiSecurityScheme
                {
                    Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" }
                },
                []
            }
        });
    });

    // ── Build ─────────────────────────────────────────────────────────────────
    var app = builder.Build();

    // ── Auto-migrate + seed on startup ───────────────────────────────────────
    // 🔴 TODO — In production, run migrations as a separate step in your CI/CD
    //           pipeline rather than auto-migrating on startup.
    using (var scope = app.Services.CreateScope())
    {
        var db = scope.ServiceProvider.GetRequiredService<AppDbContext>();
        await db.Database.MigrateAsync();
        await DataSeeder.SeedAsync(db);
    }

    // ── Middleware pipeline ───────────────────────────────────────────────────
    if (app.Environment.IsDevelopment())
    {
        app.UseSwagger();
        app.UseSwaggerUI(c =>
        {
            c.SwaggerEndpoint("/swagger/v1/swagger.json", "OakWatch API v1");
            c.RoutePrefix = "swagger";
        });
    }

    app.UseSerilogRequestLogging();
    app.UseCors("FrontendPolicy");
    app.UseAuthentication();
    app.UseAuthorization();
    app.MapControllers();

    // SignalR hub
    // 🔴 TODO — implement WatchUpdatesHub class and wire real-time push
    // app.MapHub<WatchUpdatesHub>("/hubs/watchUpdates");

    app.Run();
}
catch (Exception ex)
{
    Log.Fatal(ex, "Application failed to start");
}
finally
{
    Log.CloseAndFlush();
}
