# NumSphere · Pendaftaran pensyarah melalui Google Sheets

Gunakan Google Sheets dalam pelayar komputer. Pada tablet, cuba Desktop site. Aplikasi mudah alih Google Sheets mungkin tidak memaparkan menu tersuai.

## Tetapan sekali sahaja oleh admin

1. Cipta **Google Sheet kosong dan peribadi** bernama NumSphere Admin. Jangan gunakan fail MathSphere atau helaian keputusan. Jangan kongsi fail admin atau projek skrip dengan orang lain.
2. Buka [skrip NumSphere](https://raw.githubusercontent.com/MdmSue/numsphere/main/NumSphereAdmin.gs.txt). Salin semua teks. Dalam helaian baharu pilih Extensions → Apps Script. Gantikan kandungan Code.gs, simpan dan muat semula helaian. Tiada Deploy dalam Apps Script.
3. Pilih NumSphere → 1. Kunci Netlify. Semak dan benarkan akses yang diperlukan. Salin kunci yang dipaparkan. Jangan hantar kepada orang lain atau simpan dalam sel.
4. Dalam Netlify → projek numsphere → Environment variables → Add a variable, pilih Add a single variable. Isikan nama `NUMSPHERE_REGISTRY` dan tampal kunci sebagai nilai rahsia bagi Functions dalam Production. Simpan. Di Deploys pilih Trigger deploy → Deploy site. Tunggu Published.
5. Sediakan senarai semua kelas dahulu. **Simpanan pertama yang berjaya menggantikan senarai pilihan lama untuk pelajar.** Rekod lama tidak dipadam atau diimport. Lakukan peralihan di luar waktu kuiz. Simpan pautan lama yang diperlukan sebelum peralihan.

## Pendaftaran

1. Setiap pensyarah mencipta folder My Drive dan Google Sheet keputusan khusus untuk NumSphere. Gunakan akaun yang dibenarkan institusi. Kekalkan Restricted dan kongsi kedua-duanya dengan e-mel admin sebagai Editor sahaja. Untuk kelas sendiri admin boleh menjadi pemilik tunggal. Tiada skrip atau akaun NumSphere diperlukan bagi pensyarah.
2. Dalam helaian admin pilih **NumSphere → 2. Pensyarah dan kelas**. Isi nama, e-mel pemilik, kelas, pautan folder Drive dan pautan Sheet keputusan. Tandakan Aktif dan pilih Simpan dan selaraskan. Untuk kelas tambahan, pilih Rekod baharu dan gunakan e-mel serta nama sama.
3. Uji dengan rekod tanpa data pelajar sebenar. Buka aplikasi dan pilih nama pensyarah serta kelas. Hantar kuiz dengan PDF. Dalam helaian admin pilih NumSphere → Selaraskan sekarang atau tunggu sekitar lima minit. Semak markah dan pautan fail dalam tab NumSphere_Results milik pensyarah. Pastikan pensyarah boleh membuka fail.
4. Untuk menutup kelas, pilih rekod, kosongkan Aktif dan simpan. Penghantaran terdahulu yang masih menunggu akan terus diproses. Jangan padam atau ubah baris secara manual. Daftar kelas baharu apabila bertukar pensyarah.
5. Semak Apps Script → Executions jika berlaku ralat. Pastikan kunci sepadan, deployment berjaya dan akses Editor masih sah. Jika skrip gagal, semak semula senarai pelajar selepas penyelarasan berjaya.

## Storan dan akses

- Netlify Blobs mengekalkan rekod dan salinan lampiran. Skrip memproses sehingga 20 penghantaran setiap pusingan, tertakluk kepada kuota. Untuk 300 penghantaran serentak, peruntukkan sekurang-kurangnya 15 pusingan.
- Fail dalam folder My Drive pensyarah biasanya dimiliki oleh akaun admin yang menciptanya melalui skrip. Fail boleh menggunakan kuota admin atau kuota bersama institusi. Pantau storan dan patuhi dasar institusi.
- Pemilihan kelas tidak mengesahkan identiti pelajar. Hanya nama, kelas dan pengecam pilihan dihantar kepada pelajar. Elakkan perkongsian awam dan gunakan hanya data yang dibenarkan.

## Padam pendaftaran

Kemas kini Code.gs dalam projek Apps Script yang sama, simpan dan muat semula Google Sheet. Buka NumSphere → 2. Pensyarah dan kelas. Pilih rekod, tekan Padam kelas ini atau Padam pensyarah dan semua kelas, kemudian semak nama, e-mel dan senarai kelas sebelum mengesahkan. Semua kelas merujuk kepada rekod dengan lecturerId yang sama.

Rekod bertanda PADAM kekal dalam tab Classes untuk penghantaran tertunggak dan tidak dipaparkan dalam panel atau pilihan pelajar. Jangan padam baris secara manual. Tiada markah atau fail dipadam. Jika sambungan gagal, pilih Selaraskan sekarang selepas membetulkan sambungan.

## Final Exam · Sesi I 2026/2027

Gantikan kandungan Code.gs dalam projek Apps Script admin sedia ada dengan NumSphereAdmin.gs.txt terkini. Simpan, muat semula helaian dan pilih NumSphere → Selaraskan sekarang. Kekalkan kunci dan rekod kelas. Skrip terdahulu hanya mengambil Quiz. Final Exam menunggu dalam giliran berasingan sehingga skrip dikemas kini.

Semak tab NumSphere_FinalExam dalam helaian keputusan pensyarah selepas penghantaran pertama. Lajur G hingga X mengandungi 18 jawapan, Y markah, Z maksimum 100 dan AA hingga AD pautan lampiran. Tab NumSphere_Results kekal untuk Quiz. Fail jawapan menggunakan folder kelas yang sama. Uji dahulu dengan rekod tanpa maklumat pelajar sebenar.

Setiap bahagian menerima markah penuh untuk pilihan tepat atau sifar. Tiada markah separa. Masa dua jam ialah panduan latihan. Skema latihan dijana secara berasingan, tanpa skema rasmi.

## Kaunter lawatan

Total visits mengira sesi pelayar pada halaman pelajar. Kuki sementara tamat selepas 30 minit tanpa halaman baharu dimuatkan. Kaunter tidak menyimpan alamat IP atau identiti pelajar. Bilangan sesi ialah anggaran dan boleh dipengaruhi oleh sekatan kuki atau pelayar automatik.

Jumlah paparan termasuk anggaran 80 lawatan sebelum kaunter diaktifkan. Anggaran ini tidak disimpan dalam kiraan langsung. Biarkan NUMSPHERE_PRIOR_VISITS kosong untuk mengelakkan pengiraan berganda bagi tempoh tersebut.

### Final Exam · Session II 2025/2026

Replace Code.gs in the NumSphere master spreadsheet with NumSphereAdmin.gs.txt, save and reload the spreadsheet. Run NumSphere → Selaraskan sekarang. Both sessions use the same 18 answer columns in NumSphere_FinalExam. Filter by assessment to separate the sessions. Existing registrations and keys are unchanged.

### Test · Session I 2026/2027

Update the master spreadsheet Code.gs from NumSphereAdmin.gs.txt, save, refresh, then run NumSphere → Selaraskan sekarang. Only updated scripts request the Test queue. Both sets use NumSphere_Test, with 11 answer columns and scores out of 100. Each original mark is worth two practice marks. Skipped parts score zero.

### Student Access and Final Exam preparation

After the Netlify deployment, replace Code.gs in the existing private admin spreadsheet with NumSphereAdmin.gs.txt. Save, reload and choose NumSphere → Selaraskan sekarang. Keep the existing registry secret. The existing trigger retrieves up to 50 new student records per run. The first record in each category creates its tab. No lecturer sheet receives this feed.

* StudentAccess contains assessment attempts from students without a registered lecturer. Access and Assessment identify the route and set.
* FinalDiagnosis holds the first submission for each registration number, exam session and exact part label. Filter by Registration, Assessment and Part.
* NuboProgress contains separate attempts, stage and reward. Effort records an unsuccessful attempt. A correct answer completes a challenge. Improvement means a correct answer following a miss at that stage and part, or a first correct response after a missed diagnosis. These are repeated practice outcomes, not proof of mastery.

The private admin file must remain owner-only. Browser enrolment is first-use, not identity verification. A device secret in the original browser profile is required in addition to entering the same number. Do not use shared profiles. Clearing site data or moving devices prevents automatic recovery. There is no public number-only lookup, reset or import of old class records. Verify identity independently before any manual recovery. Historical submissions stay in their existing destinations.

The three stages reuse the same source item. Warm-up narrows the choices, Practice links to topic notes, Final Challenge uses the complete item without an open notes link. All stages have an optional first step from the existing worked solution. The languageOptions and badges slots in student.html await approved translations and topic criteria. The three offline HTML snapshots use the existing note text and formulae. Refresh them alongside future note changes.

### Nubo Practice

Student Access → Nubo Practice opens the topic selector. The selected session and part come from the exam bank. Each submitted round earns one participation star, plus one for a correct response and one for improvement. No diagnostic attempt is required. Repeated attempts affect accuracy. The progress bars count distinct parts attempted.

After updating Code.gs, run NumSphere → Selaraskan sekarang. NuboSummary is an automatic report from NuboProgress. Use NumSphere → Ringkasan Nubo to refresh manually. Filter Part and Stage to All for topic totals. Other rows give the breakdown and must not be added to the totals. Accuracy is correct attempts divided by attempts. No report is created before the first real practice record.

The mastery setting for each topic in lib/nubo.mjs defaults to null. Only enter an approved percentage if the approved rule uses the latest Final Challenge answer for each attempted part of the topic in that session. If coverage or another rule is required, update both progress() and summaryNubo_ before activating. Refresh the admin report after deployment.
