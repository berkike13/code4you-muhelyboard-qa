namespace SolidMuhely;

// A fizetés munkamenete: számítás után mentés.
public sealed class CheckoutService
{
    private readonly Checkout checkout;
    private readonly IReceiptWriter writer;

    public CheckoutService(Checkout checkout, IReceiptWriter writer)
    {
        this.checkout = checkout ?? throw new ArgumentNullException(nameof(checkout));
        this.writer = writer ?? throw new ArgumentNullException(nameof(writer));
    }

    public Receipt Complete(decimal total)
    {
        Receipt receipt = checkout.Calculate(total);
        writer.Save(receipt);
        return receipt;
    }
}
