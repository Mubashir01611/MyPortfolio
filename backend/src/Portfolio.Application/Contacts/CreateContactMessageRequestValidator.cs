using FluentValidation;
using Portfolio.Application.Contacts.Dtos;
using Portfolio.Domain.Entities;

namespace Portfolio.Application.Contacts;

public sealed class CreateContactMessageRequestValidator : AbstractValidator<CreateContactMessageRequest>
{
    public CreateContactMessageRequestValidator()
    {
        RuleFor(x => x.Name)
            .NotEmpty()
            .MaximumLength(ContactMessage.NameMaxLength);

        RuleFor(x => x.Email)
            .NotEmpty()
            .MaximumLength(ContactMessage.EmailMaxLength)
            .EmailAddress();

        RuleFor(x => x.Subject)
            .NotEmpty()
            .MaximumLength(ContactMessage.SubjectMaxLength);

        RuleFor(x => x.Message)
            .NotEmpty()
            .MinimumLength(10)
            .MaximumLength(ContactMessage.MessageMaxLength);
    }
}
