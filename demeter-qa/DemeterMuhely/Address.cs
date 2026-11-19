using System;

namespace DemeterMuhely;

public sealed class Address
{
    public string City { get; }

    public Address(string city)
    {
        if (string.IsNullOrWhiteSpace(city))
        {
            throw new ArgumentException("A város nem lehet üres.", nameof(city));
        }

        City = city.Trim();
    }

    public bool IsInCity(string expectedCity)
    {
        if (string.IsNullOrWhiteSpace(expectedCity))
        {
            return false;
        }

        return string.Equals(City, expectedCity.Trim(),
            StringComparison.OrdinalIgnoreCase);
    }
}
