using Portfolio.Domain.Entities;

namespace Portfolio.Application.Abstractions;

/// <summary>
/// A "port": the Application layer says WHAT it needs; the Infrastructure layer decides HOW
/// (EF Core + SQL Server today, anything else tomorrow, a fake in unit tests).
/// </summary>
public interface IContactMessageRepository
{
    Task AddAsync(ContactMessage message, CancellationToken cancellationToken = default);

    /// <summary>Every stored message, newest first (read-only: nothing returned is change-tracked).</summary>
    Task<IReadOnlyList<ContactMessage>> ListNewestFirstAsync(CancellationToken cancellationToken = default);

    /// <summary>The message with this id (tracked, so changes are saved by the unit of work), or null.</summary>
    Task<ContactMessage?> GetByIdAsync(Guid id, CancellationToken cancellationToken = default);

    /// <summary>Marks the entity as "to be deleted"; nothing hits the database until the unit of work saves.</summary>
    void Remove(ContactMessage message);
}
