using System.Security.Cryptography;
using System.Text;
using FluentValidation;
using Microsoft.Extensions.Logging;
using Microsoft.Extensions.Options;
using Portfolio.Application.Abstractions;
using Portfolio.Application.Admin.Dtos;
using Portfolio.Application.Common;

namespace Portfolio.Application.Admin;

/// <summary>
/// The use case "the owner signs in": validate input -> check the one configured account ->
/// issue a token. Wrong username and wrong password produce the SAME error, so an attacker
/// cannot learn which of the two was right.
/// </summary>
public sealed class AdminAuthService : IAdminAuthService
{
    private readonly AdminOptions _admin;
    private readonly ITokenService _tokenService;
    private readonly IValidator<LoginRequest> _validator;
    private readonly ILogger<AdminAuthService> _logger;

    public AdminAuthService(
        IOptions<AdminOptions> admin,
        ITokenService tokenService,
        IValidator<LoginRequest> validator,
        ILogger<AdminAuthService> logger)
    {
        _admin = admin.Value;
        _tokenService = tokenService;
        _validator = validator;
        _logger = logger;
    }

    public async Task<Result<LoginResponse>> LoginAsync(
        LoginRequest request,
        CancellationToken cancellationToken = default)
    {
        var validation = await _validator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            var errors = validation.ToDictionary().ToDictionary(e => e.Key, e => e.Value);
            return Result<LoginResponse>.Failure(Error.Validation(errors));
        }

        // Both comparisons ALWAYS run (single '&', not '&&'), so response time never reveals which one failed.
        var usernameMatches = FixedTimeEquals(request.Username, _admin.Username);
        var passwordMatches = FixedTimeEquals(request.Password, _admin.Password);

        if (!(usernameMatches & passwordMatches))
        {
            // Never log the attempted username or password.
            _logger.LogWarning("Failed admin sign-in attempt");
            return Result<LoginResponse>.Failure(
                Error.Unauthorized("Auth.InvalidCredentials", "Invalid username or password."));
        }

        var token = _tokenService.CreateAdminToken(_admin.Username);
        _logger.LogInformation("Admin signed in");

        return Result<LoginResponse>.Success(new LoginResponse(token.Token, token.ExpiresAtUtc));
    }

    /// <summary>
    /// Compares two secrets in constant time. Hashing both to a fixed 32 bytes first means the
    /// comparison cannot leak the secret's length either.
    /// </summary>
    private static bool FixedTimeEquals(string provided, string expected) =>
        CryptographicOperations.FixedTimeEquals(
            SHA256.HashData(Encoding.UTF8.GetBytes(provided)),
            SHA256.HashData(Encoding.UTF8.GetBytes(expected)));
}
