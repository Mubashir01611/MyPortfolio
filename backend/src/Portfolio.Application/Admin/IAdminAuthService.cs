using Portfolio.Application.Admin.Dtos;
using Portfolio.Application.Common;

namespace Portfolio.Application.Admin;

public interface IAdminAuthService
{
    Task<Result<LoginResponse>> LoginAsync(LoginRequest request, CancellationToken cancellationToken = default);
}
