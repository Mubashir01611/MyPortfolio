namespace Portfolio.Application.Abstractions;

/// <summary>Commits all pending changes in one database transaction.</summary>
public interface IUnitOfWork
{
    Task<int> SaveChangesAsync(CancellationToken cancellationToken = default);
}
