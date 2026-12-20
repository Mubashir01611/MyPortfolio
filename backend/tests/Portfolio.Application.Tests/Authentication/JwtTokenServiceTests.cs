using System.IdentityModel.Tokens.Jwt;
using FluentAssertions;
using Microsoft.Extensions.Options;
using Microsoft.Extensions.Time.Testing;
using Microsoft.IdentityModel.Tokens;
using Portfolio.Infrastructure.Authentication;

namespace Portfolio.Application.Tests.Authentication;

public class JwtTokenServiceTests
{
    private static readonly DateTimeOffset FixedNow = new(2030, 1, 1, 12, 0, 0, TimeSpan.Zero);

    private readonly JwtOptions _options = new()
    {
        Key = "unit-test-signing-key-that-is-at-least-32-chars-long",
        Issuer = "test-issuer",
        Audience = "test-audience",
        ExpiryMinutes = 45,
    };

    private readonly JwtTokenService _sut;

    public JwtTokenServiceTests()
    {
        // A fake clock: "now" never moves, so expiry assertions are exact and never flaky.
        _sut = new JwtTokenService(Options.Create(_options), new FakeTimeProvider(FixedNow));
    }

    private static JwtSecurityToken Read(string token) => new JwtSecurityTokenHandler().ReadJwtToken(token);

    // Rule: The token identifies the admin and says who issued it and for whom.
    // Why:  The API accepts a token only if issuer, audience and subject line up with what it expects.
    [Fact]
    public void CreateAdminToken_ContainsSubjectRoleIssuerAudienceAndUniqueId()
    {
        // Act
        var jwt = Read(_sut.CreateAdminToken("owner").Token);

        // Assert
        jwt.Subject.Should().Be("owner");
        jwt.Issuer.Should().Be("test-issuer");
        jwt.Audiences.Should().ContainSingle().Which.Should().Be("test-audience");
        jwt.Claims.Should().Contain(c => c.Type == "role" && c.Value == JwtTokenService.AdminRole);
        jwt.Id.Should().NotBeNullOrWhiteSpace();
    }

    // Rule: A token lives exactly ExpiryMinutes from "now" and the response reports the same moment.
    // Why:  The client uses ExpiresAtUtc to know when to ask for a fresh sign-in.
    // Note: JWT stores whole seconds, hence the comparison against the truncated expectation.
    [Fact]
    public void CreateAdminToken_ExpiresAfterConfiguredMinutes()
    {
        // Act
        var token = _sut.CreateAdminToken("owner");
        var jwt = Read(token.Token);

        // Assert
        var expected = FixedNow.UtcDateTime.AddMinutes(45);
        token.ExpiresAtUtc.Should().Be(expected);
        jwt.ValidTo.Should().Be(expected);
        jwt.ValidFrom.Should().Be(FixedNow.UtcDateTime);
    }

    // Rule: Every issued token has its own id (jti).
    [Fact]
    public void CreateAdminToken_CalledTwice_ProducesDifferentTokenIds()
    {
        // Act
        var first = Read(_sut.CreateAdminToken("owner").Token);
        var second = Read(_sut.CreateAdminToken("owner").Token);

        // Assert
        first.Id.Should().NotBe(second.Id);
    }

    // Rule: The token is signed with HS256 and only validates with the SAME key.
    // Why:  This is the whole security of the admin area: a token signed with any other key must be rejected.
    // Note: Validation runs on the real handler with the same strict parameters the API uses
    //       (issuer, audience, lifetime checked); the fake clock is inside the 45-minute validity window.
    [Fact]
    public void CreateAdminToken_ValidatesWithSameKeyAndFailsWithAnotherKey()
    {
        // Arrange
        var token = _sut.CreateAdminToken("owner").Token;
        TokenValidationParameters ParametersWithKey(string key) => new()
        {
            ValidateIssuer = true,
            ValidIssuer = "test-issuer",
            ValidateAudience = true,
            ValidAudience = "test-audience",
            ValidateIssuerSigningKey = true,
            IssuerSigningKey = new JwtOptions { Key = key }.CreateSigningKey(),
            ValidateLifetime = true,
            LifetimeValidator = (_, expires, _, _) => FixedNow.UtcDateTime < expires, // judged against the fake "now"
        };
        var handler = new JwtSecurityTokenHandler();

        // Act
        var withRightKey = () => handler.ValidateToken(token, ParametersWithKey(_options.Key), out _);
        var withWrongKey = () => handler.ValidateToken(token, ParametersWithKey("a-completely-different-key-also-32-chars-long!"), out _);

        // Assert
        withRightKey.Should().NotThrow();
        withWrongKey.Should().Throw<SecurityTokenSignatureKeyNotFoundException>();
        Read(token).SignatureAlgorithm.Should().Be(SecurityAlgorithms.HmacSha256);
    }
}

public class JwtOptionsValidatorTests
{
    private static JwtOptions Valid() => new()
    {
        Key = new string('k', JwtOptions.MinKeyLength),
        Issuer = "issuer",
        Audience = "audience",
        ExpiryMinutes = 60,
    };

    private static readonly JwtOptionsValidator Sut = new();

    // Rule: A complete configuration passes startup validation.
    [Fact]
    public void Validate_CompleteOptions_Succeeds() =>
        Sut.Validate(null, Valid()).Succeeded.Should().BeTrue();

    // Rule: The app refuses to start with a missing or too-short signing key.
    // Why:  A weak or empty HS256 key would let anyone forge admin tokens; failing at startup beats running insecurely.
    // Note: Rows = missing key, whitespace key, one character below the 32-char minimum (the boundary).
    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("0123456789012345678901234567890")] // 31 chars
    public void Validate_MissingOrShortKey_FailsWithReadableMessage(string key)
    {
        // Arrange
        var options = Valid();
        options.Key = key;

        // Act
        var result = Sut.Validate(null, options);

        // Assert
        result.Failed.Should().BeTrue();
        result.FailureMessage.Should().Contain("Jwt:Key");
    }

    // Rule: Issuer, audience and a positive expiry are mandatory too.
    [Fact]
    public void Validate_MissingIssuerAudienceAndZeroExpiry_ReportsEachProblem()
    {
        // Arrange
        var options = Valid();
        options.Issuer = "";
        options.Audience = "";
        options.ExpiryMinutes = 0;

        // Act
        var result = Sut.Validate(null, options);

        // Assert
        result.Failures.Should().HaveCount(3);
    }
}
