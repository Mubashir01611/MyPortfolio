using System.Threading.RateLimiting;
using Microsoft.OpenApi.Models;
using Portfolio.Api.Extensions;
using Portfolio.Api.Middleware;
using Portfolio.Application;
using Portfolio.Infrastructure;

var builder = WebApplication.CreateBuilder(args);

// ---------- Secrets & settings the admin area needs (the app REFUSES TO START without them) ----------
//
//   Setting             Local development                          Production (MonsterASP.NET: environment variables)
//   Jwt:Key             dotnet user-secrets (>= 32 chars, random)  Jwt__Key
//   Admin:Username      dotnet user-secrets                        Admin__Username
//   Admin:Password      dotnet user-secrets                        Admin__Password
//   Jwt:Issuer/Audience/ExpiryMinutes are NOT secret: they live in appsettings.json.
//   (In environment variables a double underscore "__" stands for the ":" of the setting name.)
//
// Never put these three values in a file that is committed to git.

// ---------- Services (the "what can this app do" part) ----------

builder.Services
    .AddApplication()                                  // use cases + validators
    .AddInfrastructure(builder.Configuration)          // EF Core / SQL Server + token issuing
    .AddAdminAuthentication(builder.Configuration);    // JWT bearer authentication for /api/admin/*

builder.Services.AddControllers(options =>
{
    // We validate with FluentValidation in the Application layer (one source of truth),
    // so switch off MVC's automatic "non-nullable string = [Required]" rule.
    options.SuppressImplicitRequiredAttributeForNonNullableReferenceTypes = true;
});

builder.Services.AddEndpointsApiExplorer();
builder.Services.AddSwaggerGen(options =>
{
    // Adds an "Authorize" button to /swagger: paste the token from POST /api/admin/login to call the admin endpoints.
    options.AddSecurityDefinition("Bearer", new OpenApiSecurityScheme
    {
        Type = SecuritySchemeType.Http,
        Scheme = "bearer",
        BearerFormat = "JWT",
        Description = "Paste the token returned by POST /api/admin/login (without the word 'Bearer').",
    });
    options.AddSecurityRequirement(new OpenApiSecurityRequirement
    {
        {
            new OpenApiSecurityScheme { Reference = new OpenApiReference { Type = ReferenceType.SecurityScheme, Id = "Bearer" } },
            Array.Empty<string>()
        },
    });
});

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
        .WithMethods("GET", "POST", "PUT", "DELETE") // PUT/DELETE: the admin inbox (mark read, delete)
        .AllowAnyHeader()));                         // includes "Authorization"

// Rate limiting (per client IP, 429 when exceeded).
builder.Services.AddRateLimiter(options =>
{
    options.RejectionStatusCode = StatusCodes.Status429TooManyRequests;

    // Public contact form: max 5 submissions per minute.
    options.AddPolicy("contact-form", httpContext => PerIpLimit(httpContext, permitLimit: 5));

    // Admin sign-in: max 5 attempts per minute, which makes password guessing impractical.
    options.AddPolicy("admin-login", httpContext => PerIpLimit(httpContext, permitLimit: 5));
});

// ---------- Request pipeline (the order here IS the order a request travels) ----------

var app = builder.Build();

app.UseExceptionHandler();      // first: catches anything thrown by the middleware below
app.UseStatusCodePages();       // 401/404/405... also come back as problem details

if (app.Environment.IsDevelopment())
{
    app.UseSwagger();
    app.UseSwaggerUI();
}

app.UseHttpsRedirection();
app.UseCors("Frontend");        // must run before the endpoints it protects
app.UseRateLimiter();
app.UseAuthentication();        // "who is this?": reads and checks the bearer token
app.UseAuthorization();         // "may they?": enforces [Authorize]; must come after UseAuthentication

app.MapControllers();
app.MapHealthChecks("/health"); // "is the app AND its database alive?"

app.Run();

static RateLimitPartition<string> PerIpLimit(HttpContext httpContext, int permitLimit) =>
    RateLimitPartition.GetFixedWindowLimiter(
        partitionKey: httpContext.Connection.RemoteIpAddress?.ToString() ?? "unknown",
        factory: _ => new FixedWindowRateLimiterOptions
        {
            PermitLimit = permitLimit,
            Window = TimeSpan.FromMinutes(1),
            QueueLimit = 0,
        });
