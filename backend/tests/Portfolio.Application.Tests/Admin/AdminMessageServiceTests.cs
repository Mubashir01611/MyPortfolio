using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Moq;
using Portfolio.Application.Abstractions;
using Portfolio.Application.Admin;
using Portfolio.Application.Admin.Dtos;
using Portfolio.Application.Common;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Tests.Admin;

public class AdminMessageServiceTests
{
    private static readonly DateTime Now = new(2030, 6, 1, 9, 0, 0, DateTimeKind.Utc);

    private readonly Mock<IContactMessageRepository> _repository = new();
    private readonly Mock<IUnitOfWork> _unitOfWork = new();
    private readonly AdminMessageService _sut;

    public AdminMessageServiceTests()
    {
        _sut = new AdminMessageService(
            _repository.Object,
            _unitOfWork.Object,
            new SetMessageReadRequestValidator(),
            NullLogger<AdminMessageService>.Instance);
    }

    private static ContactMessage NewMessage(string name = "Ada", DateTime? createdAt = null) =>
        ContactMessage.Create(name, "ada@example.com", "Hello", "A message of enough length.", createdAt ?? Now);

    // ═══════════════════════════════════════════════════════════════
    // ListAsync
    // ═══════════════════════════════════════════════════════════════

    // Rule: The inbox shows every message with all its fields, in the order the repository returns (newest first).
    // Why:  A reordered or lossy list would bury the newest enquiry, which is the one the owner must answer first.
    // Note: The newest message is deliberately FIRST in the repository result: newest-first is the repository's
    //       contract (its ORDER BY is an integration concern), and the service must not shuffle it.
    [Fact]
    public async Task List_WithMessages_MapsEveryFieldAndKeepsNewestFirstOrder()
    {
        // Arrange
        var newest = NewMessage("Newest", Now.AddHours(2));
        var oldest = NewMessage("Oldest", Now);
        oldest.SetRead(true);
        _repository
            .Setup(r => r.ListNewestFirstAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<ContactMessage> { newest, oldest });

        // Act
        var result = await _sut.ListAsync();

        // Assert
        result.IsSuccess.Should().BeTrue();
        result.Value.Select(m => m.Name).Should().ContainInOrder("Newest", "Oldest");
        result.Value[0].Should().Be(new AdminMessageResponse(
            newest.Id, "Newest", "ada@example.com", "Hello", "A message of enough length.", Now.AddHours(2), IsRead: false));
        result.Value[1].IsRead.Should().BeTrue();
    }

    // Rule: An empty inbox is a success with an empty list, not an error.
    [Fact]
    public async Task List_NoMessages_ReturnsEmptyList()
    {
        // Arrange
        _repository
            .Setup(r => r.ListNewestFirstAsync(It.IsAny<CancellationToken>()))
            .ReturnsAsync(new List<ContactMessage>());

        // Act
        var result = await _sut.ListAsync();

        // Assert
        result.IsSuccess.Should().BeTrue();
        result.Value.Should().BeEmpty();
    }

    // ═══════════════════════════════════════════════════════════════
    // SetReadAsync
    // ═══════════════════════════════════════════════════════════════

    // Rule: Marking a message read changes it and saves it.
    // Why:  If the flag changed in memory but was never saved, the inbox would show it unread again after a refresh.
    // Note: Starts unread (the default for a new message), so the change is observable.
    [Fact]
    public async Task SetRead_ExistingMessage_UpdatesFlagAndSaves()
    {
        // Arrange
        var message = NewMessage();
        _repository.Setup(r => r.GetByIdAsync(message.Id, It.IsAny<CancellationToken>())).ReturnsAsync(message);

        // Act
        var result = await _sut.SetReadAsync(message.Id, new SetMessageReadRequest { IsRead = true });

        // Assert
        result.IsSuccess.Should().BeTrue();
        message.IsRead.Should().BeTrue();
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    // Rule: A message can be marked unread again.
    [Fact]
    public async Task SetRead_FalseOnReadMessage_MarksItUnread()
    {
        // Arrange
        var message = NewMessage();
        message.SetRead(true);
        _repository.Setup(r => r.GetByIdAsync(message.Id, It.IsAny<CancellationToken>())).ReturnsAsync(message);

        // Act
        var result = await _sut.SetReadAsync(message.Id, new SetMessageReadRequest { IsRead = false });

        // Assert
        result.IsSuccess.Should().BeTrue();
        message.IsRead.Should().BeFalse();
    }

    // Rule: Marking an unknown message is NotFound and nothing is saved.
    // Note: GetByIdAsync is not set up, so the loose mock returns null: exactly "no such row".
    [Fact]
    public async Task SetRead_UnknownMessage_ReturnsNotFoundAndDoesNotSave()
    {
        // Act
        var result = await _sut.SetReadAsync(Guid.NewGuid(), new SetMessageReadRequest { IsRead = true });

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Type.Should().Be(ErrorType.NotFound);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    // Rule: A body without isRead is rejected instead of being read as "false".
    // Why:  Otherwise a client bug sending {} would silently mark messages unread.
    [Fact]
    public async Task SetRead_MissingIsRead_ReturnsValidationErrorAndDoesNotSave()
    {
        // Arrange
        var message = NewMessage();
        _repository.Setup(r => r.GetByIdAsync(message.Id, It.IsAny<CancellationToken>())).ReturnsAsync(message);

        // Act
        var result = await _sut.SetReadAsync(message.Id, new SetMessageReadRequest());

        // Assert
        result.Error.Type.Should().Be(ErrorType.Validation);
        message.IsRead.Should().BeFalse();
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }

    // ═══════════════════════════════════════════════════════════════
    // DeleteAsync
    // ═══════════════════════════════════════════════════════════════

    // Rule: Deleting removes exactly that message and saves.
    // Why:  Remove() only marks the row; without the save the message would reappear on the next list.
    [Fact]
    public async Task Delete_ExistingMessage_RemovesItAndSaves()
    {
        // Arrange
        var message = NewMessage();
        _repository.Setup(r => r.GetByIdAsync(message.Id, It.IsAny<CancellationToken>())).ReturnsAsync(message);

        // Act
        var result = await _sut.DeleteAsync(message.Id);

        // Assert
        result.IsSuccess.Should().BeTrue();
        _repository.Verify(r => r.Remove(message), Times.Once);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Once);
    }

    // Rule: Deleting an unknown message is NotFound, and nothing is removed or saved.
    [Fact]
    public async Task Delete_UnknownMessage_ReturnsNotFoundAndChangesNothing()
    {
        // Act
        var result = await _sut.DeleteAsync(Guid.NewGuid());

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Type.Should().Be(ErrorType.NotFound);
        _repository.Verify(r => r.Remove(It.IsAny<ContactMessage>()), Times.Never);
        _unitOfWork.Verify(u => u.SaveChangesAsync(It.IsAny<CancellationToken>()), Times.Never);
    }
}
