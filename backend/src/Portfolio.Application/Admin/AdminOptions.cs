using Microsoft.Extensions.Options;

namespace Portfolio.Application.Admin;

/// <summary>
/// The single admin account (the site owner). Values come from configuration, NEVER from git:
/// user-secrets locally, the Admin__Username / Admin__Password environment variables on the server.
/// </summary>
public sealed class AdminOptions
{
    public const string SectionName = "Admin";

    public string Username { get; set; } = string.Empty;
    public string Password { get; set; } = string.Empty;
}

/// <summary>Makes the app refuse to start (with a readable message) when the admin account is not configured.</summary>
public sealed class AdminOptionsValidator : IValidateOptions<AdminOptions>
{
    public ValidateOptionsResult Validate(string? name, AdminOptions options)
    {
        var failures = new List<string>();

        if (string.IsNullOrWhiteSpace(options.Username))
            failures.Add("Admin:Username is not configured (set the Admin__Username environment variable or a user-secret).");

        if (string.IsNullOrWhiteSpace(options.Password))
            failures.Add("Admin:Password is not configured (set the Admin__Password environment variable or a user-secret).");

        return failures.Count == 0 ? ValidateOptionsResult.Success : ValidateOptionsResult.Fail(failures);
    }
}
