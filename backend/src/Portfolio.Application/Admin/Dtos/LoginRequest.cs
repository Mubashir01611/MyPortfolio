namespace Portfolio.Application.Admin.Dtos;

/// <summary>What the admin sends to sign in. Defaults are empty strings so a missing field is a validation error, not a crash.</summary>
public sealed record LoginRequest
{
    public string Username { get; init; } = string.Empty;
    public string Password { get; init; } = string.Empty;
}
