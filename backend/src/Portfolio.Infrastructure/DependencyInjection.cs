using Microsoft.EntityFrameworkCore;
using Microsoft.Extensions.Configuration;
using Microsoft.Extensions.DependencyInjection;
using Microsoft.Extensions.DependencyInjection.Extensions;
using Microsoft.Extensions.Options;
using Portfolio.Application.Abstractions;
using Portfolio.Infrastructure.Authentication;
using Portfolio.Infrastructure.Persistence;
using Portfolio.Infrastructure.Persistence.Repositories;

namespace Portfolio.Infrastructure;

public static class DependencyInjection
{
    public static IServiceCollection AddInfrastructure(this IServiceCollection services, IConfiguration configuration)
    {
        // Comes from user-secrets / appsettings.Development.json locally, and from the
        // ConnectionStrings__DefaultConnection environment variable on the server. Never from git.
        var connectionString = configuration.GetConnectionString("DefaultConnection")
            ?? throw new InvalidOperationException("Connection string 'DefaultConnection' is not configured.");

        services.AddDbContext<PortfolioDbContext>(options =>
            options.UseSqlServer(connectionString, sql => sql.EnableRetryOnFailure())); // retries transient network/SQL hiccups

        services.AddScoped<IUnitOfWork>(sp => sp.GetRequiredService<PortfolioDbContext>());
        services.AddScoped<IContactMessageRepository, ContactMessageRepository>();

        // Admin sign-in: token issuing + a startup check of the Jwt settings (the binding itself is in Program.cs).
        services.AddSingleton<ITokenService, JwtTokenService>();
        services.AddSingleton<IValidateOptions<JwtOptions>, JwtOptionsValidator>();

        services.TryAddSingleton(TimeProvider.System); // injectable clock: tests can swap it for a fake

        services.AddHealthChecks().AddDbContextCheck<PortfolioDbContext>("database");

        return services;
    }
}
