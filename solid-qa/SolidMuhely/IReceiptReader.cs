namespace SolidMuhely;

// Olvasási igény: a hívónak nem kell tudnia menteni.
public interface IReceiptReader
{
    Receipt? LoadLast();
}
