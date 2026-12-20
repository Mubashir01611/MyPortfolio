using Microsoft.EntityFrameworkCore;
using Microsoft.EntityFrameworkCore.Metadata.Builders;
using Portfolio.Domain.Entities;

namespace Portfolio.Infrastructure.Persistence.Configurations;

/// <summary>
/// Table/column rules live here (Fluent API), NOT as attributes on the entity, so the Domain
/// stays free of database concerns.
/// </summary>
internal sealed class ContactMessageConfiguration : IEntityTypeConfiguration<ContactMessage>
{
    public void Configure(EntityTypeBuilder<ContactMessage> builder)
    {
        builder.ToTable("ContactMessages");

        builder.HasKey(x => x.Id);
        builder.Property(x => x.Id).ValueGeneratedNever(); // the Domain generates the Guid

        builder.Property(x => x.Name).IsRequired().HasMaxLength(ContactMessage.NameMaxLength);
        builder.Property(x => x.Email).IsRequired().HasMaxLength(ContactMessage.EmailMaxLength);
        builder.Property(x => x.Subject).IsRequired().HasMaxLength(ContactMessage.SubjectMaxLength);
        builder.Property(x => x.Message).IsRequired().HasMaxLength(ContactMessage.MessageMaxLength);
        // datetime2 has no time zone, so EF reads it back as "Kind = Unspecified" and JSON loses the trailing "Z";
        // a browser would then read the time as LOCAL. This marks every value read from the database as UTC.
        builder.Property(x => x.CreatedAtUtc).IsRequired()
            .HasConversion(v => v, v => DateTime.SpecifyKind(v, DateTimeKind.Utc));
        builder.Property(x => x.IsRead).IsRequired().HasDefaultValue(false); // rows that existed before this column are "unread"

        // The admin inbox lists newest-first, so this index serves that ORDER BY.
        builder.HasIndex(x => x.CreatedAtUtc);
    }
}
