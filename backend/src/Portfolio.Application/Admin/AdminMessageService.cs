using FluentValidation;
using Microsoft.Extensions.Logging;
using Portfolio.Application.Abstractions;
using Portfolio.Application.Admin.Dtos;
using Portfolio.Application.Common;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Admin;

/// <summary>The owner's inbox: list the contact messages, mark one read/unread, delete one.</summary>
public sealed class AdminMessageService : IAdminMessageService
{
    private static readonly Error MessageNotFound =
        Error.NotFound("ContactMessage.NotFound", "The message was not found.");

    private readonly IContactMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<SetMessageReadRequest> _setReadValidator;
    private readonly ILogger<AdminMessageService> _logger;

    public AdminMessageService(
        IContactMessageRepository repository,
        IUnitOfWork unitOfWork,
        IValidator<SetMessageReadRequest> setReadValidator,
        ILogger<AdminMessageService> logger)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _setReadValidator = setReadValidator;
        _logger = logger;
    }

    public async Task<Result<IReadOnlyList<AdminMessageResponse>>> ListAsync(CancellationToken cancellationToken = default)
    {
        // The repository already returns newest first; mapping keeps that order.
        var messages = await _repository.ListNewestFirstAsync(cancellationToken);
        IReadOnlyList<AdminMessageResponse> response = messages.Select(ToResponse).ToList();
        return Result<IReadOnlyList<AdminMessageResponse>>.Success(response);
    }

    public async Task<Result> SetReadAsync(
        Guid id,
        SetMessageReadRequest request,
        CancellationToken cancellationToken = default)
    {
        var validation = await _setReadValidator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            var errors = validation.ToDictionary().ToDictionary(e => e.Key, e => e.Value);
            return Result.Failure(Error.Validation(errors));
        }

        var message = await _repository.GetByIdAsync(id, cancellationToken);
        if (message is null)
            return Result.Failure(MessageNotFound);

        message.SetRead(request.IsRead!.Value);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Contact message {ContactMessageId} marked read={IsRead}", id, request.IsRead);
        return Result.Success();
    }

    public async Task<Result> DeleteAsync(Guid id, CancellationToken cancellationToken = default)
    {
        var message = await _repository.GetByIdAsync(id, cancellationToken);
        if (message is null)
            return Result.Failure(MessageNotFound);

        _repository.Remove(message);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        _logger.LogInformation("Contact message {ContactMessageId} deleted", id);
        return Result.Success();
    }

    // Manual mapping (no AutoMapper): explicit and trivial to follow.
    private static AdminMessageResponse ToResponse(ContactMessage m) =>
        new(m.Id, m.Name, m.Email, m.Subject, m.Message, m.CreatedAtUtc, m.IsRead);
}
