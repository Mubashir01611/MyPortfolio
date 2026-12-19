using FluentValidation;
using Microsoft.Extensions.DependencyInjection;
using Portfolio.Application.Contacts;

namespace Portfolio.Application;

public static class DependencyInjection
{
    /// <summary>Registers everything this layer provides. Called once from Program.cs.</summary>
    public static IServiceCollection AddApplication(this IServiceCollection services)
    {
        // Finds and registers every AbstractValidator<T> in this assembly automatically.
        services.AddValidatorsFromAssembly(typeof(DependencyInjection).Assembly);

        services.AddScoped<IContactMessageService, ContactMessageService>();
        return services;
    }
}
