namespace SolidMuhely;

// Írási igény: a hívónak nem kell tudnia visszaolvasni.
public interface IReceiptWriter
{
    void Save(Receipt receipt);
}
