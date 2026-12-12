# NumSphere staff access

1. Enable Netlify Identity for the NumSphere production project. Choose **Invite only** under Registration preferences. Keep email/password enabled. Use the production site URL for invitation and recovery emails. Retain the default links with invite_token and recovery_token fragments.
2. Invite the site administrator using the Netlify Identity user list. Accept the invitation and set a private password. Assign that confirmed account the exact role **admin** in Netlify. Only the site owner should grant this role. Never put a password or email token in the repository.
3. Open **Admin / Lecturer** and sign in. Register each lecturer by email, display name and class. For a new account give the lecturer a unique temporary password of 12–128 characters privately. They must change it before accessing their classes. For an additional class leave the password field blank. The field never replaces an existing password. Existing accounts can use **Forgot password?**. Students select the lecturer by name and the class if needed. This routes submissions without verifying enrolment.
4. For older NUMSPHERE_LECTURERS records, choose the existing class instead of creating a duplicate. Verify the lecturer before assigning it. This preserves its ID and grants access to historical work. The former lecturer key grants no access.
5. Remove access per class to stop submissions and retain historical work. For institution-wide removal, revoke every class and remove the identity from Netlify. Sessions expire after one hour. Use **Sign out** on shared devices.

Netlify Identity manages credentials. Class assignments and submission records remain in private Netlify Blobs. See the Google setup below for file storage. Test invitation, account recovery, student upload and staff download with a non-sensitive record before use with students.

## Sambungan Google untuk NumSphere

### Persediaan sekali oleh pemilik projek

1. Di https://console.cloud.google.com/ cipta projek berasingan untuk NumSphere. Aktifkan Google Drive API, Google Sheets API dan Google Picker API melalui APIs & Services → Library.
2. Dalam Google Auth Platform, lengkapkan Branding dan Audience. Pilih Internal jika semua pensyarah berada dalam organisasi Google Workspace yang sama dan pilihan itu tersedia. Jika External dalam mod Testing, tambah akaun Google pensyarah sebagai test users. Token ujian External lazimnya tamat selepas 7 hari. Selesaikan keperluan penerbitan Google sebelum penggunaan semester.
3. Dalam Data Access gunakan skop https://www.googleapis.com/auth/drive.file sahaja. Dalam Clients cipta OAuth client jenis Web application. Authorized JavaScript origin ialah https://numsphere.netlify.app dan Authorized redirect URI mesti tepat https://numsphere.netlify.app/connect.html
4. Dalam APIs & Services → Credentials cipta API key projek sama. Hadkan Websites kepada https://numsphere.netlify.app/* dan API restrictions kepada Google Picker API. Kunci Picker digunakan dalam pelayar. Jangan gunakan OAuth client secret sebagai kunci Picker.
5. Di Netlify NumSphere → Project configuration → Environment variables tambah empat pemboleh ubah untuk production dengan akses Functions. Tandakan nilai sulit sebagai secret. Jangan masukkan nilai sebenar dalam GitHub, e-mel atau chat.

| Pemboleh ubah | Nilai |
| --- | --- |
| NUMSPHERE_GOOGLE_ID | OAuth client ID web |
| NUMSPHERE_GOOGLE_SECRET | OAuth client secret |
| NUMSPHERE_PICKER_KEY | API key terhad untuk Picker |
| NUMSPHERE_STORAGE_KEY | Rentetan rawak unik sekurang-kurangnya 32 aksara daripada penjana kata laluan. Simpan selamat. Menukar kunci memerlukan sambungan semula. |

6. Terbitkan semula projek Netlify. Uji dengan kelas dan maklumat rekaan sebelum menerima data sebenar. Jika domain berubah, kemas kini redirect_uri dalam netlify/shared/google.mjs serta tetapan Google.

### Langkah pensyarah

1. Log masuk dan tukar kata laluan sementara. Log masuk semula. Cipta Google Sheet kosong yang dimiliki sendiri dalam My Drive. Pastikan akses Restricted tanpa pengguna tambahan.
2. Pada My Google Sheet, tampal pautan helaian, tekan Connect Google Drive dan pilih akaun pemilik. Benarkan akses dan pilih helaian yang sama melalui Google Picker.
3. Semak Open results dan Open folder. Cuba penghantaran contoh dan semak markah, pautan dan lampiran. Setiap akaun pensyarah mempunyai satu destinasi untuk semua kelas sendiri. Akses admin NumSphere tidak memberi akses Google Drive pensyarah lain.
4. Tab NumSphere_Results menerima rekod baharu. Jangan ubah tajuk lajur. Fail baharu disimpan dalam folder peribadi NumSphere DBM30243. Pautan fail digunakan dalam peti masuk. Rekod terdahulu tidak dipindahkan. Nama, nombor pendaftaran, pilihan jawapan, markah dan rujukan fail kekal di Netlify untuk peti masuk.
5. Tanpa sambungan, fail kekal menggunakan Netlify Blobs. Jika sambungan aktif gagal, pelajar diminta menyimpan PDF dan mencuba semula. Disconnect membuang sambungan NumSphere dan mengembalikan storan Netlify untuk penghantaran baharu. Untuk membatalkan kebenaran Google sepenuhnya, gunakan halaman sambungan akaun Google. Fail terdahulu kekal di lokasi asal.
