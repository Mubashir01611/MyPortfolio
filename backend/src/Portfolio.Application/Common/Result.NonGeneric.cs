namespace Portfolio.Application.Common;

/// <summary>
/// The outcome of a use case that returns nothing on success (update, delete):
/// it either worked or carries an <see cref="Error"/>. Same idea as <see cref="Result{T}"/>.
/// </summary>
public sealed class Result
{
    private readonly Error? _error;

    private Result() { IsSuccess = true; }
    private Result(Error error) { _error = error; }

    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;

    public Error Error => IsFailure
        ? _error!
        : throw new InvalidOperationException("A successful result has no error.");

    public static Result Success() => new();
    public static Result Failure(Error error) => new(error);
}
