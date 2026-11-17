namespace SolidMuhely;

// Egy objektum mindkét szerepet elláthatja, a hívók mégis
// külön interfészen keresztül kapnak hozzáférést.
public sealed class MemoryReceiptStore : IReceiptWriter, IReceiptReader
{
    private Receipt? lastReceipt;

    public void Save(Receipt receipt)
    {
        lastReceipt = receipt ?? throw new ArgumentNullException(nameof(receipt));
    }

    public Receipt? LoadLast() => lastReceipt;
}
