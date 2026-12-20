namespace Portfolio.Application.Abstractions;

/// <summary>A freshly issued access token and the moment it stops being valid.</summary>
public sealed record AccessToken(string Token, DateTime ExpiresAtUtc);

/// <summary>
/// A "port" for issuing the admin's access token. The Application layer only needs "give me a
/// token for this user"; HOW it is signed (JWT, HS256, key, issuer) is an Infrastructure detail.
/// </summary>
public interface ITokenService
{
    AccessToken CreateAdminToken(string username);
}
