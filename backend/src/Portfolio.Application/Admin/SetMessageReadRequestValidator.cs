using FluentValidation;
using Portfolio.Application.Admin.Dtos;

namespace Portfolio.Application.Admin;

public sealed class SetMessageReadRequestValidator : AbstractValidator<SetMessageReadRequest>
{
    public SetMessageReadRequestValidator()
    {
        RuleFor(x => x.IsRead).NotNull();
    }
}
