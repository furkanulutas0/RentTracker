using KiraTakip.Core.Entities;

namespace KiraTakip.Core.Interfaces;

public interface IUnitOfWork : IDisposable
{
    IGenericRepository<ApplicationUser> Users { get; }
    IGenericRepository<PropertyOwner> PropertyOwners { get; }
    IGenericRepository<Property> Properties { get; }
    IGenericRepository<Tenant> Tenants { get; }
    IGenericRepository<Contract> Contracts { get; }
    IGenericRepository<Payment> Payments { get; }
    IGenericRepository<EmailLog> EmailLogs { get; }
    IGenericRepository<Notification> Notifications { get; }
    
    Task<int> CompleteAsync();
    Task BeginTransactionAsync();
    Task CommitTransactionAsync();
    Task RollbackTransactionAsync();
}