namespace SolidMuhely;

public sealed class RegularDiscount : IDiscountPolicy
{
    public decimal GetDiscount(decimal total) => 0m;
}

public sealed class StudentDiscount : IDiscountPolicy
{
    public decimal GetDiscount(decimal total) => total * 0.10m;
}

public sealed class HolidayDiscount : IDiscountPolicy
{
    public decimal GetDiscount(decimal total) => total * 0.20m;
}
