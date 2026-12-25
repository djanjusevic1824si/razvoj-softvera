package org.example.razvojsoftvera;

import jakarta.persistence.EntityManager;
import lombok.RequiredArgsConstructor;
import org.example.razvojsoftvera.model.*;
import org.example.razvojsoftvera.repositories.*;
import org.springframework.boot.CommandLineRunner;
import org.springframework.core.env.Environment;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;
import org.springframework.transaction.annotation.Transactional;

import java.io.IOException;
import java.io.UncheckedIOException;
import java.math.BigDecimal;
import java.nio.charset.StandardCharsets;
import java.nio.file.Files;
import java.nio.file.Path;
import java.nio.file.Paths;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.zip.ZipEntry;
import java.util.zip.ZipOutputStream;

@Component
@RequiredArgsConstructor
public class Seeder implements CommandLineRunner {

    private final KorisnikRepository korisnikRepository;
    private final StudentRepository studentRepository;
    private final NastavnikRepository nastavnikRepository;
    private final StudijskiProgramRepository studijskiProgramRepository;
    private final StudentIndeksRepository studentIndeksRepository;
    private final PredmetRepository predmetRepository;
    private final DrziPredmetRepository drziPredmetRepository;
    private final IspitniRokRepository ispitniRokRepository;
    private final IspitRepository ispitRepository;
    private final TerminRepository terminRepository;
    private final ZadatakRepository zadatakRepository;
    private final GrupaRepository grupaRepository;
    private final PrijavaRepository prijavaRepository;
    private final RadRepository radRepository;
    private final PredajaRepository predajaRepository;
    private final KomentarRepository komentarRepository;

    private final PasswordEncoder passwordEncoder;
    private final Environment env;
    private final EntityManager entityManager;

    @Override
    @Transactional
    public void run(String... args) {
        osnovniPodaci();
        dodatniPodaciAsp(env.getProperty("app.seed.lozinka", "lozinka123"));
    }

    private void osnovniPodaci() {

        if (korisnikRepository.count() > 0
                || studentRepository.count() > 0
                || nastavnikRepository.count() > 0
                || studijskiProgramRepository.count() > 0
                || studentIndeksRepository.count() > 0
                || predmetRepository.count() > 0
                || drziPredmetRepository.count() > 0
                || ispitniRokRepository.count() > 0
                || ispitRepository.count() > 0
                || terminRepository.count() > 0
                || zadatakRepository.count() > 0
                || grupaRepository.count() > 0
                || prijavaRepository.count() > 0
                || radRepository.count() > 0
                || predajaRepository.count() > 0
                || komentarRepository.count() > 0) {
            return;
        }

        String lozinka = env.getProperty(
                "app.seed.lozinka",
                "lozinka123"
        );

        String[] imenaStudenata = {
                "Marko", "Ana", "Nikola", "Milica", "Luka",
                "Jovana", "Stefan", "Teodora", "Petar", "Sara"
        };

        String[] imenaNastavnika = {
                "Milan", "Jelena", "Dragan", "Marija", "Ivan",
                "Ivana", "Aleksandar", "Sanja", "Vladimir", "Tamara"
        };

        String[] prezimena = {
                "Petrovic", "Jovanovic", "Nikolic", "Ilic", "Markovic",
                "Stojkovic", "Pavlovic", "Popovic", "Djordjevic", "Simic"
        };

        String[] naziviPredmeta = {
                "Uvod u programiranje",
                "Objektno orijentisano programiranje",
                "Algoritmi i strukture podataka",
                "Baze podataka",
                "Razvoj softvera",
                "Veb programiranje",
                "Operativni sistemi",
                "Racunarske mreze",
                "Testiranje softvera",
                "Distribuirani sistemi"
        };

        LocalDateTime pocetak = LocalDateTime.now().minusMinutes(15);

        int godina = pocetak.getYear();
        String skolskaGodina = pocetak.getMonthValue() >= 10
                ? godina + "/" + (godina + 1)
                : (godina - 1) + "/" + godina;

        for (int i = 1; i <= 10; i++) {

            StudijskiProgram program = new StudijskiProgram();
            program.setOznaka("SP" + i);
            program.setNaziv("Studijski program " + i);
            program = studijskiProgramRepository.save(program);

            Predmet predmet = new Predmet();
            predmet.setSifra("PR" + i);
            predmet.setNaziv(naziviPredmeta[i - 1]);
            predmet = predmetRepository.save(predmet);

            Korisnik korisnikNastavnik = new Korisnik();
            korisnikNastavnik.setEmail(
                    "nastavnik" + i + "@example.com"
            );
            korisnikNastavnik.setLozinka(
                    passwordEncoder.encode(lozinka)
            );
            korisnikNastavnik.setUloga(Uloga.NASTAVNIK);
            korisnikNastavnik = korisnikRepository.save(
                    korisnikNastavnik
            );

            Nastavnik nastavnik = new Nastavnik();
            nastavnik.setIme(imenaNastavnika[i - 1]);
            nastavnik.setPrezime(prezimena[i - 1]);
            nastavnik.setZvanje(
                    i % 2 == 0 ? "Docent" : "Vanredni profesor"
            );
            nastavnik.setKorisnik(korisnikNastavnik);
            nastavnik = nastavnikRepository.save(nastavnik);

            Korisnik korisnikStudent = new Korisnik();
            korisnikStudent.setEmail(
                    "student" + i + "@example.com"
            );
            korisnikStudent.setLozinka(
                    passwordEncoder.encode(lozinka)
            );
            korisnikStudent.setUloga(Uloga.STUDENT);
            korisnikStudent = korisnikRepository.save(
                    korisnikStudent
            );

            Student student = new Student();
            student.setIme(imenaStudenata[i - 1]);
            student.setPrezime(prezimena[i - 1]);

            student.setJmbg("0000000" + String.format("%06d", i));

            student.setKorisnik(korisnikStudent);
            student = studentRepository.save(student);

            StudentIndeks indeks = new StudentIndeks();
            indeks.setBroj(i);
            indeks.setGodinaUpisa(godina - 1);
            indeks.setAktivan(true);
            indeks.setStudent(student);
            indeks.setStudijskiProgram(program);
            indeks = studentIndeksRepository.save(indeks);

            DrziPredmet drziPredmet = new DrziPredmet();
            drziPredmet.setNastavnik(nastavnik);
            drziPredmet.setPredmet(predmet);
            drziPredmet.setStudijskiProgram(program);
            drziPredmetRepository.save(drziPredmet);

            IspitniRok rok = new IspitniRok();
            rok.setNaziv("Probni rok " + i);
            rok.setSkolskaGodina(skolskaGodina);
            rok.setDatumOd(pocetak.toLocalDate());
            rok.setDatumDo(pocetak.toLocalDate().plusDays(7));
            rok = ispitniRokRepository.save(rok);

            Ispit ispit = new Ispit();
            ispit.setPredmet(predmet);
            ispit.setIspitniRok(rok);
            ispit = ispitRepository.save(ispit);

            Termin termin = new Termin();
            termin.setPocetakIzrade(pocetak);
            termin.setKrajIzrade(pocetak.plusHours(2));
            termin.setIspit(ispit);
            termin = terminRepository.save(termin);

            Zadatak zadatak = new Zadatak();
            zadatak.setNaziv("Zadatak " + i);
            zadatak.setOpis(
                    "Implementirati projekat za predmet "
                            + predmet.getNaziv() + "."
            );

            String nazivGrupe = i % 2 == 0 ? "B" : "A";
            zadatak.setPutanjaZadatka(
                    sacuvajZip("zadaci", "projekat-" + i + ".zip",
                            aspProjekat(i % 3, "T1", nazivGrupe, -1))
            );

            zadatak.setNastavnik(nastavnik);
            zadatak = zadatakRepository.save(zadatak);

            Grupa grupa = new Grupa();
            grupa.setNaziv(nazivGrupe);
            grupa.setTermin(termin);
            grupa.setZadatak(zadatak);
            grupa = grupaRepository.save(grupa);

            Prijava prijava = new Prijava();
            prijava.setStudentIndeks(indeks);
            prijava.setIspit(ispit);
            prijava = prijavaRepository.save(prijava);

            boolean predat = i > 5;

            Rad rad = new Rad();
            rad.setUcionica("Ucionica " + i);
            rad.setStatusRada(
                    predat ? StatusRada.PREDAT : StatusRada.PREUZET
            );
            rad.setPrijava(prijava);
            rad.setGrupa(grupa);
            rad = radRepository.save(rad);

            if (predat){
                Predaja predaja = new Predaja();
                predaja.setRedniBroj(1);
                predaja.setTipPredaje(
                        predat ? TipPredaje.KONACNA : TipPredaje.AUTOMATSKA
                );
                predaja.setPutanjaResenja(
                        sacuvajZip("resenja/student-" + i, "predaja-1.zip",
                                aspProjekat(i % 3, "T1", nazivGrupe, i))
                );
                predaja.setRad(rad);
                predajaRepository.save(predaja);
            }

            if (i >= 8) {
                radRepository.flush();

                rad.setPoeni(
                        BigDecimal.valueOf(70 + i).setScale(1)
                );
                rad.setOcenioNastavnik(nastavnik);
                rad.setVremeOcenjivanja(LocalDateTime.now());
                radRepository.save(rad);
            }

            if (predat) {
                for (int j = 1; j <= 2; j++) {
                    Komentar komentar = new Komentar();
                    komentar.setPutanjaFajla(
                            "src/Main.java"
                    );
                    komentar.setLinijaOd(j == 1 ? 1 : 10);
                    komentar.setLinijaDo(j == 1 ? 5 : 15);
                    komentar.setTekst(
                            j == 1
                                    ? "Dobra struktura resenja."
                                    : "Dodati proveru ulaznih podataka."
                    );
                    komentar.setRad(rad);
                    komentar.setNastavnik(nastavnik);
                    komentarRepository.save(komentar);
                }
            }
        }
    }

    private static final String[] ASP_GRUPE = {"A", "B", "C"};
    private static final String[] ASP_UCIONICE = {"RAF1", "RAF2", "RAF3"};
    private static final String[] ASP_IMENA = {
            "Marko", "Ana", "Nikola", "Milica", "Luka", "Jovana", "Stefan", "Teodora", "Petar", "Sara",
            "Filip", "Katarina", "Vuk", "Dunja", "Lazar", "Mina", "Andrej", "Iva", "Ognjen", "Nevena"
    };
    private static final String[] ASP_PREZIMENA = {
            "Petrovic", "Jovanovic", "Nikolic", "Ilic", "Markovic", "Stojkovic", "Pavlovic", "Popovic",
            "Djordjevic", "Simic", "Lazic", "Kostic", "Ristic", "Milosevic", "Tomic", "Savic",
            "Mitrovic", "Zivkovic", "Stankovic", "Vasic"
    };

    private record DatumIzmena(Long radId, LocalDateTime preuzeto, List<Long> predajeIds, LocalDateTime predato) {
    }

    private void dodatniPodaciAsp(String lozinka) {
        if (korisnikRepository.existsByEmailIgnoreCase("student11@example.com")) {
            return;
        }

        Ispit ispit = ispitRepository.findAll().stream()
                .filter(i -> "PR3".equals(i.getPredmet().getSifra()))
                .findFirst()
                .orElse(null);
        if (ispit == null) {
            return;
        }
        Predmet predmet = ispit.getPredmet();

        Nastavnik nastavnik = drziPredmetRepository.findAll().stream()
                .filter(d -> d.getPredmet().getId().equals(predmet.getId()))
                .map(DrziPredmet::getNastavnik)
                .findFirst()
                .orElse(null);
        if (nastavnik == null) {
            return;
        }

        List<StudijskiProgram> programi = new ArrayList<>();
        for (String oznaka : List.of("SP1", "SP2", "SP3")) {
            studijskiProgramRepository.findAll().stream()
                    .filter(p -> oznaka.equals(p.getOznaka()))
                    .findFirst()
                    .ifPresent(programi::add);
        }
        if (programi.isEmpty()) {
            return;
        }
        List<DrziPredmet> postojece = drziPredmetRepository.findAll();
        for (StudijskiProgram program : programi) {
            boolean drzi = postojece.stream().anyMatch(d ->
                    d.getPredmet().getId().equals(predmet.getId())
                            && d.getStudijskiProgram().getId().equals(program.getId()));
            if (!drzi) {
                DrziPredmet dp = new DrziPredmet();
                dp.setNastavnik(nastavnik);
                dp.setPredmet(predmet);
                dp.setStudijskiProgram(program);
                drziPredmetRepository.save(dp);
            }
        }

        String hesLozinke = passwordEncoder.encode(lozinka);
        LocalDateTime sada = LocalDateTime.now().withSecond(0).withNano(0);
        int godina = sada.getYear();

        LocalDateTime[][] vremenaTermina = {
                {sada.minusHours(5), sada.minusHours(3)},
                {sada.minusMinutes(40), sada.plusMinutes(80)}
        };

        List<DatumIzmena> izmene = new ArrayList<>();
        int n = 11;

        for (int t = 0; t < 2; t++) {
            boolean zavrsen = t == 0;
            Termin termin = new Termin();
            termin.setPocetakIzrade(vremenaTermina[t][0]);
            termin.setKrajIzrade(vremenaTermina[t][1]);
            termin.setIspit(ispit);
            termin = terminRepository.save(termin);

            for (int g = 0; g < ASP_GRUPE.length; g++) {
                String nazivGrupe = ASP_GRUPE[g];
                String oznakaTermina = "T" + (t + 1);

                Zadatak zadatak = new Zadatak();
                zadatak.setNaziv("ASP " + oznakaTermina + " grupa " + nazivGrupe + " - " + aspTema(g));
                zadatak.setOpis("Kolokvijum iz predmeta " + predmet.getNaziv()
                        + ", termin " + oznakaTermina + ", grupa " + nazivGrupe
                        + ". Odgovori na mestima oznacenim sa TODO.");
                zadatak.setPutanjaZadatka(sacuvajZip("zadaci/asp",
                        "asp-" + oznakaTermina + "-" + nazivGrupe + ".zip",
                        aspProjekat(g, oznakaTermina, nazivGrupe, -1)));
                zadatak.setNastavnik(nastavnik);
                zadatak = zadatakRepository.save(zadatak);

                Grupa grupa = new Grupa();
                grupa.setNaziv(nazivGrupe);
                grupa.setTermin(termin);
                grupa.setZadatak(zadatak);
                grupa = grupaRepository.save(grupa);

                for (int k = 0; k < 10; k++, n++) {
                    Korisnik korisnik = new Korisnik();
                    korisnik.setEmail("student" + n + "@example.com");
                    korisnik.setLozinka(hesLozinke);
                    korisnik.setUloga(Uloga.STUDENT);
                    korisnik = korisnikRepository.save(korisnik);

                    Student student = new Student();
                    student.setIme(ASP_IMENA[n % ASP_IMENA.length]);
                    student.setPrezime(ASP_PREZIMENA[(n * 7) % ASP_PREZIMENA.length]);
                    student.setJmbg("0000000" + String.format("%06d", n));
                    student.setKorisnik(korisnik);
                    student = studentRepository.save(student);

                    StudentIndeks indeks = new StudentIndeks();
                    indeks.setBroj(100 + n);
                    indeks.setGodinaUpisa(n % 2 == 0 ? godina - 1 : godina - 2);
                    indeks.setAktivan(true);
                    indeks.setStudent(student);
                    indeks.setStudijskiProgram(programi.get(n % programi.size()));
                    indeks = studentIndeksRepository.save(indeks);

                    Prijava prijava = new Prijava();
                    prijava.setStudentIndeks(indeks);
                    prijava.setIspit(ispit);
                    prijava = prijavaRepository.save(prijava);

                    boolean predat = zavrsen || k < 6;
                    boolean imaAutomatsku = predat ? k % 2 == 0 : k < 8;
                    boolean ocenjen = zavrsen && k < 6;

                    Rad rad = new Rad();
                    rad.setUcionica(ASP_UCIONICE[k % ASP_UCIONICE.length]);
                    rad.setStatusRada(predat ? StatusRada.PREDAT : StatusRada.PREUZET);
                    rad.setPrijava(prijava);
                    rad.setGrupa(grupa);
                    if (ocenjen) {
                        BigDecimal poeni = BigDecimal.valueOf(35 + (n * 13L) % 60)
                                .add(n % 3 == 0 ? new BigDecimal("0.5") : BigDecimal.ZERO)
                                .setScale(1);
                        rad.setPoeni(poeni);
                        rad.setOcenioNastavnik(nastavnik);
                        rad.setVremeOcenjivanja(sada.minusMinutes(30 - k));
                    }
                    rad = radRepository.save(rad);

                    String folderStudenta = "predaje/asp/" + oznakaTermina + "-" + nazivGrupe;
                    String imeStudenta = "student" + n;
                    List<Long> predajeIds = new ArrayList<>();
                    int redniBroj = 1;

                    if (imaAutomatsku) {
                        Predaja auto = new Predaja();
                        auto.setRedniBroj(redniBroj++);
                        auto.setTipPredaje(TipPredaje.AUTOMATSKA);
                        auto.setPutanjaResenja(sacuvajZip(folderStudenta, imeStudenta + "-auto.zip",
                                aspProjekat(g, oznakaTermina, nazivGrupe, k % 3)));
                        auto.setRad(rad);
                        predajeIds.add(predajaRepository.save(auto).getId());
                    }
                    if (predat) {
                        Predaja konacna = new Predaja();
                        konacna.setRedniBroj(redniBroj);
                        konacna.setTipPredaje(TipPredaje.KONACNA);
                        konacna.setPutanjaResenja(sacuvajZip(folderStudenta, imeStudenta + ".zip",
                                aspProjekat(g, oznakaTermina, nazivGrupe, k)));
                        konacna.setRad(rad);
                        predajeIds.add(predajaRepository.save(konacna).getId());
                    }

                    if (zavrsen && k < 4) {
                        String[][] komentari = {
                                {"5", "5", "Dobro uocen zadatak, ali obrati paznju na granicne slucajeve."},
                                {"7", "11", "Resenje radi, ali moze jednostavnije."},
                                {"16", "18", "Slozenost nije tacno obrazlozena."}
                        };
                        for (int c = 0; c < (k % 2 == 0 ? 2 : 3); c++) {
                            Komentar komentar = new Komentar();
                            komentar.setPutanjaFajla("src/Main.java");
                            komentar.setLinijaOd(Integer.parseInt(komentari[c][0]));
                            komentar.setLinijaDo(Integer.parseInt(komentari[c][1]));
                            komentar.setTekst(komentari[c][2]);
                            komentar.setRad(rad);
                            komentar.setNastavnik(nastavnik);
                            komentarRepository.save(komentar);
                        }
                    }

                    LocalDateTime preuzeto = vremenaTermina[t][0].plusMinutes(k);
                    LocalDateTime predato = zavrsen
                            ? preuzeto.plusMinutes(50 + 6L * k)
                            : preuzeto.plusMinutes(12 + 2L * k);
                    if (predato.isAfter(sada)) {
                        predato = sada.minusMinutes(1);
                    }
                    izmene.add(new DatumIzmena(rad.getId(), preuzeto, predajeIds, predato));
                }
            }
        }


        entityManager.flush();
        for (DatumIzmena iz : izmene) {
            entityManager.createNativeQuery("update rad set vreme_preuzimanja = :v where id = :id")
                    .setParameter("v", iz.preuzeto())
                    .setParameter("id", iz.radId())
                    .executeUpdate();
            for (int p = 0; p < iz.predajeIds().size(); p++) {
                LocalDateTime vreme = iz.predajeIds().size() > 1 && p == 0
                        ? iz.preuzeto().plusMinutes(10)
                        : iz.predato();
                entityManager.createNativeQuery("update predaja set vreme = :v where id = :id")
                        .setParameter("v", vreme)
                        .setParameter("id", iz.predajeIds().get(p))
                        .executeUpdate();
            }
        }
        entityManager.clear();
    }

    private static String aspTema(int grupa) {
        return switch (grupa) {
            case 0 -> "Sortiranje umetanjem";
            case 1 -> "Stek pomocu niza";
            default -> "Binarna pretraga";
        };
    }


    private static Map<String, String> aspProjekat(int grupa, String termin, String nazivGrupe, int varijanta) {
        boolean resenje = varijanta >= 0;
        boolean tacno = varijanta % 2 == 0;

        String telo;
        String slozenost;
        String test;
        String potpis;
        switch (grupa) {
            case 0 -> {
                potpis = "    static void sortiraj(int[] niz) {";
                telo = !resenje ? "        // tvoj kod\n\n\n\n\n" :
                        "        for (int i = 1; i < niz.length; i++) {\n"
                                + "            int x = niz[i], j = i - 1;\n"
                                + "            while (" + (tacno ? "j >= 0" : "j > 0") + " && niz[j] > x) { niz[j + 1] = niz[j]; j--; }\n"
                                + "            niz[j + 1] = x;\n"
                                + "        }\n";
                slozenost = resenje ? (tacno ? "O(n^2) u najgorem slucaju" : "O(n)") : "";
                test = "        int[] niz = {5, 3, 8, 1, 9, 2};\n"
                        + "        sortiraj(niz);\n"
                        + "        System.out.println(java.util.Arrays.toString(niz));\n";
            }
            case 1 -> {
                potpis = "    static int[] stek = new int[100]; static int vrh = 0;\n    static void push(int x) {";
                telo = !resenje ? "        // tvoj kod\n\n\n\n\n" :
                        "        if (vrh == stek.length) throw new IllegalStateException(\"pun stek\");\n"
                                + "        stek[vrh++] = x;\n"
                                + "    }\n"
                                + "    static int pop() {\n"
                                + "        return stek[" + (tacno ? "--vrh" : "vrh--") + "];\n";
                slozenost = resenje ? (tacno ? "O(1) za push i pop" : "O(n)") : "";
                test = "        push(1); push(2); push(3);\n"
                        + "        System.out.println(pop() + \" \" + pop());\n"
                        + "\n";
            }
            default -> {
                potpis = "    static int nadji(int[] niz, int x) {";
                telo = !resenje ? "        // tvoj kod\n        return -1;\n\n\n\n" :
                        "        int l = 0, d = niz.length - 1;\n"
                                + "        while (" + (tacno ? "l <= d" : "l < d") + ") {\n"
                                + "            int s = (l + d) / 2;\n"
                                + "            if (niz[s] == x) return s; else if (niz[s] < x) l = s + 1; else d = s - 1;\n"
                                + "        }\n        return -1;\n";
                slozenost = resenje ? (tacno ? "O(log n)" : "O(n)") : "";
                test = "        int[] niz = {1, 3, 5, 7, 9, 11};\n"
                        + "        System.out.println(nadji(niz, 7));\n"
                        + "\n";
            }
        }

        String main = "public class Main {\n"
                + "\n"
                + "    // " + aspTema(grupa) + "\n"
                + "\n"
                + "    // TODO: implementiraj metodu ispod\n"
                + potpis + "\n"
                + telo
                + "    }\n"
                + "\n"
                + "    /*\n"
                + "     * TODO: napisi slozenost resenja u najgorem slucaju\n"
                + "     */\n"
                + "    static String slozenost() {\n"
                + "        return \"" + slozenost + "\";\n"
                + "    }\n"
                + "\n"
                + "    public static void main(String[] args) {\n"
                + test
                + "        System.out.println(slozenost());\n"
                + "    }\n"
                + "}\n";

        Map<String, String> fajlovi = new LinkedHashMap<>();
        fajlovi.put("README.md", "# ASP - kolokvijum, termin " + termin + ", grupa " + nazivGrupe + "\n\n"
                + "Tema: " + aspTema(grupa) + ".\n\n"
                + "Popuni delove oznacene sa TODO u src/Main.java i predaj projekat kroz editor.\n");
        fajlovi.put("src/Main.java", main);
        if (resenje) {
            fajlovi.put("odgovori.txt", "Student je odgovorio na pitanja u src/Main.java (varijanta " + varijanta + ").\n");
        }
        return fajlovi;
    }

    private String sacuvajZip(String folder, String ime, Map<String, String> fajlovi) {
        Path root = Paths.get(env.getProperty("app.storage.root", "storage")).toAbsolutePath().normalize();
        Path cilj = root.resolve(folder).resolve(ime).normalize();
        try {
            Files.createDirectories(cilj.getParent());
            try (ZipOutputStream zip = new ZipOutputStream(Files.newOutputStream(cilj))) {
                for (Map.Entry<String, String> fajl : fajlovi.entrySet()) {
                    zip.putNextEntry(new ZipEntry(fajl.getKey()));
                    zip.write(fajl.getValue().getBytes(StandardCharsets.UTF_8));
                    zip.closeEntry();
                }
            }
        } catch (IOException e) {
            throw new UncheckedIOException("Seeder ne moze da upise " + cilj, e);
        }
        return root.relativize(cilj).toString().replace('\\', '/');
    }
}
