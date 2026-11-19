using System;
using NUnit.Framework;
using DemeterMuhely;

namespace DemeterMuhely.Tests;

[TestFixture]
public class DeliveryServiceTests
{
    [TestCase("Budapest", 990)]
    [TestCase(" bUdApEsT ", 990)]
    [TestCase("Debrecen", 1490)]
    [TestCase("Nyíregyháza", 1490)]
    public void CalculateFee_City_ReturnsExpectedFee(string city, int expected)
    {
        Order order = new Order(1, new Address(city));
        DeliveryService service = new DeliveryService();

        int actual = service.CalculateFee(order);

        Assert.That(actual, Is.EqualTo(expected));
    }

    [Test]
    public void CalculateFee_NullOrder_ThrowsArgumentNullException()
    {
        DeliveryService service = new DeliveryService();

        Assert.Throws<ArgumentNullException>(
            () => service.CalculateFee(null!));
    }

    [Test]
    public void Order_StoresItsIdentifier_AndCanCheckDestination()
    {
        Order order = new Order(42, new Address(" Budapest "));

        Assert.That(order.Id, Is.EqualTo(42));
        Assert.That(order.IsDeliveryToCity("budapest"), Is.True);
        Assert.That(order.IsDeliveryToCity("Debrecen"), Is.False);
    }

    [Test]
    public void Address_BlankCity_ThrowsArgumentException()
    {
        Assert.Throws<ArgumentException>(() => new Address("   "));
    }
}
