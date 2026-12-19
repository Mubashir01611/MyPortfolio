using Portfolio.Application.Abstractions;
using Portfolio.Domain.Entities;

namespace Portfolio.Infrastructure.Persistence.Repositories;

internal sealed class ContactMessageRepository : IContactMessageRepository
{
    private readonly PortfolioDbContext _db;

    public ContactMessageRepository(PortfolioDbContext db) => _db = db;

    // Only marks the entity as "to be inserted". Nothing hits the database until
    // IUnitOfWork.SaveChangesAsync() is called by the use case.
    public async Task AddAsync(ContactMessage message, CancellationToken cancellationToken = default)
        => await _db.ContactMessages.AddAsync(message, cancellationToken);
}
