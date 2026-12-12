# NumSphere staff access

1. Enable Netlify Identity for the NumSphere production project. Choose **Invite only** under Registration preferences. Keep email/password enabled. Use the production site URL for invitation and recovery emails. Retain the default links with invite_token and recovery_token fragments.
2. Invite the site administrator using the Netlify Identity user list. Accept the invitation and set a private password. Assign that confirmed account the exact role **admin** in Netlify. Only the site owner should grant this role. Never put a password or email token in the repository.
3. Open **Admin / Lecturer** and sign in. Register each lecturer by email, display name and class. For a new account give the lecturer a unique temporary password of 12–128 characters privately. They must change it before accessing their classes. For an additional class leave the password field blank. The field never replaces an existing password. Existing accounts can use **Forgot password?**. Students select the lecturer by name and the class if needed. This routes submissions without verifying enrolment.
4. For older NUMSPHERE_LECTURERS records, choose the existing class instead of creating a duplicate. Verify the lecturer before assigning it. This preserves its ID and grants access to historical work. The former lecturer key grants no access.
5. Remove access per class to stop submissions and retain historical work. For institution-wide removal, revoke every class and remove the identity from Netlify. Sessions expire after one hour. Use **Sign out** on shared devices.

Netlify Identity manages credentials. Class assignments and submission records remain in private Netlify Blobs. No Google Cloud setup is required. Test invitation, account recovery, student upload and staff download with a non-sensitive record before use with students.

## Eksport tanpa Google Cloud

1. Buka Admin / Lecturer dan pilih kelas di bahagian Submissions. Tekan Open inbox.
2. Pilih Download results (CSV) untuk rekod markah. Buka dengan Excel atau import ke aplikasi hamparan yang dibenarkan oleh institusi. Jika nombor pendaftaran bermula dengan sifar, tetapkan lajur Registration sebagai teks semasa import.
3. Buka Download working (ZIP) untuk muat turun sehingga 10 penghantaran setiap bahagian. Nama folder mengandungi set, nombor pendaftaran dan resit. Fail kekal di Netlify Blobs selepas dimuat turun. Gunakan peranti dan storan yang diluluskan serta elakkan perkongsian awam.
4. Save link menyimpan pintasan sahaja. Jika sambungan automatik aktif dan lampiran telah dipindahkan, ZIP menyediakan pautan Drive untuk fail tersebut.

## Sambungan pilihan melalui Google Apps Script

1. Setiap pensyarah termasuk admin yang mempunyai kelas sendiri perlu mencipta satu Google Sheet baharu dalam My Drive. Gunakan akaun yang diluluskan institusi. Pastikan helaian, projek skrip serta folder kekal peribadi dan tidak dikongsi.
2. Log masuk Admin / Lecturer → My results & files → Google Sheets & Drive · Apps Script. Tampal pautan helaian. Biarkan pilihan membuang salinan Netlify kosong untuk percubaan pertama.
3. Tekan Generate Apps Script → Copy script. Kod persediaan peribadi sah sekali selama 15 minit. Jangan hantarkan kepada orang lain. Jana semula jika tamat tempoh.
4. Buka helaian menggunakan pelayar komputer atau mod Desktop site pada tablet. Pilih Extensions → Apps Script. Ganti semua kandungan Code.gs dengan skrip yang disalin. Simpan, pilih setupNumSphere dan tekan Run. Semak permintaan akses Drive, Sheets, sambungan luar dan pencetus masa. Gunakan akaun pemilik helaian. Jangan pilih Deploy. Apps Script menggunakan projek lalai yang diurus Google. Jika polisi institusi menyekat akses, gunakan eksport manual.
5. Tekan Check connection. Cuba satu penghantaran tanpa maklumat sebenar. Semak tab NumSphere_Results, markah dan pautan lampiran. Last poll menunjukkan masa skrip menghubungi pelayan sahaja. Untuk semakan segera, jalankan syncNumSphere. Semak Executions jika gagal.
6. Skrip menyemak sehingga 20 penghantaran setiap kira-kira lima minit, tertakluk pada kuota dan masa pelaksanaan. Hanya penghantaran baharu selepas sambungan masuk dalam giliran. Jangan ubah tajuk lajur atau resit. Netlify masih menerima fail dan menyimpan rekod markah.
7. Untuk berhenti, tekan Disconnect sync dan jalankan stopNumSphere dalam Apps Script. Fail dan rekod sedia ada kekal. Jika menyambung semula ke helaian yang sama, giliran tertunggak boleh disambung. Untuk memindahkan lampiran baharu selepas percubaan, sambung semula dengan pilihan Remove the Netlify copy ditanda. Selepas skrip mengesahkan fail dan rekod, hanya Drive menyimpan lampiran tersebut. Sediakan sandaran mengikut dasar institusi.
