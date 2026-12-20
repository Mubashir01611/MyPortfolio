namespace Portfolio.Application.Admin.Dtos;

/// <summary>The access token the client sends back as "Authorization: Bearer ..." and when it expires.</summary>
public sealed record LoginResponse(string Token, DateTime ExpiresAtUtc);
