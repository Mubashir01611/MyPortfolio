namespace Portfolio.Application.Admin.Dtos;

/// <summary>
/// Nullable on purpose: a body like {} must be rejected (400), not silently treated as "mark unread".
/// </summary>
public sealed record SetMessageReadRequest
{
    public bool? IsRead { get; init; }
}
