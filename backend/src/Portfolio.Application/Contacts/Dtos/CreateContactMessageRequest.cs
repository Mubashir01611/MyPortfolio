namespace Portfolio.Application.Contacts.Dtos;

/// <summary>
/// What the client sends (the "input DTO"). It is NOT the database entity: the API contract
/// can change without touching the table, and clients can never set fields like Id or CreatedAtUtc.
/// Defaults are empty strings so a missing JSON field is caught by the validator, not by a null crash.
/// </summary>
public sealed record CreateContactMessageRequest
{
    public string Name { get; init; } = string.Empty;
    public string Email { get; init; } = string.Empty;
    public string Subject { get; init; } = string.Empty;
    public string Message { get; init; } = string.Empty;
}
