using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Portfolio.Api.Extensions;
using Portfolio.Application.Admin;
using Portfolio.Application.Admin.Dtos;

namespace Portfolio.Api.Controllers;

/// <summary>The owner's inbox. [Authorize] on the class protects EVERY action in it: no token = 401.</summary>
[ApiController]
[Authorize]
[Route("api/admin/messages")]
public class AdminMessagesController : ControllerBase
{
    private readonly IAdminMessageService _service;

    public AdminMessagesController(IAdminMessageService service) => _service = service;

    /// <summary>All contact messages, newest first.</summary>
    [HttpGet]
    [ProducesResponseType(typeof(IReadOnlyList<AdminMessageResponse>), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    public async Task<IActionResult> List(CancellationToken cancellationToken)
    {
        var result = await _service.ListAsync(cancellationToken);

        return result.IsSuccess ? Ok(result.Value) : this.ToProblem(result.Error);
    }

    /// <summary>Marks a message read or unread.</summary>
    [HttpPut("{id:guid}/read")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> SetRead(Guid id, SetMessageReadRequest request, CancellationToken cancellationToken)
    {
        var result = await _service.SetReadAsync(id, request, cancellationToken);

        return result.IsSuccess ? NoContent() : this.ToProblem(result.Error);
    }

    /// <summary>Permanently deletes a message.</summary>
    [HttpDelete("{id:guid}")]
    [ProducesResponseType(StatusCodes.Status204NoContent)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status404NotFound)]
    public async Task<IActionResult> Delete(Guid id, CancellationToken cancellationToken)
    {
        var result = await _service.DeleteAsync(id, cancellationToken);

        return result.IsSuccess ? NoContent() : this.ToProblem(result.Error);
    }
}
