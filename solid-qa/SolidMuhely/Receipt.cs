namespace SolidMuhely;

// Egyetlen rendelés számított, változatlan eredménye.
public sealed record Receipt(decimal Total, decimal Discount, decimal Payable);
