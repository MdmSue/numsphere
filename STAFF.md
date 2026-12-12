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

### Admin sekali sahaja

1. Cipta Google Sheet kosong khusus untuk templat. Buka Admin / Lecturer → My results & files → Google Sheets & Drive · Apps Script → Admin · Set up the master template.
2. Buka template script. Salin semua teks dan gantikan kandungan Code.gs melalui Extensions → Apps Script pada helaian induk. Simpan dan muat semula helaian. Semak menu NumSphere. Jangan aktifkan templat induk atau masukkan rekod pelajar ke dalamnya.
3. Beri pensyarah berdaftar akses Viewer dengan kebenaran membuat salinan. Kekalkan hak suntingan untuk pemilik sahaja. Tampal pautan induk dalam Blank master link dan tekan Save template. Jika templat dikemas kini, salinan sedia ada tidak berubah secara automatik.

### Pensyarah dan admin yang mengajar

1. Gunakan pelayar komputer. Pada tablet cuba Desktop site. Menu tersuai mungkin tidak muncul dalam aplikasi mudah alih Google Sheets.
2. Buka bahagian Google Sheets & Drive dalam NumSphere. Pilih Create My Spreadsheet → Make a copy. Simpan dalam My Drive menggunakan akaun institusi yang dibenarkan. Jangan kongsi salinan atau folder jawapan.
3. Tampal pautan salinan dalam Google Sheet link dan biarkan pilihan membuang salinan Netlify kosong untuk percubaan pertama. Tekan Generate activation code → Copy activation code. Kod peribadi sah sekali selama 15 minit untuk salinan itu sahaja.
4. Dalam salinan pilih NumSphere → Activate. Semak kebenaran Google untuk Drive, Sheets, permintaan luar dan pencetus masa. Tampal kod apabila diminta. Jika polisi institusi menyekat akses, gunakan eksport manual.
5. Tekan Check connection. Cuba satu penghantaran tanpa maklumat sebenar. Semak tab NumSphere_Results, markah dan pautan lampiran. Last poll menunjukkan masa skrip menghubungi pelayan sahaja. Untuk semakan segera, pilih NumSphere → Sync now.
6. Skrip menyemak sehingga 20 penghantaran setiap kira-kira lima minit, tertakluk pada kuota dan masa pelaksanaan. Hanya penghantaran baharu selepas sambungan masuk dalam giliran. Jangan ubah tajuk lajur atau resit. Netlify masih menerima fail dan menyimpan rekod markah.
7. Untuk berhenti, tekan Disconnect sync dan pilih NumSphere → Remove timer dalam salinan (untuk skrip lama, jalankan stopNumSphere). Fail dan rekod sedia ada kekal. Jika menyambung semula ke helaian yang sama, giliran tertunggak boleh disambung. Untuk memindahkan lampiran baharu selepas percubaan, sambung semula dengan pilihan Remove the Netlify copy ditanda. Selepas skrip mengesahkan fail dan rekod, hanya Drive menyimpan lampiran tersebut. Sediakan sandaran mengikut dasar institusi.
