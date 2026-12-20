namespace Portfolio.Application.Admin.Dtos;

/// <summary>A contact message as the admin inbox shows it (includes personal data: only ever sent to an authenticated admin).</summary>
public sealed record AdminMessageResponse(
    Guid Id,
    string Name,
    string Email,
    string Subject,
    string Message,
    DateTime CreatedAtUtc,
    bool IsRead);
