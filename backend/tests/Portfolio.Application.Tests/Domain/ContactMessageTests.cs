using FluentAssertions;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Tests.Domain;

public class ContactMessageTests
{
    private static ContactMessage New() =>
        ContactMessage.Create("Ada", "ada@example.com", "Hi", "A message of enough length.", DateTime.UnixEpoch);

    // Rule: A new message starts unread.
    // Why:  "Unread" is how the owner finds enquiries they have not answered yet.
    [Fact]
    public void Create_NewMessage_IsUnread() => New().IsRead.Should().BeFalse();

    // Rule: SetRead flips the flag in both directions and is idempotent.
    [Fact]
    public void SetRead_TogglesAndIsIdempotent()
    {
        // Arrange
        var message = New();

        // Act / Assert
        message.SetRead(true);
        message.SetRead(true);
        message.IsRead.Should().BeTrue();

        message.SetRead(false);
        message.IsRead.Should().BeFalse();
    }
}
