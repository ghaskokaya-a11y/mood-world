# Karakter: "Ay" ve kedisi "Simit"

Referans görselin **yaklaşımı** incelendi: minimal 2D, kalın kontur, gece mavisi palet, düşünce karalaması metaforu. Kopyalanmadı. Farklılaştıran özgün öğeler: hilal ve yıldız işlemeli katlanmış örgü bere, büyük yeşil kulaklık (müzik modlarında ışığı yanar), koyu yeşil kazak, beyaz-gri lekeli kedi, İstanbul odası.

- Tasarım dosyası: `assets/design/karakter-tasarim-dosyasi.png` (ön / yan / arka, 8 ifade, kedi pozları, palet)
- Sprite sayfaları: `assets/sprites/` (göz kırpma, nefes, çay yudumlama, el sallama, yatma, kedi yürüme/kuyruk/esneme)
- Çalışma anında sprite değil **prosedürel vektör çizim** kullanılır (`src/characters/`): her çözünürlükte keskin görünür, az bellek kullanır, ifadeler sürekli harmanlanabilir. Sprite'lar dışa aktarım/referans içindir.
- Palet: ten #6d63db · bere #1d2347 · hilal #f3dfa0 · kulaklık #2f6b5c · kazak #2d5547 · kontur #141225 · kedi #f4f1ee/#8e8ea3
