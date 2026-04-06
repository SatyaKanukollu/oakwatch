using Microsoft.EntityFrameworkCore;
using OakWatch.Api.Models;

namespace OakWatch.Api.Data;

public class AppDbContext(DbContextOptions<AppDbContext> options) : DbContext(options)
{
    public DbSet<WatchItem> Watches  { get; set; }
    public DbSet<AppUser>   Users    { get; set; }
    public DbSet<AuditLog>  AuditLogs { get; set; }

    protected override void OnModelCreating(ModelBuilder b)
    {
        // WatchItem
        b.Entity<WatchItem>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Name).HasMaxLength(200).IsRequired();
            e.Property(x => x.Path).HasMaxLength(500).IsRequired();
            e.Property(x => x.Department).HasMaxLength(100);
            e.Property(x => x.WatchType).HasMaxLength(50);
            e.HasIndex(x => x.Department);
        });

        // AppUser
        b.Entity<AppUser>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Username).HasMaxLength(150).IsRequired();
            e.HasIndex(x => x.Username).IsUnique();
        });

        // AuditLog
        b.Entity<AuditLog>(e =>
        {
            e.HasKey(x => x.Id);
            e.Property(x => x.Action).HasMaxLength(100);
            e.Property(x => x.Username).HasMaxLength(150);
            e.Property(x => x.Detail).HasMaxLength(1000);
        });
    }
}
