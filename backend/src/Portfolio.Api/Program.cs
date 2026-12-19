using System.Threading.RateLimiting;
using Portfolio.Api.Middleware;
using Portfolio.Application;
using Portfolio.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// ---------- Services (the "what can this app do" part) ----------

builder.Services
    .AddApplication()                                  // use cases + validators
    .AddInfrastructure(builder.Configuration);         // EF Core / SQL Server

builder.Services.AddControllers(options =>
{
    // We validate with FluentValidation in the Application layer (one source of truth),
    // so switch off MVC's automatic "non-nullable string = [Required]" rule.
    options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen();

// Errors -> consistent RFC 9457 JSON
builder.Services.AddProblemDetails();
builder.Services.AddExceptionHandler<GlobalExceptionHandler>();

// CORS: which website origins may call this API from a browser.
// Locally  -> appsettings.Development.json lists http://localhost:4200
// On server -> environment variable Cors__AllowedOrigins__0 = https://<your-site>.vercel.app
// Origin only (scheme + host [+ port]): no path, no trailing slash.
var allowedOrigins = (builder.Configuration.GetSection("Cors:AllowedOrigins").Get<string[]>() ?? [])
    .Select(o => o.TrimEnd('/'))
    .ToArray();

builder.Services.AddCors(options =>
    options.AddPolicy("Frontend", policy => policy
        .WithOrigins(allowedOrigins)
        .WithMethods("GET", "POST")
        .AllowAnyHeader()));

// Rate limiting: max 5 contact submissions per minute per client IP.
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;
    options.AddPolicy("contact-form", httpContext =>
        RateLimitPartition.GetFixedWindowLimiter(
            partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
            factory: _ => new FixedWindowRateLimiterOptions
            {
                PermitLimit = 5,
                Window = TimeSpan.FromMinutes(1),
                QueueLimit = 0,
            }));
});

// ---------- Request pipeline (the order here IS the order a request travels) ----------

var app = builder.Build();

app.UseExceptionHandler();      // first: catches anything thrown by the middleware below
app.UseStatusCodePages();       // 404/405... also come back as problem details

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("Frontend");        // must run before the endpoints it protects
app.UseRateLimiter();
app.UseAuthorization();

app.MapControllers();
app.MapHealthChecks("/health"); // "is the app AND its database alive?"

app.Run();
