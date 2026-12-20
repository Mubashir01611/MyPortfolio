namespace Portfolio.Application.Common;

public enum ErrorType
{
    Validation,
    NotFound,
    Unauthorized,
    Conflict,
    Unexpected,
}

/// <summary>
/// Describes WHY an operation failed, without knowing anything about HTTP.
/// The Api layer decides how to translate each <see cref="ErrorType"/> into a status code.
/// </summary>
public sealed record Error(
    ErrorType Type,
    string Code,
    string Description,
    IReadOnlyDictionary<string, string[]>? ValidationErrors = null)
{
    public static Error Validation(IReadOnlyDictionary<string, string[]> errors) =>
        new(ErrorType.Validation, "Validation.Failed", "One or more validation errors occurred.", errors);

    public static Error NotFound(string code, string description) => new(ErrorType.NotFound, code, description);

    public static Error Unauthorized(string code, string description) => new(ErrorType.Unauthorized, code, description);

    public static Error Conflict(string code, string description) => new(ErrorType.Conflict, code, description);
}
