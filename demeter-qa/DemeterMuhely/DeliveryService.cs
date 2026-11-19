using System;

namespace DemeterMuhely;

public sealed class DeliveryService
{
    public int CalculateFee(Order order)
    {
        if (order == null)
        {
            throw new ArgumentNullException(nameof(order));
        }

        if (order.IsDeliveryToCity("Budapest"))
        {
            return 990;
        }

        return 1490;
    }
}
