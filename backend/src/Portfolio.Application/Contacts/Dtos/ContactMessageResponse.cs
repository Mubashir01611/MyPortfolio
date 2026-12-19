namespace Portfolio.Application.Contacts.Dtos;

/// <summary>What we send back (the "output DTO"): only what the client needs, nothing more.</summary>
public sealed record ContactMessageResponse(Guid Id, DateTime CreatedAtUtc);
