using System;

namespace DemeterMuhely;

public sealed class Order
{
    private readonly Address deliveryAddress;

    public int Id { get; }

    public Order(int id, Address deliveryAddress)
    {
        if (id <= 0)
        {
            throw new ArgumentOutOfRangeException(nameof(id));
        }

        Id = id;
        this.deliveryAddress = deliveryAddress
            ?? throw new ArgumentNullException(nameof(deliveryAddress));
    }

    public bool IsDeliveryToCity(string city)
    {
        return deliveryAddress.IsInCity(city);
    }
}
