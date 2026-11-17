using NUnit.Framework;
using SolidMuhely;

namespace SolidMuhely.Tests;

[TestFixture]
public sealed class SolidPrinciplesTests
{
    [Test]
    public void NormalDiscount_LeavesPriceUnchanged()
    {
        var checkout = new Checkout(new RegularDiscount());
        Assert.That(checkout.Calculate(10_000m).Payable, Is.EqualTo(10_000m));
    }

    [Test]
    public void StudentDiscount_ReducesPriceByTenPercent()
    {
        var checkout = new Checkout(new StudentDiscount());
        Receipt result = checkout.Calculate(10_000m);
        Assert.Multiple(() =>
        {
            Assert.That(result.Discount, Is.EqualTo(1_000m));
            Assert.That(result.Payable, Is.EqualTo(9_000m));
        });
    }

    [Test]
    public void HolidayDiscount_ReducesPriceByTwentyPercent()
    {
        var checkout = new Checkout(new HolidayDiscount());
        Assert.That(checkout.Calculate(10_000m).Payable, Is.EqualTo(8_000m));
    }

    [Test]
    public void ZeroTotal_ProducesZeroPayable()
    {
        var checkout = new Checkout(new StudentDiscount());
        Assert.That(checkout.Calculate(0m).Payable, Is.EqualTo(0m));
    }

    [Test]
    public void NegativeTotal_IsRejected()
    {
        var checkout = new Checkout(new RegularDiscount());
        Assert.Throws<ArgumentOutOfRangeException>(() => checkout.Calculate(-1m));
    }

    [Test]
    public void LspViolation_TooLargeDiscount_IsRejected()
    {
        var checkout = new Checkout(new BrokenDiscount());
        Assert.Throws<InvalidOperationException>(() => checkout.Calculate(10_000m));
    }

    [Test]
    public void LspViolation_NegativeDiscount_IsRejected()
    {
        var checkout = new Checkout(new NegativeDiscount());
        Assert.Throws<InvalidOperationException>(() => checkout.Calculate(10_000m));
    }

    [Test]
    public void Ocp_NewFixedDiscount_WorksWithoutModifyingCheckout()
    {
        var checkout = new Checkout(new FixedDiscount());
        Assert.That(checkout.Calculate(1_000m).Payable, Is.EqualTo(500m));
        Assert.That(checkout.Calculate(200m).Payable, Is.EqualTo(0m));
    }

    [Test]
    public void Isp_MemoryStore_CanWriteAndReadSameReceipt()
    {
        var archive = new MemoryReceiptStore();
        IReceiptWriter writer = archive;
        IReceiptReader reader = archive;
        var receipt = new Receipt(1_000m, 100m, 900m);
        writer.Save(receipt);
        Assert.That(reader.LoadLast(), Is.EqualTo(receipt));
    }

    [Test]
    public void Isp_EmptyStore_ReturnsNull()
    {
        IReceiptReader reader = new MemoryReceiptStore();
        Assert.That(reader.LoadLast(), Is.Null);
    }

    [Test]
    public void Dip_Service_SavesTheCalculatedReceipt()
    {
        var writer = new RecordingWriter();
        var service = new CheckoutService(new Checkout(new StudentDiscount()), writer);
        Receipt actual = service.Complete(10_000m);
        Assert.Multiple(() =>
        {
            Assert.That(writer.SaveCount, Is.EqualTo(1));
            Assert.That(writer.LastReceipt, Is.EqualTo(actual));
            Assert.That(actual.Payable, Is.EqualTo(9_000m));
        });
    }

    [Test]
    public void Dip_Service_DoesNotHideWriterFailure()
    {
        var service = new CheckoutService(
            new Checkout(new RegularDiscount()), new FailingWriter());
        Assert.Throws<InvalidOperationException>(() => service.Complete(1_000m));
    }

    [Test]
    public void Srp_Formatter_OnlyFormatsAComputedReceipt()
    {
        var formatter = new ReceiptFormatter();
        string result = formatter.Format(new Receipt(1_000m, 100m, 900m));
        Assert.That(result, Is.EqualTo(
            "Alapár: 1000 Ft | Kedvezmény: 100 Ft | Fizetendő: 900 Ft"));
    }

    private sealed class BrokenDiscount : IDiscountPolicy
    {
        public decimal GetDiscount(decimal total) => total * 2m;
    }

    private sealed class NegativeDiscount : IDiscountPolicy
    {
        public decimal GetDiscount(decimal total) => -1m;
    }

    private sealed class FixedDiscount : IDiscountPolicy
    {
        public decimal GetDiscount(decimal total) => Math.Min(total, 500m);
    }

    private sealed class RecordingWriter : IReceiptWriter
    {
        public int SaveCount { get; private set; }
        public Receipt? LastReceipt { get; private set; }
        public void Save(Receipt receipt)
        {
            SaveCount++;
            LastReceipt = receipt;
        }
    }

    private sealed class FailingWriter : IReceiptWriter
    {
        public void Save(Receipt receipt) =>
            throw new InvalidOperationException("A mentés meghiúsult.");
    }
}
