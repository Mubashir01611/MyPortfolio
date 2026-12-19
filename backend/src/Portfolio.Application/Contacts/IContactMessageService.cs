using Portfolio.Application.Common;
using Portfolio.Application.Contacts.Dtos;

namespace Portfolio.Application.Contacts;

public interface IContactMessageService
{
    Task<Result<ContactMessageResponse>> CreateAsync(
        CreateContactMessageRequest request,
        CancellationToken cancellationToken = default);
}
