using System;

namespace DemeterMuhely;

internal static class Program
{
    private static void Main()
    {
        DeliveryService delivery = new DeliveryService();
        Order[] orders =
        {
            new Order(1, new Address("Budapest")),
            new Order(2, new Address(" bUdApEsT ")),
            new Order(3, new Address("Debrecen")),
            new Order(4, new Address("Nyíregyháza"))
        };

        foreach (Order order in orders)
        {
            int fee = delivery.CalculateFee(order);
            Console.WriteLine($"Rendelés {order.Id}: {fee} Ft");
        }
    }
}
