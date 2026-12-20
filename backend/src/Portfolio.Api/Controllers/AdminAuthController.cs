using Microsoft.AspNetCore.Authorization;
using Microsoft.AspNetCore.Mvc;
using Microsoft.AspNetCore.RateLimiting;
using Portfolio.Api.Extensions;
using Portfolio.Application.Admin;
using Portfolio.Application.Admin.Dtos;

namespace Portfolio.Api.Controllers;

/// <summary>The owner signs in here and receives a token for the /api/admin/messages endpoints.</summary>
[ApiController]
[AllowAnonymous] // the one admin route that must work without a token
[Route("api/admin/login")]
public class AdminAuthController : ControllerBase
{
    private readonly IAdminAuthService _service;

    public AdminAuthController(IAdminAuthService service) => _service = service;

    [HttpPost]
    [EnableRateLimiting("admin-login")] // slows down password guessing: 5 attempts per minute per client IP
    [ProducesResponseType(typeof(LoginResponse), StatusCodes.Status200OK)]
    [ProducesResponseType(typeof(ValidationProblemDetails), StatusCodes.Status400BadRequest)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status401Unauthorized)]
    [ProducesResponseType(typeof(ProblemDetails), StatusCodes.Status429TooManyRequests)]
    public async Task<IActionResult> Login(LoginRequest request, CancellationToken cancellationToken)
    {
        var result = await _service.LoginAsync(request, cancellationToken);

        return result.IsSuccess ? Ok(result.Value) : this.ToProblem(result.Error);
    }
}
