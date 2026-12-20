using FluentValidation;
using Portfolio.Application.Admin.Dtos;

namespace Portfolio.Application.Admin;

public sealed class LoginRequestValidator : AbstractValidator<LoginRequest>
{
    // Generous upper bounds: they only stop absurdly large payloads, they are not password policy.
    public const int MaxLength = 200;

    public LoginRequestValidator()
    {
        RuleFor(x => x.Username).NotEmpty().MaximumLength(MaxLength);
        RuleFor(x => x.Password).NotEmpty().MaximumLength(MaxLength);
    }
}
