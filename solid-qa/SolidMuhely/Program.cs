using SolidMuhely;

// Összekötési pont (composition root): itt választunk megvalósításokat.
var store = new MemoryReceiptStore();
var formatter = new ReceiptFormatter();

(string Name, IDiscountPolicy Policy)[] offers =
[
    ("Normál", new RegularDiscount()),
    ("Diák", new StudentDiscount()),
    ("Ünnepi", new HolidayDiscount())
];

Console.WriteLine("SOLID műhely – kedvezmények");

foreach (var offer in offers)
{
    var checkout = new Checkout(offer.Policy);
    var service = new CheckoutService(checkout, store);
    Receipt receipt = service.Complete(10_000m);
    Console.WriteLine($"{offer.Name}: {formatter.Format(receipt)}");
}

IReceiptReader reader = store;
Receipt? last = reader.LoadLast();
Console.WriteLine($"Utolsó mentett fizetendő: {last?.Payable:0.##} Ft");
