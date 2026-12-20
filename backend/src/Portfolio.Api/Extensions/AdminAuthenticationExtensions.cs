using Microsoft.AspNetCore.Authentication.JwtBearer;
using Microsoft.Extensions.Options;
using Microsoft.IdentityModel.Tokens;
using Portfolio.Application.Admin;
using Portfolio.Infrastructure.Authentication;

namespace Portfolio.Api.Extensions;

public static class AdminAuthenticationExtensions
{
    /// <summary>
    /// Wires up everything the admin area needs: the settings (validated when the app STARTS, so a
    /// missing secret stops the app with a clear message instead of failing on the first request)
    /// and JWT bearer authentication, which checks the "Authorization: Bearer ..." header.
    /// </summary>
    public static IServiceCollection AddAdminAuthentication(this IServiceCollection services, IConfiguration configuration)
    {
        services.AddOptions<AdminOptions>()
            .Bind(configuration.GetSection(AdminOptions.SectionName))
            .ValidateOnStart();

        services.AddOptions<JwtOptions>()
            .Bind(configuration.GetSection(JwtOptions.SectionName))
            .ValidateOnStart();

        services.AddAuthentication(JwtBearerDefaults.AuthenticationScheme).AddJwtBearer();

        // Configured through IOptions<JwtOptions> so the key is read from the same validated settings the token service signs with.
        services.AddOptions<JwtBearerOptions>(JwtBearerDefaults.AuthenticationScheme)
            .Configure<IOptions<JwtOptions>>((bearer, jwtOptions) =>
            {
                var jwt = jwtOptions.Value;

                bearer.MapInboundClaims = false; // keep claim names as issued ("sub", "role") instead of the legacy long URIs
                bearer.TokenValidationParameters = new TokenValidationParameters
                {
                    ValidateIssuer = true,
                    ValidIssuer = jwt.Issuer,
                    ValidateAudience = true,
                    ValidAudience = jwt.Audience,
                    ValidateLifetime = true,
                    RequireExpirationTime = true,
                    ValidateIssuerSigningKey = true,
                    IssuerSigningKey = jwt.CreateSigningKey(),
                    ValidAlgorithms = [SecurityAlgorithms.HmacSha256], // refuse tokens claiming another algorithm (e.g. "none")
                    ClockSkew = TimeSpan.FromSeconds(30),               // default is 5 minutes: far too lenient for a 60-minute token
                    NameClaimType = "sub",
                    RoleClaimType = "role",
                };
            });

        services.AddAuthorization();

        return services;
    }
}
