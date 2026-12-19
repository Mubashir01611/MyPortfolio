using System.Runtime.InteropServices;
using Microsoft.AspNetCore.Mvc;

namespace Portfolio.Api.Controllers;

/// <summary>
/// A tiny "is the server alive?" endpoint. It also echoes back facts about the server and
/// about the request it received, so we can SEE each hop of the journey
/// (browser -> IIS -> ASP.NET Core) in the response.
/// </summary>
[ApiController]
[Route("api/[controller]")] // [controller] = "Ping"  ->  GET /api/ping
public class PingController : ControllerBase
{
    private readonly IWebHostEnvironment _env;

    public PingController(IWebHostEnvironment env) => _env = env;

    [HttpGet]
    public IActionResult Get()
    {
        return Ok(new
        {
            message = "pong",
            serverTimeUtc = DateTime.UtcNow,

            // Where is this code running?
            server = new
            {
                environment = _env.EnvironmentName,                       // Development locally, Production on the host
                framework = RuntimeInformation.FrameworkDescription,      // e.g. ".NET 8.0.x"
                os = RuntimeInformation.OSDescription,
                processArchitecture = RuntimeInformation.ProcessArchitecture.ToString(),
            },

            // What did the server actually receive?
            request = new
            {
                method = Request.Method,
                scheme = Request.Scheme,                                  // http or https (as seen by the app)
                host = Request.Host.Value,                                // which domain the browser asked for
                path = Request.Path.Value,
                origin = Request.Headers.Origin.ToString(),               // set by the browser on cross-origin calls (CORS!)
                userAgent = Request.Headers.UserAgent.ToString(),
            }
        });
    }
}
