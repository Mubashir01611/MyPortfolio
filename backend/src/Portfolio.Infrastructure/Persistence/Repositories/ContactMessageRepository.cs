using Microsoft.EntityFrameworkCore;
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

    // AsNoTracking: this is a read-only list, so EF need not remember the entities. The sort uses the CreatedAtUtc index.
    public async Task<IReadOnlyList<ContactMessage>> ListNewestFirstAsync(CancellationToken cancellationToken = default)
        => await _db.ContactMessages
            .AsNoTracking()
            .OrderByDescending(m => m.CreatedAtUtc)
            .ToListAsync(cancellationToken);

    // Tracked on purpose: a change to the returned entity is saved by the next SaveChangesAsync().
    public Task<ContactMessage?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default)
        => _db.ContactMessages.FirstOrDefaultAsync(m => m.Id == id, cancellationToken);

    public void Remove(ContactMessage message) => _db.ContactMessages.Remove(message);
}
