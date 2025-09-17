using Microsoft.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity.EntityFrameworkCore;
using Microsoft.AspNetCore.Identity;
using KiraTakip.Core.Entities;
using KiraTakip.Core.Enums;

namespace KiraTakip.Infrastructure.Data;

public class ApplicationDbContext : IdentityDbContext<ApplicationUser, IdentityRole<int>, int>
{
    public ApplicationDbContext(DbContextOptions<ApplicationDbContext> options)
        : base(options)
    {
    }

    public DbSet<PropertyOwner> PropertyOwners { get; set; }
    public DbSet<Property> Properties { get; set; }
    public DbSet<Tenant> Tenants { get; set; }
    public DbSet<Contract> Contracts { get; set; }
    public DbSet<Payment> Payments { get; set; }
    public DbSet<EmailLog> EmailLogs { get; set; }
    public DbSet<Notification> Notifications { get; set; }

    protected override void OnModelCreating(ModelBuilder modelBuilder)
    {
        base.OnModelCreating(modelBuilder);

        // Configure ApplicationUser
        modelBuilder.Entity<ApplicationUser>(entity =>
        {
            entity.ToTable("Users");
            entity.Property(e => e.Email).IsRequired().HasMaxLength(256);
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(50);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(50);
            entity.Property(e => e.Role).HasConversion<string>();
            entity.Property(e => e.PhoneNumber).HasMaxLength(20);
            entity.Property(e => e.RefreshToken).HasMaxLength(256);

            // One-to-one relationships
            entity.HasOne(e => e.PropertyOwner)
                .WithOne(p => p.User)
                .HasForeignKey<PropertyOwner>(p => p.UserId)
                .OnDelete(DeleteBehavior.Cascade);

            entity.HasOne(e => e.Tenant)
                .WithOne(t => t.User)
                .HasForeignKey<Tenant>(t => t.UserId)
                .OnDelete(DeleteBehavior.Cascade);
        });

        // Configure PropertyOwner
        modelBuilder.Entity<PropertyOwner>(entity =>
        {
            entity.ToTable("PropertyOwners");
            entity.Property(e => e.CompanyName).HasMaxLength(100);
            entity.Property(e => e.TaxNumber).HasMaxLength(20);
            entity.Property(e => e.Phone).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Address).IsRequired().HasMaxLength(500);

            entity.HasMany(e => e.Properties)
                .WithOne(p => p.Owner)
                .HasForeignKey(p => p.OwnerId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Property
        modelBuilder.Entity<Property>(entity =>
        {
            entity.ToTable("Properties");
            entity.Property(e => e.Title).IsRequired().HasMaxLength(100);
            entity.Property(e => e.Address).IsRequired().HasMaxLength(500);
            entity.Property(e => e.PropertyType).HasConversion<string>();
            entity.Property(e => e.AreaSqm).HasPrecision(10, 2);
            entity.Property(e => e.Status).HasConversion<string>();
            entity.Property(e => e.Photos).HasColumnType("nvarchar(max)");
            entity.Property(e => e.Description).HasMaxLength(1000);

            entity.HasIndex(e => e.OwnerId);
        });

        // Configure Tenant
        modelBuilder.Entity<Tenant>(entity =>
        {
            entity.ToTable("Tenants");
            entity.Property(e => e.FirstName).IsRequired().HasMaxLength(50);
            entity.Property(e => e.LastName).IsRequired().HasMaxLength(50);
            entity.Property(e => e.TcNumber).HasMaxLength(11);
            entity.Property(e => e.TaxNumber).HasMaxLength(20);
            entity.Property(e => e.Phone).IsRequired().HasMaxLength(20);
            entity.Property(e => e.Email).IsRequired().HasMaxLength(256);
            entity.Property(e => e.CompanyName).HasMaxLength(100);
            entity.Property(e => e.EmergencyContact).HasMaxLength(500);
            entity.Property(e => e.Photo).HasMaxLength(500);

            entity.HasIndex(e => e.TcNumber).IsUnique(false);
            entity.HasIndex(e => e.TaxNumber).IsUnique(false);
            entity.HasIndex(e => e.Email);

            entity.HasMany(e => e.Contracts)
                .WithOne(c => c.Tenant)
                .HasForeignKey(c => c.TenantId)
                .OnDelete(DeleteBehavior.Restrict);

            entity.HasMany(e => e.Payments)
                .WithOne(p => p.Tenant)
                .HasForeignKey(p => p.TenantId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Contract
        modelBuilder.Entity<Contract>(entity =>
        {
            entity.ToTable("Contracts");
            entity.Property(e => e.MonthlyRent).HasPrecision(18, 2);
            entity.Property(e => e.Deposit).HasPrecision(18, 2);
            entity.Property(e => e.AnnualIncreaseRate).HasPrecision(5, 2);
            entity.Property(e => e.ContractFile).HasMaxLength(500);
            entity.Property(e => e.Status).HasConversion<string>();

            entity.HasIndex(e => e.PropertyId);
            entity.HasIndex(e => e.TenantId);
            entity.HasIndex(e => new { e.PropertyId, e.Status });

            entity.HasMany(e => e.Payments)
                .WithOne(p => p.Contract)
                .HasForeignKey(p => p.ContractId)
                .OnDelete(DeleteBehavior.Restrict);
        });

        // Configure Payment
        modelBuilder.Entity<Payment>(entity =>
        {
            entity.ToTable("Payments");
            entity.Property(e => e.Amount).HasPrecision(18, 2);
            entity.Property(e => e.PaymentMethod).HasConversion<string>();
            entity.Property(e => e.ReferenceNumber).HasMaxLength(100);
            entity.Property(e => e.Status).HasConversion<string>();
            entity.Property(e => e.LateFee).HasPrecision(18, 2);
            entity.Property(e => e.Notes).HasMaxLength(500);

            entity.HasIndex(e => e.ContractId);
            entity.HasIndex(e => e.TenantId);
            entity.HasIndex(e => e.PaymentDate);
            entity.HasIndex(e => e.DueDate);
            entity.HasIndex(e => e.ReferenceNumber);
        });

        // Configure EmailLog
        modelBuilder.Entity<EmailLog>(entity =>
        {
            entity.ToTable("EmailLogs");
            entity.Property(e => e.FromEmail).IsRequired().HasMaxLength(256);
            entity.Property(e => e.Subject).IsRequired().HasMaxLength(500);
            entity.Property(e => e.ExcelFilePath).HasMaxLength(500);
            entity.Property(e => e.ProcessingStatus).HasConversion<string>();
            entity.Property(e => e.ErrorMessage).HasMaxLength(1000);

            entity.HasIndex(e => e.ProcessedAt);
        });

        // Configure Notification
        modelBuilder.Entity<Notification>(entity =>
        {
            entity.ToTable("Notifications");
            entity.Property(e => e.Type).HasConversion<string>();
            entity.Property(e => e.Title).IsRequired().HasMaxLength(200);
            entity.Property(e => e.Message).IsRequired().HasMaxLength(1000);
            entity.Property(e => e.DeliveryStatus).HasConversion<string>();
            entity.Property(e => e.RecipientContact).HasMaxLength(256);

            entity.HasIndex(e => e.UserId);
            entity.HasIndex(e => e.SentAt);
        });

        // Configure Identity tables with Turkish names
        modelBuilder.Entity<IdentityRole<int>>().ToTable("Roles");
        modelBuilder.Entity<IdentityUserRole<int>>().ToTable("UserRoles");
        modelBuilder.Entity<IdentityUserClaim<int>>().ToTable("UserClaims");
        modelBuilder.Entity<IdentityUserLogin<int>>().ToTable("UserLogins");
        modelBuilder.Entity<IdentityRoleClaim<int>>().ToTable("RoleClaims");
        modelBuilder.Entity<IdentityUserToken<int>>().ToTable("UserTokens");

        // Seed initial data
        SeedData(modelBuilder);
    }

    private void SeedData(ModelBuilder modelBuilder)
    {
        // Seed roles
        var adminRole = new IdentityRole<int>
        {
            Id = 1,
            Name = "Admin",
            NormalizedName = "ADMIN"
        };

        var propertyOwnerRole = new IdentityRole<int>
        {
            Id = 2,
            Name = "PropertyOwner",
            NormalizedName = "PROPERTYOWNER"
        };

        var tenantRole = new IdentityRole<int>
        {
            Id = 3,
            Name = "Tenant",
            NormalizedName = "TENANT"
        };

        modelBuilder.Entity<IdentityRole<int>>().HasData(adminRole, propertyOwnerRole, tenantRole);
    }

    public override Task<int> SaveChangesAsync(CancellationToken cancellationToken = default)
    {
        var entries = ChangeTracker.Entries<BaseEntity>();

        foreach (var entry in entries)
        {
            if (entry.State == EntityState.Added)
            {
                entry.Entity.CreatedAt = DateTime.UtcNow;
            }
            else if (entry.State == EntityState.Modified)
            {
                entry.Entity.UpdatedAt = DateTime.UtcNow;
            }
        }

        return base.SaveChangesAsync(cancellationToken);
    }
}