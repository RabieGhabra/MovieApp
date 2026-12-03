using System.Globalization;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace MovieApp.Converters;

public class FlexibleTimeOnlyConverter : JsonConverter<TimeOnly>
{
    private static readonly string[] Formats =
    {
        "h:mm tt",
        "hh:mm tt",
        "H:mm",
        "HH:mm",
        "H:mm:ss",
        "HH:mm:ss"
    };

    public override TimeOnly Read(
        ref Utf8JsonReader reader,
        Type typeToConvert,
        JsonSerializerOptions options)
    {
        string? value = reader.GetString();

        if (value != null &&
            TimeOnly.TryParseExact(
                value,
                Formats,
                CultureInfo.InvariantCulture,
                DateTimeStyles.None,
                out TimeOnly result))
        {
            return result;
        }

        throw new JsonException(
            "Invalid time. Use a format like 6:00 PM.");
    }

    public override void Write(
        Utf8JsonWriter writer,
        TimeOnly value,
        JsonSerializerOptions options)
    {
        writer.WriteStringValue(
            value.ToString("h:mm tt", CultureInfo.InvariantCulture));
    }
}
