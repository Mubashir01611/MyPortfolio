using FluentAssertions;
using Microsoft.Extensions.Logging.Abstractions;
using Microsoft.Extensions.Options;
using Moq;
using Portfolio.Application.Abstractions;
using Portfolio.Application.Admin;
using Portfolio.Application.Admin.Dtos;
using Portfolio.Application.Common;

namespace Portfolio.Application.Tests.Admin;

public class AdminAuthServiceTests
{
    private const string AdminUsername = "owner";
    private const string AdminPassword = "correct-horse-battery-staple";

    private static readonly DateTime TokenExpiry = new(2030, 1, 1, 12, 0, 0, DateTimeKind.Utc);

    private readonly Mock<ITokenService> _tokenService = new();
    private readonly AdminAuthService _sut;

    public AdminAuthServiceTests()
    {
        _tokenService
            .Setup(t => t.CreateAdminToken(It.IsAny<string>()))
            .Returns(new AccessToken("signed.jwt.token", TokenExpiry));

        // The real validator is used on purpose: it lives inside our boundary, only the token signing is faked.
        _sut = new AdminAuthService(
            Options.Create(new AdminOptions { Username = AdminUsername, Password = AdminPassword }),
            _tokenService.Object,
            new LoginRequestValidator(),
            NullLogger<AdminAuthService>.Instance);
    }

    // Rule: The configured owner credentials sign in and receive a token plus its expiry.
    // Why:  This is the only door to the inbox; if it stops opening, the owner is locked out of their messages.
    // Note: The token is issued for the CONFIGURED username, not echoed from the request.
    [Fact]
    public async Task Login_CorrectCredentials_ReturnsTokenAndExpiry()
    {
        // Arrange
        var request = new LoginRequest { Username = AdminUsername, Password = AdminPassword };

        // Act
        var result = await _sut.LoginAsync(request);

        // Assert
        result.IsSuccess.Should().BeTrue();
        result.Value.Token.Should().Be("signed.jwt.token");
        result.Value.ExpiresAtUtc.Should().Be(TokenExpiry);
        _tokenService.Verify(t => t.CreateAdminToken(AdminUsername), Times.Once);
    }

    // Rule: Wrong username and wrong password are indistinguishable to the caller.
    // Why:  Different errors would tell an attacker which half of the guess was right.
    // Note: Each row gets the right half of the credentials wrong in a different way; the
    //       case-changed row proves the comparison is case-sensitive.
    [Theory]
    [InlineData("someone-else", AdminPassword)]   // wrong username only
    [InlineData(AdminUsername, "wrong-password")] // wrong password only
    [InlineData("someone-else", "wrong-password")] // both wrong
    [InlineData("OWNER", AdminPassword)]          // case differs
    public async Task Login_WrongCredentials_ReturnsSameUnauthorizedErrorAndNoToken(string username, string password)
    {
        // Arrange
        var request = new LoginRequest { Username = username, Password = password };

        // Act
        var result = await _sut.LoginAsync(request);

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Type.Should().Be(ErrorType.Unauthorized);
        result.Error.Code.Should().Be("Auth.InvalidCredentials");
        result.Error.Description.Should().Be("Invalid username or password.");
        _tokenService.Verify(t => t.CreateAdminToken(It.IsAny<string>()), Times.Never);
    }

    // Rule: Empty fields are a validation problem (400), not an authentication failure (401).
    // Why:  The client can tell "you forgot a field" from "your credentials are wrong".
    // Note: Rows are equivalence classes: empty, whitespace-only, and a field over the length cap.
    [Theory]
    [InlineData("", "")]
    [InlineData("   ", AdminPassword)]
    [InlineData(AdminUsername, "")]
    public async Task Login_MissingFields_ReturnsValidationErrorAndNoToken(string username, string password)
    {
        // Act
        var result = await _sut.LoginAsync(new LoginRequest { Username = username, Password = password });

        // Assert
        result.IsFailure.Should().BeTrue();
        result.Error.Type.Should().Be(ErrorType.Validation);
        result.Error.ValidationErrors.Should().NotBeNullOrEmpty();
        _tokenService.Verify(t => t.CreateAdminToken(It.IsAny<string>()), Times.Never);
    }

    // Rule: Absurdly long input is rejected before any hashing or comparison happens.
    // Why:  It caps the work a single anonymous request can force on the server.
    [Fact]
    public async Task Login_PasswordOverMaxLength_ReturnsValidationError()
    {
        // Arrange
        var request = new LoginRequest
        {
            Username = AdminUsername,
            Password = new string('x', LoginRequestValidator.MaxLength + 1),
        };

        // Act
        var result = await _sut.LoginAsync(request);

        // Assert
        result.Error.Type.Should().Be(ErrorType.Validation);
        result.Error.ValidationErrors.Should().ContainKey("Password");
    }
}
