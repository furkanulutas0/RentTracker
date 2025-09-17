using KiraTakip.Core.Entities;
using KiraTakip.Core.Interfaces;
using KiraTakip.Infrastructure.Data;
using Microsoft.EntityFrameworkCore.Storage;

namespace KiraTakip.Infrastructure.Repositories;

public class UnitOfWork : IUnitOfWork
{
    private readonly ApplicationDbContext _context;
    private IDbContextTransaction? _transaction;
    
    private IGenericRepository<ApplicationUser>? _users;
    private IGenericRepository<PropertyOwner>? _propertyOwners;
    private IGenericRepository<Property>? _properties;
    private IGenericRepository<Tenant>? _tenants;
    private IGenericRepository<Contract>? _contracts;
    private IGenericRepository<Payment>? _payments;
    private IGenericRepository<EmailLog>? _emailLogs;
    private IGenericRepository<Notification>? _notifications;

    public UnitOfWork(ApplicationDbContext context)
    {
        _context = context;
    }

    public IGenericRepository<ApplicationUser> Users => 
        _users ??= new GenericRepository<ApplicationUser>(_context);

    public IGenericRepository<PropertyOwner> PropertyOwners => 
        _propertyOwners ??= new GenericRepository<PropertyOwner>(_context);

    public IGenericRepository<Property> Properties => 
        _properties ??= new GenericRepository<Property>(_context);

    public IGenericRepository<Tenant> Tenants => 
        _tenants ??= new GenericRepository<Tenant>(_context);

    public IGenericRepository<Contract> Contracts => 
        _contracts ??= new GenericRepository<Contract>(_context);

    public IGenericRepository<Payment> Payments => 
        _payments ??= new GenericRepository<Payment>(_context);

    public IGenericRepository<EmailLog> EmailLogs => 
        _emailLogs ??= new GenericRepository<EmailLog>(_context);

    public IGenericRepository<Notification> Notifications => 
        _notifications ??= new GenericRepository<Notification>(_context);

    public async Task<int> CompleteAsync()
    {
        return await _context.SaveChangesAsync();
    }

    public async Task BeginTransactionAsync()
    {
        _transaction = await _context.Database.BeginTransactionAsync();
    }

    public async Task CommitTransactionAsync()
    {
        if (_transaction != null)
        {
            await _transaction.CommitAsync();
            await _transaction.DisposeAsync();
            _transaction = null;
        }
    }

    public async Task RollbackTransactionAsync()
    {
        if (_transaction != null)
        {
            await _transaction.RollbackAsync();
            await _transaction.DisposeAsync();
            _transaction = null;
        }
    }

    public void Dispose()
    {
        _transaction?.Dispose();
        _context.Dispose();
    }
}