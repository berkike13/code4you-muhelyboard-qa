namespace SolidMuhely;

// Csak számol: nem ír konzolra, és nem tárol eredményt.
public sealed class Checkout
{
    private readonly IDiscountPolicy discountPolicy;

    public Checkout(IDiscountPolicy discountPolicy)
    {
        this.discountPolicy = discountPolicy
            ?? throw new ArgumentNullException(nameof(discountPolicy));
    }

    public Receipt Calculate(decimal total)
    {
        if (total < 0m)
            throw new ArgumentOutOfRangeException(nameof(total));

        decimal discount = discountPolicy.GetDiscount(total);

        // Védelmi határ: a hívó nem fogad el szerződésszegő szabályt.
        if (discount < 0m || discount > total)
            throw new InvalidOperationException(
                "A kedvezménynek 0 és a teljes összeg közé kell esnie.");

        return new Receipt(total, discount, total - discount);
    }
}
