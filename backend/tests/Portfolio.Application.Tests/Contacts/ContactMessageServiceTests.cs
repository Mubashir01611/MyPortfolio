using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Time.Testing;
using Moq;
using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contacts;
using Portfolio.Application.Contacts.Dtos;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Tests.Contacts;

public class ContactMessageServiceTests
{
    private static readonly DateTimeOffset FixedNow = new(2030, 6, 1, 9, 30, 0, TimeSpan.Zero);

    private readonly Mock<IContactMessageRepository> _repository = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly ContactMessageService _sut;

    public ContactMessageServiceTests()
    {
        _sut = new ContactMessageService(
            _repository.Object,
            _unitOfWork.Object,
            new CreateContactMessageRequestValidator(),
            new FakeTimeProvider(FixedNow),
            NullLogger<ContactMessageService>.Instance);
    }

    private static CreateContactMessageRequest ValidRequest() => new()
    {
        Name = "  Ada Lovelace ",
        Email = "Ada@Example.COM ",
        Subject = "Project enquiry",
        Message = "I would like to talk about a project.",
    };

    // Rule: A valid contact form is stored (trimmed, e-mail lower-cased, stamped with "now", unread) and saved.
    // Why:  This is the portfolio's whole purpose: a lost or malformed enquiry is a lost client.
    // Note: The id in the response must be the id of the stored entity (the client may show it as a reference).
    [Fact]
    public async Task Create_ValidRequest_StoresNormalizedMessageSavesAndReturnsItsId()
    {
        // Arrange
        ContactMessage? stored = null;
        _repository
            .Setup(r => r.AddAsync(It.IsAny<ContactMessage>(), It.IsAny<CancellationToken>()))
            .Callback<ContactMessage, CancellationToken>((m, _) => stored = m)
            .Returns(Task.CompletedTask);

        // Act
        var result = await _sut.CreateAsync(ValidRequest());

        // Assert
        result.IsSuccess.Should().BeTrue();
        stored.Should().NotBeNull();
        stored!.Name.Should().Be("Ada Lovelace");
        stored.Email.Should().Be("ada@example.com");
        stored.CreatedAtUtc.Should().Be(FixedNow.UtcDateTime);
        stored.IsRead.Should().BeFalse();
        result.Value.Id.Should().Be(stored.Id);
        result.Value.CreatedAtUtc.Should().Be(FixedNow.UtcDateTime);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    // Rule: An invalid form is rejected with field-level errors and NOTHING is stored.
    // Why:  Validation is the only gate before the database; letting a bad row through corrupts the inbox.
    // Note: Rows are equivalence classes, one per rule: bad e-mail, too-short message (min 10),
    //       empty name, over-long subject.
    [Theory]
    [InlineData("name", "not-an-email", "Subject", "A long enough message.", "Email")]
    [InlineData("name", "a@b.com", "Subject", "too short", "Message")]
    [InlineData("", "a@b.com", "Subject", "A long enough message.", "Name")]
    [InlineData("name", "a@b.com", "ssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssssss", "A long enough message.", "Subject")]
    public async Task Create_InvalidRequest_ReturnsValidationErrorForThatFieldAndStoresNothing(
        string name, string email, string subject, string message, string expectedField)
    {
        // Arrange
        var request = new CreateContactMessageRequest { Name = name, Email = email, Subject = subject, Message = message };

        // Act
        var result = await _sut.CreateAsync(request);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Type.Should().Be(ErrorType.Validation);
        result.Error.ValidationErrors.Should().ContainKey(expectedField);
        _repository.Verify(r => r.AddAsync(It.IsAny<ContactMessage>(), It.IsAny<CancellationToken>()), Times.Never);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }
}
