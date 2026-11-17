using System.Globalization;

namespace SolidMuhely;

// Csak megjelenítés: a kedvezmény kiszámítását nem módosítja.
public sealed class ReceiptFormatter
{
    public string Format(Receipt receipt)
    {
        if (receipt is null)
            throw new ArgumentNullException(nameof(receipt));

        string Money(decimal value) =>
            value.ToString("0.##", CultureInfo.InvariantCulture);

        return $"Alapár: {Money(receipt.Total)} Ft | "
             + $"Kedvezmény: {Money(receipt.Discount)} Ft | "
             + $"Fizetendő: {Money(receipt.Payable)} Ft";
    }
}
