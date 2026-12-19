using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Portfolio.Api.Extensions;
using Portfolio.Application.Contacts;
using Portfolio.Application.Contacts.Dtos;

namespace Portfolio.Api.Controllers;

/// <summary>
/// A controller should be THIN: receive the request, call one use case, translate the result to HTTP.
/// No business rules and no database code here.
/// </summary>
[ApiController]
[Route("api/contact-messages")]
public class ContactMessagesController : ControllerBase
{
    private readonly IContactMessageService _service;

    public ContactMessagesController(IContactMessageService service) => _service = service;

    /// <summary>Stores a message sent from the portfolio's contact form.</summary>
    [HttpPost]
    [EnableRateLimiting("contact-form")] // public endpoint: limit abuse per client IP
    [ProducesResponseType(typeof(ContactMessageResponse), StatusCodes.Status201Created)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Create(CreateContactMessageRequest request, CancellationToken cancellationToken)
    {
        var result = await _service.CreateAsync(request, cancellationToken);

        return result.IsSuccess
            ? StatusCode(StatusCodes.Status201Created, result.Value)
            : this.ToProblem(result.Error);
    }
}
