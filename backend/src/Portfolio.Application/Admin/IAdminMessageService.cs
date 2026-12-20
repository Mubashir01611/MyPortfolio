using Portfolio.Application.Admin.Dtos;
using Portfolio.Application.Common;

namespace Portfolio.Application.Admin;

public interface IAdminMessageService
{
    Task<Result<IReadOnlyList<AdminMessageResponse>>> ListAsync(CancellationToken cancellationToken = default);

    Task<Result> SetReadAsync(Guid id, SetMessageReadRequest request, CancellationToken cancellationToken = default);

    Task<Result> DeleteAsync(Guid id, CancellationToken cancellationToken = default);
}
