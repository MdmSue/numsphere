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
4. My spreadsheet ialah pintasan pilihan untuk setiap akaun. Ia tidak memberi kebenaran membaca atau menulis helaian secara automatik. Tiada projek Google Cloud, Apps Script atau API key diperlukan.
