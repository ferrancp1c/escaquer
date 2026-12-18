# Escaquer

Diari personal de pelis, sèries i llibres: puntuacions amb mitges estrelles, pendents i resum per any i per mes.
Funciona sense connexió i, quan n'hi ha, es copia a un Google Sheets del teu Drive.

## 1. Publicar-la amb GitHub Pages

1. Puja tots aquests fitxers a un repositori (per exemple `escaquer`).
2. Al repositori: **Settings › Pages › Build and deployment › Source: Deploy from a branch**, branca `main`, carpeta `/ (root)`. Guarda.
3. Al cap d'un minut estarà a `https://EL-TEU-USUARI.github.io/escaquer/`.

## 2. Instal·lar-la a l'iPhone

Obri l'adreça amb **Safari** › botó de compartir › **Afegir a la pantalla d'inici**.
A partir d'ací s'obri com una app i funciona encara que no tingues connexió.

## 3. Connectar-la amb Google Sheets

1. Crea un full de càlcul nou al teu Drive (per exemple «Escaquer»).
2. **Extensions › Apps Script**. Esborra el que hi haja i enganxa el contingut de `apps-script/Code.gs`.
3. Canvia `canvia-aquesta-clau` per una paraula secreta teua. Guarda.
4. **Implementa › Nova implementació** › tipus **Aplicació web**:
   - Executa com a: **Jo**
   - Qui hi té accés: **Qualsevol usuari**
5. Autoritza-la i copia l'adreça que acaba en `/exec`.
6. A l'app, toca la roda de dalt a la dreta, enganxa l'adreça i la clau i toca **Guardar i sincronitzar**.

Les dades es guarden en una pestanya «Dades» del full. Cada canvi es puja sol quan hi ha connexió.
Si edites la mateixa entrada en dos llocs abans de sincronitzar, es queda la versió més recent.

El puntet de la roda indica l'estat: verd = tot pujat, groc = canvis per pujar, roig = error.

## Diversos usuaris

A Configuració › **Usuari**, cada persona posa el seu nom. Tots feu servir la mateixa adreça i la mateixa clau, i les dades es guarden en el mateix Google Sheets, però cadascú veu només les seues entrades (diari, pendents i resum).
Per a canviar d'usuari al mateix mòbil, toca el nom a Configuració.

## Gestos

- Tocar una entrada: obri la fitxa (diari) o el full del pendent.
- Lliscar cap a la dreta: **Editar**.
- Lliscar cap a l'esquerra: **Eliminar** (demana confirmació).
- Tocar la meitat esquerra d'una estrella: mitja estrella.

## Còpies

Configuració › **Exportar còpia** baixa un fitxer JSON amb totes les dades; **Importar còpia** el torna a carregar.
