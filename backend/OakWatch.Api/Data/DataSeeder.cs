using OakWatch.Api.Data;
using OakWatch.Api.Models;

namespace OakWatch.Api.Data;

/// <summary>
/// Seeds the database with a default admin user and sample watches for dev/testing.
/// Only runs if the tables are empty — safe to call on every startup.
/// </summary>
public static class DataSeeder
{
    public static async Task SeedAsync(AppDbContext db)
    {
        // ── Seed admin user ───────────────────────────────────────────────────
        if (!db.Users.Any())
        {
            db.Users.Add(new AppUser
            {
                Username     = "admin@oakgov.com",
                FullName     = "OakWatch Admin",
                Department   = "IT",
                Role         = "admin",
                // ⚠ 🔴 TODO — replace with BCrypt.HashPassword() before any real deployment
                // Install BCrypt.Net-Next package and use:
                //   PasswordHash = BCrypt.Net.BCrypt.HashPassword("YourSecurePassword!")
                PasswordHash = "DEV_PLAIN_REPLACE_WITH_BCRYPT",
                IsActive     = true,
            });
            await db.SaveChangesAsync();
        }

        // ── Seed sample watches ───────────────────────────────────────────────
        if (!db.Watches.Any())
        {
            var watches = new List<WatchItem>
            {
                // ── 🔴 TODO — Replace paths with real UNC paths / workflow names ──────
                // LF Forms
                new() { Name = "LF Forms – Circuit Civil",      Department = "Circuit Court", WatchType = "lf-forms", Path = "TODO_\\\\lf-server\\Forms\\CircuitCivil" },
                new() { Name = "LF Forms – Circuit Criminal",   Department = "Circuit Court", WatchType = "lf-forms", Path = "TODO_\\\\lf-server\\Forms\\CircuitCriminal" },
                new() { Name = "LF Forms – Probate",            Department = "Probate",       WatchType = "lf-forms", Path = "TODO_\\\\lf-server\\Forms\\Probate" },
                new() { Name = "LF Forms – FOC",                Department = "FOC",           WatchType = "lf-forms", Path = "TODO_\\\\lf-server\\Forms\\FOC" },
                new() { Name = "LF Forms – Juvenile",           Department = "Juvenile",      WatchType = "lf-forms", Path = "TODO_\\\\lf-server\\Forms\\Juvenile" },
                new() { Name = "LF Forms – Clerks",             Department = "Clerks",        WatchType = "lf-forms", Path = "TODO_\\\\lf-server\\Forms\\Clerks" },
                // Workflows
                new() { Name = "WF – Circuit Import",           Department = "Circuit Court", WatchType = "workflow",  Path = "TODO_Workflow\\CircuitImport" },
                new() { Name = "WF – Probate Archive",          Department = "Probate",       WatchType = "workflow",  Path = "TODO_Workflow\\ProbateArchive" },
                new() { Name = "WF – FOC AutoForms",            Department = "FOC",           WatchType = "workflow",  Path = "TODO_Workflow\\FOCAutoForms" },
                new() { Name = "WF – HR Onboarding",            Department = "HR",            WatchType = "workflow",  Path = "TODO_Workflow\\HROnboarding" },
                new() { Name = "WF – Juvenile Processing",      Department = "Juvenile",      WatchType = "workflow",  Path = "TODO_Workflow\\JuvenileProcessing" },
                new() { Name = "WF – Treasurer Receipts",       Department = "Treasurer",     WatchType = "workflow",  Path = "TODO_Workflow\\TreasurerReceipts" },
                // Kofax
                new() { Name = "Kofax – Circuit PreProcess",    Department = "Circuit Court", WatchType = "kofax",     Path = "TODO_\\\\crtimage1p\\d$\\Oakdocs\\Processing\\Circuit" },
                new() { Name = "Kofax – Probate MiFile",        Department = "Probate",       WatchType = "kofax",     Path = "TODO_\\\\crtimage1p\\d$\\ProbateCT\\MiFile" },
                new() { Name = "Kofax – FOC Laserfiche",        Department = "FOC",           WatchType = "kofax",     Path = "TODO_\\\\crtimage1p\\d$\\Oakdocs\\Processing\\Laserfiche\\FOC" },
                new() { Name = "Kofax – HR Processing",         Department = "HR",            WatchType = "kofax",     Path = "TODO_\\\\crtimage1p\\d$\\Oakdocs\\Processing\\Laserfiche\\HR" },
                new() { Name = "Kofax – PreProcess Exceptions", Department = "Circuit Court", WatchType = "kofax",     Path = "TODO_\\\\crtimage1p\\d$\\Oakdocs\\PreProcessing Exceptions" },
                new() { Name = "Kofax – Vitals Laserfiche",     Department = "Clerks",        WatchType = "kofax",     Path = "TODO_\\\\crtimage1p\\d$\\Oakdocs\\Processing\\Laserfiche\\Vitals" },
                // ────────────────────────────────────────────────────────────────────────
            };
            db.Watches.AddRange(watches);
            await db.SaveChangesAsync();
        }
    }
}
