using System.Text;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;

namespace Portfolio.Infrastructure.Authentication;

/// <summary>
/// How access tokens are signed and checked. Issuer/Audience/ExpiryMinutes are plain settings in
/// appsettings.json; the signing <see cref="Key"/> is a SECRET: user-secrets locally, the Jwt__Key
/// environment variable on the server. Never commit it.
/// </summary>
public sealed class JwtOptions
{
    public const string SectionName = "Jwt";

    /// <summary>HS256 needs a key of at least 256 bits = 32 bytes. Shorter keys are rejected at startup.</summary>
    public const int MinKeyLength = 32;

    public string Key { get; set; } = string.Empty;
    public string Issuer { get; set; } = string.Empty;
    public string Audience { get; set; } = string.Empty;
    public int ExpiryMinutes { get; set; } = 60;

    public SymmetricSecurityKey CreateSigningKey() => new(Encoding.UTF8.GetBytes(Key));
}

/// <summary>Makes the app refuse to start (with a readable message) when JWT settings are missing or weak.</summary>
public sealed class JwtOptionsValidator : IValidateOptions<JwtOptions>
{
    public ValidateOptionsResult Validate(string? name, JwtOptions options)
    {
        var failures = new List<string>();

        if (string.IsNullOrWhiteSpace(options.Key))
            failures.Add("Jwt:Key is not configured (set the Jwt__Key environment variable or a user-secret).");
        else if (options.Key.Length < JwtOptions.MinKeyLength)
            failures.Add($"Jwt:Key is too short: it needs at least {JwtOptions.MinKeyLength} characters.");

        if (string.IsNullOrWhiteSpace(options.Issuer))
            failures.Add("Jwt:Issuer is not configured.");

        if (string.IsNullOrWhiteSpace(options.Audience))
            failures.Add("Jwt:Audience is not configured.");

        if (options.ExpiryMinutes <= 0)
            failures.Add("Jwt:ExpiryMinutes must be greater than zero.");

        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }
}
