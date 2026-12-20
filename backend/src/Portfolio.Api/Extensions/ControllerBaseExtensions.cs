using Microsoft.AspNetCore.Mvc;
using Portfolio.Application.Common;

namespace Portfolio.Api.Extensions;

public static class ControllerBaseExtensions
{
    /// <summary>
    /// The single place that translates an Application <see cref="Error"/> into an HTTP response.
    /// Every failure leaves the API as an RFC 9457 "problem details" JSON, so clients (our Angular app)
    /// can handle all errors in one consistent way.
    /// </summary>
    public static IActionResult ToProblem(this ControllerBase controller, Error error)
    {
        switch (error.Type)
        {
            case ErrorType.Validation:
                // Field names are camelCased so they match the JSON the client sent ("email", not "Email").
                var errors = (error.ValidationErrors ?? new Dictionary<string, string[]>())
                    .ToDictionary(e => ToCamelCase(e.Key), e => e.Value);
                return controller.ValidationProblem(new ValidationProblemDetails(errors));

            case ErrorType.NotFound:
                return controller.Problem(error.Description, statusCode: StatusCodes.Status404NotFound, title: error.Code);

            case ErrorType.Unauthorized:
                return controller.Problem(error.Description, statusCode: StatusCodes.Status401Unauthorized, title: error.Code);

            case ErrorType.Conflict:
                return controller.Problem(error.Description, statusCode: StatusCodes.Status409Conflict, title: error.Code);

            default:
                return controller.Problem(statusCode: StatusCodes.Status500InternalServerError, title: "An unexpected error occurred.");
        }
    }

    private static string ToCamelCase(string value) =>
        string.IsNullOrEmpty(value) ? value : char.ToLowerInvariant(value[0]) + value[1..];
}
