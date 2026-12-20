namespace Portfolio.Domain.Entities;

/// <summary>
/// A message sent by a visitor through the contact form.
/// This is a Domain entity: it knows nothing about databases, HTTP or JSON.
/// </summary>
public class ContactMessage
{
    // Max lengths live here (the Domain owns the business rules). The Application layer's
    // validator and the database column definitions both reuse these constants, so the
    // same number is never typed in three places.
    public const int NameMaxLength = 100;
    public const int EmailMaxLength = 254;      // practical maximum length of an e-mail address
    public const int SubjectMaxLength = 150;
    public const int MessageMaxLength = 4000;

    // Private setters: the only way to change state is through the entity itself.
    public Guid Id { get; private set; }
    public string Name { get; private set; } = string.Empty;
    public string Email { get; private set; } = string.Empty;
    public string Subject { get; private set; } = string.Empty;
    public string Message { get; private set; } = string.Empty;
    public DateTime CreatedAtUtc { get; private set; }

    /// <summary>Has the site owner read this message yet? New messages start unread.</summary>
    public bool IsRead { get; private set; }

    // Required by EF Core to materialise rows. Private so nobody creates an invalid entity with it.
    private ContactMessage() { }

    /// <summary>The one and only way to create a new message (a "factory method").</summary>
    public static ContactMessage Create(string name, string email, string subject, string message, DateTime utcNow)
    {
        return new ContactMessage
        {
            Id = Guid.NewGuid(),
            Name = name.Trim(),
            Email = email.Trim().ToLowerInvariant(),
            Subject = subject.Trim(),
            Message = message.Trim(),
            CreatedAtUtc = utcNow,
            IsRead = false,
        };
    }

    /// <summary>Lets the owner flag the message as read or unread (an idempotent state change).</summary>
    public void SetRead(bool isRead) => IsRead = isRead;
}
