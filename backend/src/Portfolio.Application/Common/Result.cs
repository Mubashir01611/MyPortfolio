namespace Portfolio.Application.Common;

/// <summary>
/// The outcome of a use case: either a value or an <see cref="Error"/>.
/// Expected failures (bad input, not found) are returned, not thrown: exceptions are kept
/// for the unexpected (a crashed database, a bug). That keeps the flow explicit and fast.
/// </summary>
public sealed class Result<T>
{
    private readonly T? _value;
    private readonly Error? _error;

    private Result(T value) { _value = value; IsSuccess = true; }
    private Result(Error error) { _error = error; }

    public bool IsSuccess { get; }
    public bool IsFailure => !IsSuccess;

    public T Value => IsSuccess
        ? _value!
        : throw new InvalidOperationException("A failed result has no value.");

    public Error Error => IsFailure
        ? _error!
        : throw new InvalidOperationException("A successful result has no error.");

    public static Result<T> Success(T value) => new(value);
    public static Result<T> Failure(Error error) => new(error);
}
