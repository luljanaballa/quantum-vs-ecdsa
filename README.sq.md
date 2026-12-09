# Shor kundër ECDSA — pse kompjuterët kuantikë thyejnë nënshkrimet e sotme

**Shpjeguesi live:** https://luljanaballa.github.io/quantum-vs-ecdsa/

Një shpjegues interaktiv dhe vizual i një prej fakteve qendrore në kriptografinë post-kuantike: një kompjuter kuantik i fuqishëm që ekzekuton **algoritmin e Shor-it** do të thyente nënshkrimet **ECDSA** që qëndrojnë pas Bitcoin-it, Ethereum-it dhe pjesës më të madhe të internetit, ndërsa **ML-DSA** (NIST FIPS 204), i bazuar në rrjeta, i mbijeton. Është shoqëruesi i [mojo-chain](https://github.com/luljanaballa/mojo-chain), një blockchain që ndërtova pikërisht me ato nënshkrime post-kuantike — ky projekt tregon *pse* ajo zgjedhje ka rëndësi.

## Katër pjesët

1. **Bllokimi** — ECDSA e fsheh një sekret `d` si pikë `P = d·G` në një kurbë eliptike. Zhvendos rrëshqitësin për të zgjedhur një sekret, shiko si ndërtohet `P = d·G` pikë pas pike, pastaj nis sulmin dhe shiko sulmuesin klasik të provojë `d = 1, 2, 3, …` pa asnjë shkurtore.
2. **Çelësi i Shor-it** — shkurtorja kuantike është *gjetja e periodës*. Për një bazë `a`, funksioni `aˣ mod N` përsëritet me një periodë `r`; demonstrimi e vizaton periodën, pastaj tregon përpunimin e vërtetë — një matje kuantike e kthyer në `r` me **thyesa të vazhduara**, dhe faktorët që dalin vetë. I njëjti motor thyen logaritmin diskret që përdor ECDSA.
3. **Mburoja** — rrjetat s'kanë periodë të fshehur që Shor-i ta gjejë. Tërhiq një objektiv mbi një rrjetë dhe ndërro midis një baze *të rregullt* dhe një *të shtrembër* për të **njëjtën** rrjetë: zgjidhësi i shpejtë bie saktë me bazën e mirë dhe e humbet me të keqen — problemi i vështirë mbi të cilin qëndron ML-DSA.
4. **Numrat** — puna për të thyer një çelës ndërsa rritet (sulmi më i mirë klasik përballë Shor-it, shkallë logaritmike), dhe çmimi i vërtetë i sigurisë kuantike: madhësitë e çelësave dhe nënshkrimeve të matura për mojo-chain.

## Çfarë është e vërtetë këtu

Vizualet mbështeten në matematikë të saktë dhe të testuar: aritmetikë e vërtetë e kurbave eliptike mbi një fushë të fundme, gjetje e vërtetë e periodës me thyesa të vazhduara dhe faktorizim nga perioda, dhe probleme të vërteta rrjetash (vektori më i shkurtër, vektori më i afërt, rrumbullakimi i Babait). Nuk ekzekuton Shor-in mbi një çelës të vërtetë 256-bitësh — nuk ekziston ende një kompjuter i tillë kuantik — por e demonstron mekanizmin ndershmërisht në një madhësi që shihet.

## Si ta nisësh

```bash
npm test     # 19 teste kalojnë
npm start    # hap docs/ në http://localhost:3000
```

## Autore

Luljana Balla — studente master në Teknologji të Informacionit Kuantik, Universiteti "Aleksandër Moisiu", Durrës
