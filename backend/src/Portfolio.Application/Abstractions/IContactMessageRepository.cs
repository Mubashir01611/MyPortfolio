using Portfolio.Domain.Entities;

namespace Portfolio.Application.Abstractions;

/// <summary>
/// A "port": the Application layer says WHAT it needs; the Infrastructure layer decides HOW
/// (EF Core + SQL Server today, anything else tomorrow, a fake in unit tests).
/// </summary>
public interface IContactMessageRepository
{
    Task AddAsync(ContactMessage message, CancellationToken cancellationToken = default);
}
