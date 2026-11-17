namespace SolidMuhely;

// Szerződés: total >= 0 esetén 0 <= eredmény <= total.
public interface IDiscountPolicy
{
    decimal GetDiscount(decimal total);
}
