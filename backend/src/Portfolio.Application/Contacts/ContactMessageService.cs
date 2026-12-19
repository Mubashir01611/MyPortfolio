using FluentValidation;
using Microsoft.Extensions.Logging;
using Portfolio.Application.Abstractions;
using Portfolio.Application.Common;
using Portfolio.Application.Contacts.Dtos;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Contacts;

/// <summary>
/// The use case "a visitor sends a message". It orchestrates: validate -> create entity ->
/// save -> map to the response DTO. It depends only on interfaces, so it is easy to unit test.
/// </summary>
public sealed class ContactMessageService : IContactMessageService
{
    private readonly IContactMessageRepository _repository;
    private readonly IUnitOfWork _unitOfWork;
    private readonly IValidator<CreateContactMessageRequest> _validator;
    private readonly TimeProvider _timeProvider;
    private readonly ILogger<ContactMessageService> _logger;

    public ContactMessageService(
        IContactMessageRepository repository,
        IUnitOfWork unitOfWork,
        IValidator<CreateContactMessageRequest> validator,
        TimeProvider timeProvider,
        ILogger<ContactMessageService> logger)
    {
        _repository = repository;
        _unitOfWork = unitOfWork;
        _validator = validator;
        _timeProvider = timeProvider;
        _logger = logger;
    }

    public async Task<Result<ContactMessageResponse>> CreateAsync(
        CreateContactMessageRequest request,
        CancellationToken cancellationToken = default)
    {
        var validation = await _validator.ValidateAsync(request, cancellationToken);
        if (!validation.IsValid)
        {
            var errors = validation.ToDictionary()
                .ToDictionary(e => e.Key, e => e.Value);
            return Result<ContactMessageResponse>.Failure(Error.Validation(errors));
        }

        var message = ContactMessage.Create(
            request.Name,
            request.Email,
            request.Subject,
            request.Message,
            _timeProvider.GetUtcNow().UtcDateTime);

        await _repository.AddAsync(message, cancellationToken);
        await _unitOfWork.SaveChangesAsync(cancellationToken);

        // Log the id only: never log personal data (name, e-mail, message text).
        _logger.LogInformation("Contact message {ContactMessageId} stored", message.Id);

        return Result<ContactMessageResponse>.Success(new ContactMessageResponse(message.Id, message.CreatedAtUtc));
    }
}
